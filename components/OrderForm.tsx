"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { fmt } from "@/lib/locales";
import { formatDZD, formatPercent } from "@/lib/format";
import { postJson } from "@/lib/client-api";
import { normalizePhone } from "@/lib/validation";
import { useI18n } from "./I18nProvider";

type Line =
  | { productId: string; ok: false; error: string }
  | {
      productId: string;
      ok: true;
      qty: number;
      basePriceC: number;
      appliedPercent: number;
      discountPerUnitC: number;
      unitFinalC: number;
      discountTotalC: number;
      lineTotalC: number;
    };

export type OrderFormProps = {
  products: { id: string; name: string; typeLabel: string }[];
  initialProductId?: string;
  wilayas: { code: string; label: string }[];
  /** wilaya code -> fee in DZD (only verified rates) */
  deliveryRates: Record<string, number>;
  minQty: number;
  payment: { baridimob: string | null; card: boolean };
};

export function OrderForm({ products, initialProductId, wilayas, deliveryRates, minQty, payment }: OrderFormProps) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const cur = t.common.currency;
  const err = (code?: string) => (code ? ((t.errors as Record<string, string>)[code] ?? t.errors.server_error) : "");

  const [qty, setQty] = useState<Record<string, string>>(() =>
    Object.fromEntries(products.map((p) => [p.id, p.id === initialProductId ? String(minQty) : ""])),
  );
  const [lines, setLines] = useState<Record<string, Line>>({});
  const [wilaya, setWilaya] = useState("");
  const [ack, setAck] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const qtyKey = JSON.stringify(qty);
  const items = useMemo(
    () =>
      Object.entries(JSON.parse(qtyKey) as Record<string, string>)
        .map(([productId, v]) => ({ productId, qty: Number(v) }))
        .filter((i) => Number.isInteger(i.qty) && i.qty >= minQty),
    [qtyKey, minQty],
  );

  // Live preview comes from the server (authoritative rules, no internal margins exposed).
  useEffect(() => {
    if (!items.length) return;
    const ctl = new AbortController();
    const id = setTimeout(async () => {
      try {
        const res = await fetch("/api/pricing/preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items }),
          signal: ctl.signal,
        });
        const data = (await res.json()) as { lines?: Line[] };
        if (data.lines) setLines(Object.fromEntries(data.lines.map((l) => [l.productId, l])));
      } catch {
        /* aborted or offline — keep the last preview */
      }
    }, 250);
    return () => {
      clearTimeout(id);
      ctl.abort();
    };
  }, [items]);

  const active = items.map((i) => lines[i.productId]).filter((l): l is Extract<Line, { ok: true }> => !!l && l.ok && items.some((i) => i.productId === l.productId && i.qty === l.qty));
  const productsTotal = active.reduce((s, l) => s + l.lineTotalC, 0);
  const saved = active.reduce((s, l) => s + l.discountTotalC, 0);
  const feeDZD = wilaya ? deliveryRates[wilaya] : undefined;
  const feeKnown = feeDZD !== undefined;
  const feeC = feeKnown ? Math.round(feeDZD * 100) : 0;
  const needsAck = active.length > 0 && !feeKnown;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const v = (k: string) => String(fd.get(k) ?? "").trim();
    const next: Record<string, string> = {};
    const anyTyped = Object.values(qty).some((x) => x.trim() !== "");
    const bad = Object.values(qty).some((x) => x.trim() !== "" && !(Number.isInteger(Number(x)) && Number(x) >= minQty));
    if (!anyTyped) next.items = "no_items";
    else if (bad) next.items = "min_qty";
    if (v("name").length < 2) next.name = "invalid_name";
    if (!normalizePhone(v("phone"))) next.phone = "invalid_phone";
    if (!wilaya) next.wilaya = "invalid_wilaya";
    if (v("commune").length < 2) next.commune = "invalid_commune";
    if (v("address").length < 5) next.address = "invalid_address";
    if (needsAck && !ack) next.ack = "confirm_required";
    setErrors(next);
    setFormError("");
    if (Object.keys(next).length) return;

    setSubmitting(true);
    const res = await postJson("/api/orders", {
      items,
      name: v("name"),
      phone: v("phone"),
      wilayaCode: wilaya,
      commune: v("commune"),
      address: v("address"),
      notes: v("notes"),
      deliveryAck: ack,
      locale,
    });
    if (res.ok && typeof res.ref === "string") {
      router.push(`/order/${res.ref}`);
    } else {
      setSubmitting(false);
      setFormError(err(res.error));
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
      <div className="space-y-10">
        {/* Step 1 */}
        <fieldset className="card p-6 sm:p-8">
          <legend className="px-2 text-xl font-bold text-gold-soft">{t.order.step1}</legend>
          <div className="mt-4 space-y-6">
            {products.map((p) => {
              const raw = qty[p.id] ?? "";
              const n = Number(raw);
              const tooLow = raw.trim() !== "" && !(Number.isInteger(n) && n >= minQty);
              const line = lines[p.id];
              const shown = line && line.ok && line.qty === n ? line : null;
              return (
                <div key={p.id} className="rounded-2xl border border-line p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-xl font-bold" dir="ltr">{p.name}</h3>
                    <span className="text-sm text-gold">{p.typeLabel}</span>
                  </div>
                  <label className="label mt-4" htmlFor={`qty-${p.id}`}>
                    {t.order.qty} <span className="text-mute">({t.order.skipHint})</span>
                  </label>
                  <input
                    id={`qty-${p.id}`}
                    type="number"
                    inputMode="numeric"
                    min={0}
                    step={1}
                    dir="ltr"
                    value={raw}
                    placeholder={String(minQty)}
                    onChange={(e) => setQty((s) => ({ ...s, [p.id]: e.target.value }))}
                    className="input max-w-xs"
                    aria-invalid={tooLow}
                    aria-describedby={`qty-help-${p.id}`}
                  />
                  <div id={`qty-help-${p.id}`} className="mt-3 text-sm" aria-live="polite">
                    {raw.trim() === "" && <p className="text-mute">{t.order.pickQty}</p>}
                    {tooLow && <p className="text-danger">{fmt(t.order.minError, { min: minQty })}</p>}
                    {shown && shown.ok && (
                      <dl className="grid grid-cols-2 gap-x-4 gap-y-1 rounded-xl bg-ink/60 p-4">
                        <dt className="text-mute">{t.order.basePrice}</dt>
                        <dd className="text-end">{formatDZD(shown.basePriceC, cur)}</dd>
                        <dt className="text-mute">{t.order.yourDiscount}</dt>
                        <dd className="text-end text-gold-soft">
                          {shown.appliedPercent > 0 ? fmt(t.order.discountLabel, { p: formatPercent(shown.appliedPercent) }) : t.order.noDiscount}
                        </dd>
                        <dt className="text-mute">{t.order.unitAfter}</dt>
                        <dd className="text-end">{formatDZD(shown.unitFinalC, cur)}</dd>
                        <dt className="font-bold">{t.order.lineTotal}</dt>
                        <dd className="text-end font-bold text-gold-soft">{formatDZD(shown.lineTotalC, cur)}</dd>
                      </dl>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          {errors.items && <p className="field-error" role="alert">{err(errors.items)}</p>}
        </fieldset>

        {/* Step 2 */}
        <fieldset className="card p-6 sm:p-8">
          <legend className="px-2 text-xl font-bold text-gold-soft">{t.order.step2}</legend>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <TextField id="o-name" name="name" label={t.order.name} autoComplete="name" error={err(errors.name)} />
            <TextField id="o-phone" name="phone" label={t.order.phone} type="tel" autoComplete="tel" dir="ltr" placeholder={t.order.phoneHint} error={err(errors.phone)} />
            <div>
              <label className="label" htmlFor="o-wilaya">{t.order.wilaya}</label>
              <select id="o-wilaya" value={wilaya} onChange={(e) => setWilaya(e.target.value)} className="input" aria-invalid={!!errors.wilaya}>
                <option value="">{t.order.wilayaPick}</option>
                {wilayas.map((w) => (
                  <option key={w.code} value={w.code}>{w.code} — {w.label}</option>
                ))}
              </select>
              {errors.wilaya && <p className="field-error">{err(errors.wilaya)}</p>}
            </div>
            <TextField id="o-commune" name="commune" label={t.order.commune} error={err(errors.commune)} />
            <div className="sm:col-span-2">
              <TextField id="o-address" name="address" label={t.order.address} autoComplete="street-address" error={err(errors.address)} />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="o-notes">{t.order.notes} ({t.common.optional})</label>
              <textarea id="o-notes" name="notes" rows={3} maxLength={500} className="input" />
            </div>
          </div>
        </fieldset>

        {/* Step 3 */}
        <fieldset className="card p-6 sm:p-8">
          <legend className="px-2 text-xl font-bold text-gold-soft">{t.order.step3}</legend>
          <div className="mt-3 space-y-3 text-mute">
            {!payment.baridimob && !payment.card && <p>{t.order.payNone}</p>}
            {payment.baridimob && (
              <p><strong className="text-ivory">{t.order.payBaridimob}:</strong> {payment.baridimob}</p>
            )}
            {payment.card && <p><strong className="text-ivory">{t.order.payCard}</strong></p>}
          </div>
        </fieldset>
      </div>

      {/* Summary */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="card space-y-4 p-6 sm:p-8" aria-live="polite">
          <h2 className="text-2xl font-bold">{t.order.summary}</h2>
          {active.length === 0 ? (
            <p className="text-mute">{t.order.pickQty}</p>
          ) : (
            <dl className="space-y-3">
              {active.map((l) => (
                <div key={l.productId} className="flex justify-between gap-3 text-sm">
                  <dt className="text-mute" dir="ltr">
                    {products.find((p) => p.id === l.productId)?.name} × {l.qty}
                  </dt>
                  <dd>{formatDZD(l.lineTotalC, cur)}</dd>
                </div>
              ))}
              <div className="flex justify-between border-t border-line pt-3">
                <dt>{t.order.productsTotal}</dt>
                <dd className="font-bold">{formatDZD(productsTotal, cur)}</dd>
              </div>
              {saved > 0 && (
                <div className="flex justify-between text-gold-soft">
                  <dt>{t.order.saved}</dt>
                  <dd>{formatDZD(saved, cur)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt>{t.order.delivery}</dt>
                <dd className="text-end">{feeKnown ? formatDZD(feeC, cur) : t.order.deliveryQuote}</dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-gold/30 pt-4 text-lg">
                <dt className="font-bold">{feeKnown ? t.order.finalTotal : t.order.finalExcl}</dt>
                <dd className="gold-text text-2xl font-bold">{formatDZD(productsTotal + feeC, cur)}</dd>
              </div>
            </dl>
          )}

          {needsAck && (
            <label className="flex items-start gap-3 rounded-xl border border-line p-3 text-sm">
              <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} className="mt-1 h-5 w-5 accent-[#d4af5a]" />
              <span>{t.order.deliveryAck}</span>
            </label>
          )}
          {errors.ack && <p className="field-error" role="alert">{err(errors.ack)}</p>}

          <button type="submit" className="btn btn-gold w-full" disabled={submitting}>
            {submitting ? t.order.submitting : t.order.submit}
          </button>
          {formError && <p className="field-error" role="alert">{formError}</p>}
          <p className="text-xs text-mute">{t.order.afterSubmit}</p>
        </div>
      </aside>
    </form>
  );
}

function TextField({
  id, name, label, error, ...rest
}: { id: string; name: string; label: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <input id={id} name={name} className="input" aria-invalid={!!error} {...rest} />
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
