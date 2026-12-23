import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { orders, reviews } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { checkRequest, fail, ok, rateLimit, readJson } from "@/lib/security";
import { clean, vName } from "@/lib/validation";

export async function POST(req: Request) {
  if (!checkRequest(req)) return fail("bad_request", 403);
  const user = await getCurrentUser();
  if (!user) return fail("unauthorized", 401);
  if (!(await rateLimit(`review:${user.id}`, 5, 86400))) return fail("rate_limited", 429);
  const body = await readJson(req);
  if (!body) return fail("bad_request");

  const [paid] = await db
    .select({ id: orders.id })
    .from(orders)
    .where(and(eq(orders.userId, user.id), eq(orders.status, "paid")))
    .limit(1);
  if (!paid) return fail("no_paid_order", 403);

  const authorName = clean(body.name, 80);
  const comment = clean(body.comment, 1500);
  const rating = Number(body.rating);
  const err = vName(authorName);
  if (err) return fail(err);
  if (comment.length < 5) return fail("invalid_message");
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return fail("invalid_rating");
  if (body.consent !== true) return fail("consent_required");

  await db.insert(reviews).values({
    userId: user.id,
    authorName,
    // Country and dialect are stored ONLY if the customer typed them.
    country: clean(body.country, 60) || null,
    dialect: clean(body.dialect, 60) || null,
    rating,
    comment,
    consent: true,
    status: "pending",
  });
  return ok();
}
