import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { passwordResets, users } from "@/db/schema";
import { sendEmail, sha256 } from "@/lib/auth";
import { checkRequest, fail, getClientIp, getOrigin, ok, rateLimit, readJson } from "@/lib/security";
import { clean, vEmail } from "@/lib/validation";

export async function POST(req: Request) {
  if (!checkRequest(req)) return fail("bad_request", 403);
  const body = await readJson(req);
  if (!body) return fail("bad_request");
  const email = clean(body.email, 254).toLowerCase();
  const err = vEmail(email);
  if (err) return fail(err);

  if (!(await rateLimit(`forgot-ip:${await getClientIp()}`, 10, 3600)) || !(await rateLimit(`forgot:${email}`, 3, 3600)))
    return fail("rate_limited", 429);

  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  let devLink: string | undefined;
  if (user) {
    const token = randomBytes(32).toString("hex");
    await db.insert(passwordResets).values({
      tokenHash: sha256(token),
      userId: user.id,
      expiresAt: new Date(Date.now() + 3600_000),
    });
    const link = `${await getOrigin()}/reset-password?token=${token}`;
    const sent = await sendEmail(email, "DuduLuxe — Password reset", `Reset your password (valid for 1 hour):\n${link}`);
    // DEV ONLY: expose the link when no email provider is configured AND the flag is on.
    if (!sent && process.env.ENABLE_DEV_RESET_LINK === "true") devLink = link;
  }
  // Same response whether or not the account exists (no account enumeration).
  return ok({ devLink });
}
