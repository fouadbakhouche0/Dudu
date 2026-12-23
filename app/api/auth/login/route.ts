import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createSession, verifyPassword } from "@/lib/auth";
import { checkRequest, fail, getClientIp, ok, rateLimit, readJson } from "@/lib/security";
import { clean } from "@/lib/validation";

export async function POST(req: Request) {
  if (!checkRequest(req)) return fail("bad_request", 403);
  const body = await readJson(req);
  if (!body) return fail("bad_request");
  const email = clean(body.email, 254).toLowerCase();
  const password = typeof body.password === "string" ? body.password.slice(0, 200) : "";

  const ip = await getClientIp();
  if (!(await rateLimit(`login-ip:${ip}`, 30, 900)) || !(await rateLimit(`login-email:${email}`, 8, 900)))
    return fail("rate_limited", 429);

  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  const valid = await verifyPassword(password, user?.passwordHash ?? null);
  if (!user || !valid) return fail("bad_credentials", 401);

  await createSession(user.id);
  return ok({ redirect: user.role === "admin" ? "/admin" : "/account" });
}
