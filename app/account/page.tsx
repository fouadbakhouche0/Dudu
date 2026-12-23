import { desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ReviewForm } from "@/components/ReviewForm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { formatDZD } from "@/lib/format";
import { getDict, getLocale } from "@/lib/i18n-server";

export const metadata: Metadata = { title: "DuduLuxe", robots: { index: false } };

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const t = getDict(await getLocale());
  const mine = await db.select().from(orders).where(eq(orders.userId, user.id)).orderBy(desc(orders.createdAt));
  const hasPaid = mine.some((o) => o.status === "paid");

  return (
    <div className="container-x max-w-3xl space-y-10 py-14 md:py-20">
      <div>
        <h1 className="text-4xl font-bold"><span className="gold-text">{t.account.title}</span></h1>
        <p className="mt-2 text-mute">{user.name} · <span dir="ltr">{user.email}</span></p>
      </div>

      <section className="card p-6 sm:p-8">
        <h2 className="text-2xl font-bold">{t.account.orders}</h2>
        {mine.length === 0 ? (
          <p className="mt-4 text-mute">{t.account.noOrders}</p>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {mine.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <Link href={`/order/${o.ref}`} className="font-bold tracking-wider text-gold-soft hover:underline" dir="ltr">{o.ref}</Link>
                <span className="text-sm text-mute">{t.status[o.status as keyof typeof t.status] ?? o.status}</span>
                <span>{formatDZD(o.itemsTotal, t.common.currency)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card p-6 sm:p-8">
        <h2 className="text-2xl font-bold">{t.account.reviewTitle}</h2>
        <div className="mt-4">
          {hasPaid ? <ReviewForm defaultName={user.name} /> : <p className="text-mute">{t.account.reviewLocked}</p>}
        </div>
      </section>
    </div>
  );
}
