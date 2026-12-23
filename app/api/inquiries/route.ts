import { db } from "@/db";
import { inquiries } from "@/db/schema";
import { isLocale } from "@/lib/locales";
import { checkRequest, fail, getClientIp, ok, rateLimit, readJson } from "@/lib/security";
import { clean, normalizePhone, vEmail, vName } from "@/lib/validation";

export async function POST(req: Request) {
  if (!checkRequest(req)) return fail("bad_request", 403);
  if (!(await rateLimit(`inquiry:${await getClientIp()}`, 6, 3600))) return fail("rate_limited", 429);
  const body = await readJson(req);
  if (!body) return fail("bad_request");

  const name = clean(body.name, 80);
  const phone = normalizePhone(clean(body.phone, 30));
  const email = clean(body.email, 254).toLowerCase();
  const message = clean(body.message, 2000);
  const qty = Number(body.quantity);
  const kind = body.kind === "quote" ? "quote" : "contact";

  const err = vName(name) ?? (phone ? null : "invalid_phone") ?? (email ? vEmail(email) : null);
  if (err) return fail(err);
  if (message.length < 5) return fail("invalid_message");
  if (!phone) return fail("invalid_phone");

  await db.insert(inquiries).values({
    kind,
    name,
    phone,
    email: email || null,
    message,
    quantity: Number.isInteger(qty) && qty > 0 && qty < 10_000_000 ? qty : null,
    locale: isLocale(body.locale) ? body.locale : "ar",
  });
  return ok();
}
