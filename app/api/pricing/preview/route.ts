import { calculateLine } from "@/lib/pricing";
import { checkRequest, fail, readJson } from "@/lib/security";
import { NextResponse } from "next/server";

/**
 * Live price preview for the order form. Computed on the server so the owner's
 * internal profit figures and caps never reach the browser. Only public fields are returned.
 */
export async function POST(req: Request) {
  if (!checkRequest(req)) return fail("bad_request", 403);
  const body = await readJson(req);
  const raw = Array.isArray(body?.items) ? (body!.items as unknown[]).slice(0, 10) : [];
  const lines = raw.map((i) => {
    const productId = String((i as { productId?: unknown }).productId ?? "");
    const qty = Number((i as { qty?: unknown }).qty);
    const r = calculateLine(productId, qty);
    if (!r.ok) return { productId, ok: false as const, error: r.error };
    return {
      productId,
      ok: true as const,
      qty: r.qty,
      basePriceC: r.basePriceC,
      appliedPercent: r.appliedPercent,
      discountPerUnitC: r.discountPerUnitC,
      unitFinalC: r.unitFinalC,
      discountTotalC: r.discountTotalC,
      lineTotalC: r.lineTotalC,
    };
  });
  return NextResponse.json({ ok: true, lines });
}
