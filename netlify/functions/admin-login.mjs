import { readFileSync } from "node:fs";
import { join } from "node:path";
import { safeEqual, createAdminSession, json, readBody } from "../../lib/netlify-utils.mjs";

export default async (request) => {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const body = await readBody(request);
    const usersFile = readFileSync(join(import.meta.dirname, "../../private/users.txt"), "utf8");
    const users = usersFile.split(/\r?\n/)
      .map(line => line.trim())
      .filter(line => line && !line.startsWith("#"))
      .map(line => {
        const separator = line.indexOf(":");
        if (separator < 1) return null;
        return { username: line.slice(0, separator).trim(), password: line.slice(separator + 1).trim() };
      }).filter(Boolean);
    const found = users.find(user =>
      safeEqual(user.username, String(body.username || "")) &&
      safeEqual(user.password, String(body.password || ""))
    );
    if (!found) return json({ error: "Login yoki parol noto‘g‘ri." }, 401);
    const session = await createAdminSession();
    return json({ ok: true, token: session.token, expiresAt: session.expiresAt });
  } catch (error) {
    console.error("Admin login error:", error);
    return json({ error: "Login tekshiruvida server xatoligi. users.txt fayli deploy ichida ekanini tekshiring." }, 500);
  }
};
