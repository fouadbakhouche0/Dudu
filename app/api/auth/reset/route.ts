import { and, eq, gt, isNull } from "drizzle-orm";
import { db } from "@/db";
import { passwordResets, sessions, users } from "@/db/schema";
import { hashPassword, sha256 } from "@/lib/auth";
import { checkRequest, fail, getClientIp, ok, rateLimit, readJson } from "@/lib/security";
import { vPassword } from "@/lib/validation";

export async function POST(req: Request) {
  if (!checkRequest(req)) return fail("bad_request", 403);
  if (!(await rateLimit(`reset:${await getClientIp()}`, 20, 3600))) return fail("rate_limited", 429);
  const body = await readJson(req);
  if (!body || typeof body.token !== "string") return fail("invalid_token");
  const err = vPassword(body.password);
  if (err) return fail(err);

  const [row] = await db
    .select()
    .from(passwordResets)
    .where(
      and(
        eq(passwordResets.tokenHash, sha256(body.token)),
        isNull(passwordResets.usedAt),
        gt(passwordResets.expiresAt, new Date()),
      ),
    )
    .limit(1);
  if (!row) return fail("invalid_token", 400);

  const passwordHash = await hashPassword(body.password as string);
  await db.update(users).set({ passwordHash }).where(eq(users.id, row.userId));
  await db.update(passwordResets).set({ usedAt: new Date() }).where(eq(passwordResets.tokenHash, row.tokenHash));
  await db.delete(sessions).where(eq(sessions.userId, row.userId)); // sign out everywhere
  return ok();
}
