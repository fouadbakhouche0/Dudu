import { randomInt } from "node:crypto";
import { db } from "@/db";
import { orderItems, orders } from "@/db/schema";
import { deliveryConfig, wilayas } from "@/config/delivery";
import { catalog } from "@/config/catalog";
import { getCurrentUser } from "@/lib/auth";
import { isLocale } from "@/lib/locales";
import { calculateOrder } from "@/lib/pricing";
import { checkRequest, fail, getClientIp, ok, rateLimit, readJson } from "@/lib/security";
import { clean, normalizePhone, vName } from "@/lib/validation";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const makeRef = () => "DL-" + Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

export async function POST(req: Request) {
  if (!checkRequest(req)) return fail("bad_request", 403);
  if (!(await rateLimit(`order:${await getClientIp()}`, 10, 3600))) return fail("rate_limited", 429);
  const body = await readJson(req);
  if (!body) return fail("bad_request");

  // Items — the server recomputes everything; client numbers are never trusted.
  const rawItems = Array.isArray(body.items) ? body.items : [];
  const items = rawItems
    .map((i) => ({ productId: String((i as { productId?: unknown }).productId ?? ""), qty: Number((i as { qty?: unknown }).qty) }))
    .filter((i) => i.qty > 0);
  if (!items.length) return fail("no_items");
  if (new Set(items.map((i) => i.productId)).size !== items.length || items.some((i) => i.qty > 1_000_000))
    return fail("invalid_qty");
  const calc = calculateOrder(items);
  if (!calc.ok) return fail(calc.error);

  const customerName = clean(body.name, 80);
  const phone = normalizePhone(clean(body.phone, 30));
  const wilaya = wilayas.find((w) => w.code === body.wilayaCode);
  const commune = clean(body.commune, 80);
  const address = clean(body.address, 250);
  const notes = clean(body.notes, 500) || null;

  const err =
    vName(customerName) ??
    (phone ? null : "invalid_phone") ??
    null;
  if (err) return fail(err);
  if (!phone) return fail("invalid_phone");
  if (!wilaya) return fail("invalid_wilaya");
  if (commune.length < 2) return fail("invalid_commune");
  if (address.length < 5) return fail("invalid_address");

  const rate = deliveryConfig.rates[wilaya.code];
  const deliveryFee = rate ? Math.round(rate.feeDZD * 100) : null;
  if (deliveryFee === null && body.deliveryAck !== true) return fail("confirm_required");

  const user = await getCurrentUser();
  const ref = makeRef();
  const t = calc.totals;
  const locale = isLocale(body.locale) ? body.locale : "ar";

  await db.transaction(async (tx) => {
    const [order] = await tx
      .insert(orders)
      .values({
        ref,
        userId: user?.id ?? null,
        customerName,
        phone,
        wilayaCode: wilaya.code,
        wilayaName: wilaya.ar,
        commune,
        address,
        notes,
        status: "pending_payment",
        itemsSubtotal: t.subtotalC,
        discountTotal: t.discountTotalC,
        itemsTotal: t.itemsTotalC,
        deliveryFee,
        deliveryNote: deliveryFee === null ? "بانتظار عرض سعر التوصيل" : null,
        locale,
      })
      .returning({ id: orders.id });
    await tx.insert(orderItems).values(
      t.lines.map((l) => ({
        orderId: order.id,
        productId: l.productId,
        productName: catalog.find((c) => c.id === l.productId)?.name ?? l.productId,
        qty: l.qty,
        basePrice: l.basePriceC,
        discountBps: l.appliedBps,
        discountPerUnit: l.discountPerUnitC,
        unitFinal: l.unitFinalC,
        lineTotal: l.lineTotalC,
        grossProfitPerUnit: l.grossProfitPerUnitC,
        capReason: l.capReason === "none" ? null : l.capReason,
      })),
    );
  });

  return ok({ ref });
}
