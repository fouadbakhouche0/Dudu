import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createSession, hashPassword, roleForNewUser } from "@/lib/auth";
import { checkRequest, fail, getClientIp, ok, rateLimit, readJson } from "@/lib/security";
import { clean, vEmail, vName, vPassword } from "@/lib/validation";

export async function POST(req: Request) {
  if (!checkRequest(req)) return fail("bad_request", 403);
  if (!(await rateLimit(`register:${await getClientIp()}`, 10, 3600))) return fail("rate_limited", 429);
  const body = await readJson(req);
  if (!body) return fail("bad_request");

  const name = clean(body.name, 80);
  const email = clean(body.email, 254).toLowerCase();
  const err = vName(name) ?? vEmail(email) ?? vPassword(body.password);
  if (err) return fail(err);

  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing) return fail("email_taken", 409);

  const [user] = await db
    .insert(users)
    .values({ name, email, passwordHash: await hashPassword(body.password as string), role: await roleForNewUser(email) })
    .returning({ id: users.id });
  await createSession(user.id);
  return ok({ redirect: "/account" });
}
