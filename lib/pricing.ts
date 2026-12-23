// Pure pricing logic — shared by the browser (live preview) and the server
// (authoritative calculation). No server-only imports here.
import { pricingConfig, type PricingConfig } from "../config/pricing";

export type CapReason = "none" | "discount_disabled" | "max_discount" | "min_profit";

export type LineOk = {
  ok: true;
  productId: string;
  qty: number;
  basePriceC: number;
  requestedPercent: number;
  appliedPercent: number;
  appliedBps: number;
  capReason: CapReason;
  discountPerUnitC: number;
  unitFinalC: number;
  subtotalC: number;
  discountTotalC: number;
  lineTotalC: number;
  grossProfitPerUnitC: number;
  grossProfitAfterPerUnitC: number;
  /** Internal only: (declared profit × qty) − discount. NOT net profit. */
  estimatedGrossProfitAfterC: number;
};
export type LineError = { ok: false; error: "unknown_product" | "min_qty" };

const toC = (dzd: number) => Math.round(dzd * 100);

export function calculateLine(
  productId: string,
  qty: number,
  cfg: PricingConfig = pricingConfig,
): LineOk | LineError {
  const p = cfg.products.find((x) => x.id === productId);
  if (!p) return { ok: false, error: "unknown_product" };
  if (!Number.isInteger(qty) || qty < cfg.minOrderQty) return { ok: false, error: "min_qty" };

  const baseC = toC(p.basePriceDZD);
  const profitC = toC(p.grossProfitPerUnitDZD);
  const tier = [...p.tiers].sort((a, b) => b.minQty - a.minQty).find((t) => qty >= t.minQty);
  const requestedPercent = tier?.percent ?? 0;

  let discountC = Math.round((baseC * requestedPercent) / 100);
  let capReason: CapReason = "none";

  if (!cfg.autoDiscountEnabled) {
    if (discountC > 0) capReason = "discount_disabled";
    discountC = 0;
  } else {
    const capMax = Math.round((baseC * cfg.maxDiscountPercent) / 100);
    if (discountC > capMax) {
      discountC = capMax;
      capReason = "max_discount";
    }
    if (cfg.minGrossProfitPerUnitDZD != null) {
      const capProfit = Math.max(0, profitC - toC(cfg.minGrossProfitPerUnitDZD));
      if (discountC > capProfit) {
        discountC = capProfit;
        capReason = "min_profit";
      }
    }
  }

  const unitFinalC = baseC - discountC;
  const appliedBps = baseC > 0 ? Math.round((discountC / baseC) * 10000) : 0;
  return {
    ok: true,
    productId,
    qty,
    basePriceC: baseC,
    requestedPercent,
    appliedPercent: appliedBps / 100,
    appliedBps,
    capReason,
    discountPerUnitC: discountC,
    unitFinalC,
    subtotalC: baseC * qty,
    discountTotalC: discountC * qty,
    lineTotalC: unitFinalC * qty,
    grossProfitPerUnitC: profitC,
    grossProfitAfterPerUnitC: profitC - discountC,
    estimatedGrossProfitAfterC: profitC * qty - discountC * qty,
  };
}

export type OrderTotals = {
  lines: LineOk[];
  subtotalC: number;
  discountTotalC: number;
  itemsTotalC: number;
  estimatedGrossProfitAfterC: number;
};

export function calculateOrder(
  items: { productId: string; qty: number }[],
  cfg: PricingConfig = pricingConfig,
): { ok: true; totals: OrderTotals } | { ok: false; error: LineError["error"] | "no_items" } {
  if (!items.length) return { ok: false, error: "no_items" };
  const lines: LineOk[] = [];
  for (const it of items) {
    const r = calculateLine(it.productId, it.qty, cfg);
    if (!r.ok) return { ok: false, error: r.error };
    lines.push(r);
  }
  return {
    ok: true,
    totals: {
      lines,
      subtotalC: lines.reduce((s, l) => s + l.subtotalC, 0),
      discountTotalC: lines.reduce((s, l) => s + l.discountTotalC, 0),
      itemsTotalC: lines.reduce((s, l) => s + l.lineTotalC, 0),
      estimatedGrossProfitAfterC: lines.reduce((s, l) => s + l.estimatedGrossProfitAfterC, 0),
    },
  };
}

export type ConfigIssue = { level: "error" | "warning"; message: string };

/** Admin-facing (Arabic) explanation of configuration problems. */
export function validatePricingConfig(cfg: PricingConfig = pricingConfig): ConfigIssue[] {
  const issues: ConfigIssue[] = [];
  if (!cfg.costsVerified) {
    issues.push({
      level: "warning",
      message:
        "تكاليف التصنيع والتغليف والشحن والعمولات والضرائب لم تُدخل بعد (costsVerified=false). هامش الربح غير مضمون، وشرائح الخصم مبدئية.",
    });
  }
  if (cfg.minGrossProfitPerUnitDZD == null) {
    issues.push({
      level: "warning",
      message:
        "لم يُحدَّد الحد الأدنى للربح الإجمالي للعلبة (minGrossProfitPerUnitDZD). لا يوجد سقف حماية بالربح إلا الحد الأقصى للخصم.",
    });
  }
  for (const p of cfg.products) {
    if (p.basePriceDZD <= 0) issues.push({ level: "error", message: `سعر المنتج ${p.id} غير صالح.` });
    for (const t of p.tiers) {
      if (t.minQty < cfg.minOrderQty)
        issues.push({ level: "error", message: `شريحة ${p.id} تبدأ من ${t.minQty} وهي أقل من الحد الأدنى للطلب.` });
      if (t.percent > cfg.maxDiscountPercent)
        issues.push({
          level: "warning",
          message: `خصم ${t.percent}% للمنتج ${p.id} (من ${t.minQty} علبة) يتجاوز الحد الأقصى ${cfg.maxDiscountPercent}% وسيُخفَّض تلقائيًا.`,
        });
    }
  }
  return issues;
}

export function capReasonText(r: CapReason): string {
  switch (r) {
    case "max_discount":
      return "خُفِّض الخصم لأنه تجاوز الحد الأقصى المسموح للخصم.";
    case "min_profit":
      return "خُفِّض الخصم لأنه كان سيُنزل الربح الإجمالي للعلبة تحت الحد الأدنى الذي حدّدتَه.";
    case "discount_disabled":
      return "الخصم التلقائي معطّل في الإعدادات.";
    default:
      return "";
  }
}
