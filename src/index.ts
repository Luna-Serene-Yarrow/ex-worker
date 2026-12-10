export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "https://你的官网域名",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }
    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405, headers: corsHeaders });
    }

    try {
      const formData = await request.formData();
      const name = formData.get("name");
      const email = formData.get("email");
      const message = formData.get("message");

      await env.DB.prepare(
        `INSERT INTO leads (name, email, message) VALUES (?, ?, ?)`
      ).bind(name, email, message).run();

      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "contact@你的域名.com",
          to: "接收通知邮箱",
          subject: "新表单线索",
          html: `<p>姓名：${name}</p><p>邮箱：${email}</p><p>留言：${message}</p>`,
        }),
      });

      return Response.redirect("https://你的官网/thank-you.html", 302);
    } catch (err) {
      console.error(err);
      return new Response("Server error", { status: 500, headers: corsHeaders });
    }
  },
} satisfies ExportedHandler<Env>;

interface Env {
  DB: D1Database;
  RESEND_API_KEY: string;
}
