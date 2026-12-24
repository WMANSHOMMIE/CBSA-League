import { getStore } from "@netlify/blobs";

const headers = { "content-type": "application/json", "cache-control": "no-store" };
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers });

export default async (req) => {
  const store = getStore({ name: "cbsa", consistency: "strong" });

  if (req.method === "GET") {
    const data = await store.get("data", { type: "json" });
    return reply(data || {});
  }

  if (req.method === "POST") {
    const secret = Netlify.env.get("ADMIN_PASSWORD");
    if (!secret) return reply({ error: "ADMIN_PASSWORD is not set" }, 503);
    let body;
    try { body = await req.json(); } catch { return reply({ error: "Bad request" }, 400); }
    if (body.password !== secret) return reply({ error: "Wrong password" }, 401);
    if (body.data) {
      if (!body.data.seasons) return reply({ error: "Invalid data" }, 400);
      await store.setJSON("data", body.data);
    }
    return reply({ ok: true });
  }

  return reply({ error: "Method not allowed" }, 405);
};

export const config = { path: "/api/data" };
