// Contact form relay for Cloudflare Workers
// Holds the GitHub token as a secret so it never reaches the page
const LIMITS = { name: 100, email: 254, message: 5000 };

function reply(status, payload, env) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN,
      "Vary": "Origin",
    },
  });
}

export default {
  async fetch(request, env) {
    if (request.method !== "POST") return reply(405, { error: "Method not allowed" }, env);
    if (request.headers.get("Origin") !== env.ALLOWED_ORIGIN) {
      return reply(403, { error: "Origin not allowed" }, env);
    }

    let form;
    try {
      form = await request.formData();
    } catch {
      return reply(400, { error: "Invalid form data" }, env);
    }

    const oneLine = (key) => String(form.get(key) || "").replace(/[\r\n]+/g, " ").trim();
    const name = oneLine("name");
    const email = oneLine("email");
    const message = String(form.get("message") || "").trim();

    if (!name || !message || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) {
      return reply(400, { error: "A name, valid email and message are required" }, env);
    }
    if (name.length > LIMITS.name || email.length > LIMITS.email || message.length > LIMITS.message) {
      return reply(400, { error: "Message is too long" }, env);
    }

    const response = await fetch(`https://api.github.com/repos/${env.GITHUB_REPO}/dispatches`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.GITHUB_TOKEN}`,
        "Accept": "application/vnd.github+json",
        "Content-Type": "application/json",
        "User-Agent": "portfolio-contact-worker",
      },
      body: JSON.stringify({
        event_type: "contact-form-submission",
        client_payload: { name, email, message },
      }),
    });

    if (response.status !== 204) {
      console.error("GitHub dispatch failed:", response.status);
      return reply(502, { error: "Could not send message" }, env);
    }
    return reply(200, { success: true }, env);
  },
};
