import { destroyAdminSession, json } from "../../lib/netlify-utils.mjs";

export default async (request) => {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    await destroyAdminSession(request);
    return json({ ok: true });
  } catch (error) {
    return json({ error: "Chiqishda xatolik." }, 500);
  }
};
