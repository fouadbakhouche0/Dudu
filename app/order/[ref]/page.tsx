import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/db";
import { orderItems, orders } from "@/db/schema";
import { whatsappLink } from "@/config/site";
import { getCurrentUser } from "@/lib/auth";
import { formatDZD, formatPercent } from "@/lib/format";
import { getDict, getLocale } from "@/lib/i18n-server";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function OrderDonePage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  const t = getDict(await getLocale());
  const cur = t.common.currency;
  const [order] = await db.select().from(orders).where(eq(orders.ref, ref.toUpperCase())).limit(1);

  if (!order) {
    return (
      <div className="container-x py-24 text-center">
        <p className="text-xl">{t.order.notFound}</p>
        <Link href="/" className="btn btn-ghost mt-8">{t.common.backHome}</Link>
      </div>
    );
  }

  const user = await getCurrentUser();
  const privileged = !!user && (user.role === "admin" || user.id === order.userId);
  const phone = privileged ? order.phone : `${order.phone.slice(0, 4)}•••••${order.phone.slice(-3)}`;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
  const feeKnown = order.deliveryFee !== null;

  return (
    <div className="container-x max-w-3xl py-14 md:py-20">
      <p className="eyebrow">{t.order.doneTitle}</p>
      <h1 className="mt-3 text-4xl font-bold">
        <span className="gold-text">{t.order.doneTitle}</span>
      </h1>

      <div className="card mt-8 space-y-6 p-6 sm:p-8">
        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-mute">{t.order.ref}</dt>
            <dd className="text-2xl font-bold tracking-wider" dir="ltr">{order.ref}</dd>
          </div>
          <div>
            <dt className="text-sm text-mute">{t.order.status}</dt>
            <dd className="text-lg text-gold-soft">{t.status[order.status as keyof typeof t.status] ?? order.status}</dd>
          </div>
          <div>
            <dt className="text-sm text-mute">{t.order.name}</dt>
            <dd>{order.customerName}</dd>
          </div>
          <div>
            <dt className="text-sm text-mute">{t.order.phone}</dt>
            <dd dir="ltr" className="text-start">{phone}</dd>
          </div>
        </dl>

        <ul className="divide-y divide-line border-y border-line">
          {items.map((i) => (
            <li key={i.id} className="space-y-1 py-4">
              <div className="flex justify-between gap-3">
                <span dir="ltr">{i.productName} × {i.qty}</span>
                <span>{formatDZD(i.lineTotal, cur)}</span>
              </div>
              <p className="text-sm text-mute">
                {t.order.basePrice}: {formatDZD(i.basePrice, cur)} · {i.discountBps > 0 ? `${t.order.yourDiscount}: ${formatPercent(i.discountBps / 100)}` : t.order.noDiscount} · {t.order.unitAfter}: {formatDZD(i.unitFinal, cur)}
              </p>
            </li>
          ))}
        </ul>

        <dl className="space-y-2">
          <div className="flex justify-between"><dt>{t.order.productsTotal}</dt><dd>{formatDZD(order.itemsTotal, cur)}</dd></div>
          {order.discountTotal > 0 && (
            <div className="flex justify-between text-gold-soft"><dt>{t.order.saved}</dt><dd>{formatDZD(order.discountTotal, cur)}</dd></div>
          )}
          <div className="flex justify-between">
            <dt>{t.order.delivery}</dt>
            <dd>{feeKnown ? formatDZD(order.deliveryFee ?? 0, cur) : t.order.deliveryQuote}</dd>
          </div>
          <div className="flex items-baseline justify-between border-t border-gold/30 pt-3 text-lg">
            <dt className="font-bold">{feeKnown ? t.order.finalTotal : t.order.finalExcl}</dt>
            <dd className="gold-text text-2xl font-bold">{formatDZD(order.itemsTotal + (order.deliveryFee ?? 0), cur)}</dd>
          </div>
        </dl>

        <p className="text-mute">{t.order.next}</p>
        <div className="flex flex-wrap gap-3">
          <a
            className="btn btn-gold"
            target="_blank"
            rel="noopener noreferrer"
            href={whatsappLink(`DuduLuxe — ${t.order.ref}: ${order.ref}`)}
          >
            {t.order.sendRef}
          </a>
          <Link href="/" className="btn btn-ghost">{t.common.backHome}</Link>
        </div>
      </div>
    </div>
  );
}
