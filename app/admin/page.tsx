import { desc, inArray } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminButton, AdminSelect, DeliveryFeeForm, QualityCreateForm } from "@/components/AdminControls";
import { db } from "@/db";
import { inquiries, orderItems, orders, qualityRecords, reviews } from "@/db/schema";
import { catalog } from "@/config/catalog";
import { pricingConfig } from "@/config/pricing";
import { getCurrentUser } from "@/lib/auth";
import { formatDZD, formatPercent } from "@/lib/format";
import { calculateLine, capReasonText, validatePricingConfig } from "@/lib/pricing";

export const metadata: Metadata = { title: "DuduLuxe — الإدارة", robots: { index: false, follow: false } };

const TABS = [
  { id: "orders", label: "الطلبات" },
  { id: "inquiries", label: "الاستفسارات" },
  { id: "reviews", label: "التقييمات" },
  { id: "quality", label: "الجودة والتحقق" },
  { id: "pricing", label: "الخصومات والحساب" },
] as const;

const STATUS = [
  { value: "pending_payment", label: "بانتظار الدفع" },
  { value: "paid", label: "مدفوع" },
  { value: "payment_failed", label: "فشل الدفع" },
  { value: "cancelled", label: "ملغى" },
];
const money = (c: number) => formatDZD(c, "دج");
const fmtDate = (d: Date) => d.toISOString().slice(0, 16).replace("T", " ");

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/account");
  const { tab = "orders" } = await searchParams;
  const current = TABS.some((t) => t.id === tab) ? tab : "orders";

  return (
    <div dir="rtl" lang="ar" className="container-x py-12">
      <h1 className="text-4xl font-bold"><span className="gold-text">لوحة الإدارة</span></h1>
      <nav aria-label="أقسام الإدارة" className="mt-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link
            key={t.id}
            href={`/admin?tab=${t.id}`}
            aria-current={t.id === current ? "page" : undefined}
            className={`rounded-full border px-5 py-2 text-sm ${t.id === current ? "border-gold bg-gold text-ink" : "border-gold/40 text-gold-soft hover:bg-gold/10"}`}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      <div className="mt-8">
        {current === "orders" && <OrdersTab />}
        {current === "inquiries" && <InquiriesTab />}
        {current === "reviews" && <ReviewsTab />}
        {current === "quality" && <QualityTab />}
        {current === "pricing" && <PricingTab />}
      </div>
    </div>
  );
}

async function OrdersTab() {
  const list = await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(100);
  const items = list.length ? await db.select().from(orderItems).where(inArray(orderItems.orderId, list.map((o) => o.id))) : [];
  if (!list.length) return <p className="text-mute">لا توجد طلبات بعد.</p>;
  return (
    <div className="space-y-6">
      <p className="rounded-xl border border-gold/30 p-4 text-sm text-mute">
        «الربح الإجمالي التقديري بعد الخصم» = (الربح المبدئي للعلبة × الكمية) − قيمة الخصم. هو <strong>ليس صافي ربح</strong>: لم تُطرح منه
        تكاليف التصنيع والتغليف والشحن والعمولات والضرائب.
      </p>
      {list.map((o) => {
        const its = items.filter((i) => i.orderId === o.id);
        const gross = its.reduce((s, i) => s + i.grossProfitPerUnit * i.qty - i.discountPerUnit * i.qty, 0);
        return (
          <article key={o.id} className="card space-y-4 p-6">
            <header className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold tracking-wider" dir="ltr">{o.ref}</h2>
                <p className="text-sm text-mute">{fmtDate(o.createdAt)}</p>
              </div>
              <AdminSelect payload={{ action: "order_status", id: o.id }} field="status" value={o.status} options={STATUS} label="حالة الطلب" />
            </header>
            <p>
              {o.customerName} · <span dir="ltr">{o.phone}</span> — {o.wilayaCode} {o.wilayaName}، {o.commune}، {o.address}
              {o.notes ? ` — ملاحظات: ${o.notes}` : ""}
            </p>
            <ul className="text-sm text-mute">
              {its.map((i) => (
                <li key={i.id}>
                  <span dir="ltr">{i.productName}</span> × {i.qty} — خصم {formatPercent(i.discountBps / 100)} ({money(i.discountPerUnit)} للعلبة) — {money(i.lineTotal)}
                  {i.capReason ? ` — ⚠ ${capReasonText(i.capReason as never)}` : ""}
                </li>
              ))}
            </ul>
            <dl className="grid gap-2 text-sm sm:grid-cols-4">
              <div><dt className="text-mute">إجمالي المنتجات</dt><dd className="font-bold">{money(o.itemsTotal)}</dd></div>
              <div><dt className="text-mute">قيمة الخصم</dt><dd>{money(o.discountTotal)}</dd></div>
              <div><dt className="text-mute">التوصيل</dt><dd>{o.deliveryFee === null ? "بانتظار عرض سعر" : money(o.deliveryFee)}</dd></div>
              <div><dt className="text-mute">الربح الإجمالي التقديري بعد الخصم</dt><dd>{money(gross)}</dd></div>
            </dl>
            <DeliveryFeeForm id={o.id} currentDZD={o.deliveryFee === null ? null : o.deliveryFee / 100} note={o.deliveryNote ?? ""} />
          </article>
        );
      })}
    </div>
  );
}

async function InquiriesTab() {
  const list = await db.select().from(inquiries).orderBy(desc(inquiries.createdAt)).limit(100);
  if (!list.length) return <p className="text-mute">لا توجد رسائل بعد.</p>;
  return (
    <ul className="space-y-4">
      {list.map((q) => (
        <li key={q.id} className="card space-y-2 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <strong>{q.name} <span className="text-sm text-gold">({q.kind === "quote" ? "عرض سعر" : "استفسار"})</span></strong>
            <span className="text-sm text-mute">{fmtDate(q.createdAt)} · {q.locale}</span>
          </div>
          <p dir="ltr" className="text-start text-sm">{q.phone}{q.email ? ` · ${q.email}` : ""}{q.quantity ? ` · qty ${q.quantity}` : ""}</p>
          <p>{q.message}</p>
          <AdminButton payload={{ action: "inquiry_handled", id: q.id, handled: !q.handled }}>
            {q.handled ? "✓ تمت المعالجة — إعادة فتح" : "وسم كمُعالَج"}
          </AdminButton>
        </li>
      ))}
    </ul>
  );
}

async function ReviewsTab() {
  const list = await db.select().from(reviews).orderBy(desc(reviews.createdAt)).limit(100);
  return (
    <div className="space-y-4">
      <p className="text-sm text-mute">لا تُنشر إلا التقييمات التي وافق أصحابها على النشر وراجعتها هنا. البلد واللهجة تُعرض فقط إن كتبها العميل بنفسه.</p>
      {list.length === 0 && <p className="text-mute">لا توجد تقييمات بعد.</p>}
      {list.map((r) => (
        <article key={r.id} className="card space-y-2 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <strong>{r.authorName}{r.country ? ` — ${r.country}` : ""}{r.dialect ? ` · ${r.dialect}` : ""}</strong>
            <span className="text-gold">{"★".repeat(r.rating)}</span>
          </div>
          <p>{r.comment}</p>
          <AdminSelect
            payload={{ action: "review_status", id: r.id }}
            field="status"
            value={r.status}
            label="حالة التقييم"
            options={[
              { value: "pending", label: "قيد المراجعة" },
              { value: "approved", label: "منشور" },
              { value: "rejected", label: "مرفوض" },
            ]}
          />
        </article>
      ))}
    </div>
  );
}

async function QualityTab() {
  const list = await db.select().from(qualityRecords).orderBy(desc(qualityRecords.createdAt));
  return (
    <div className="space-y-8">
      <div className="rounded-xl border border-gold/30 p-4 text-sm text-mute">
        قسم «الجودة والتحقق» مخفي عن الجمهور افتراضيًا. للظهور يجب: تفعيل <code dir="ltr">features.qualitySection</code> في
        <code dir="ltr"> src/config/site.ts</code>، وأن يكون السجل مُثبَتًا (رقم وثيقة + مرجع ملف إثبات + إذن استخدام «مُنح») ثم تفعيل «نشر». لا يُعرض أي شعار لجهة خارجية.
      </div>
      <section className="card p-6">
        <h2 className="mb-4 text-xl font-bold">إضافة سجل داخلي</h2>
        <QualityCreateForm />
      </section>
      <ul className="space-y-4">
        {list.map((r) => (
          <li key={r.id} className="card space-y-3 p-5">
            <p><strong>{r.labName}</strong> — {r.analysisType} — <span dir="ltr">{r.analysisDate}</span> — وثيقة <span dir="ltr">{r.documentNumber}</span></p>
            <p className="text-sm text-mute">ملف الإثبات: {r.proofRef || "— غير مُدخل —"} {r.internalNotes ? `· ${r.internalNotes}` : ""}</p>
            <div className="flex flex-wrap items-center gap-3">
              <AdminSelect
                payload={{ action: "quality_update", id: r.id }}
                field="logoPermission"
                value={r.logoPermission}
                label="إذن استخدام الشعار"
                options={[
                  { value: "none", label: "لا يوجد إذن" },
                  { value: "pending", label: "قيد الطلب" },
                  { value: "granted", label: "مُنح الإذن (مثبت)" },
                ]}
              />
              <AdminButton payload={{ action: "quality_update", id: r.id, isPublic: !r.isPublic }}>
                {r.isPublic ? "إلغاء النشر" : "نشر للجمهور"}
              </AdminButton>
              <AdminButton payload={{ action: "quality_delete", id: r.id }} confirmText="حذف هذا السجل؟">حذف</AdminButton>
              <span className={r.isPublic ? "text-success" : "text-mute"}>{r.isPublic ? "منشور" : "غير منشور"}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PricingTab() {
  const issues = validatePricingConfig();
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-xl font-bold">حالة الإعدادات (src/config/pricing.ts)</h2>
        {issues.length === 0 && <p className="text-success">لا توجد ملاحظات.</p>}
        {issues.map((i, k) => (
          <p key={k} className={`rounded-xl border p-4 text-sm ${i.level === "error" ? "border-danger/60 text-danger" : "border-gold/40 text-gold-soft"}`}>
            {i.level === "error" ? "خطأ: " : "تنبيه: "}{i.message}
          </p>
        ))}
        <dl className="grid gap-2 text-sm sm:grid-cols-4">
          <div><dt className="text-mute">الحد الأدنى للطلب</dt><dd>{pricingConfig.minOrderQty} علبة</dd></div>
          <div><dt className="text-mute">الخصم التلقائي</dt><dd>{pricingConfig.autoDiscountEnabled ? "مفعّل" : "معطّل"}</dd></div>
          <div><dt className="text-mute">الحد الأقصى للخصم</dt><dd>{pricingConfig.maxDiscountPercent}%</dd></div>
          <div><dt className="text-mute">أدنى ربح إجمالي للعلبة بعد الخصم</dt><dd>{pricingConfig.minGrossProfitPerUnitDZD ?? "غير محدد"}</dd></div>
        </dl>
      </section>

      <section className="space-y-3 text-sm text-mute">
        <h2 className="text-xl font-bold text-ivory">طريقة الحساب</h2>
        <p>الخصم لكل علبة = سعر البيع الأساسي × نسبة الخصم.</p>
        <p>الربح الإجمالي بعد الخصم للعلبة = الربح الإجمالي قبل الخصم − الخصم لكل علبة.</p>
        <p>الربح الإجمالي التقديري للطلب = (الربح المبدئي للعلبة × الكمية) − قيمة الخصم. <strong className="text-ivory">ليس صافي ربح</strong> قبل طرح كل التكاليف.</p>
        <p>يُخفَّض الخصم تلقائيًا إذا تجاوز الحد الأقصى، أو إذا كان سيُنزل الربح الإجمالي للعلبة تحت الحد الأدنى الذي تحدده، ويظهر سبب التخفيض هنا وعلى كل طلب.</p>
      </section>

      {pricingConfig.products.map((p) => (
        <section key={p.id} className="card overflow-x-auto p-5">
          <h3 className="mb-3 text-lg font-bold" dir="ltr">{catalog.find((c) => c.id === p.id)?.name} — {p.basePriceDZD} دج / ربح مبدئي {p.grossProfitPerUnitDZD} دج</h3>
          <table className="w-full min-w-[640px] text-start text-sm">
            <thead className="text-mute">
              <tr>
                <th className="py-2 text-start">من كمية</th>
                <th className="text-start">الخصم المقترح</th>
                <th className="text-start">الخصم المطبّق</th>
                <th className="text-start">الخصم/علبة</th>
                <th className="text-start">الربح الإجمالي/علبة بعد الخصم</th>
                <th className="text-start">ربح إجمالي تقديري عند أول الشريحة</th>
                <th className="text-start">ملاحظة</th>
              </tr>
            </thead>
            <tbody>
              {p.tiers.map((t) => {
                const r = calculateLine(p.id, t.minQty);
                if (!r.ok) return null;
                return (
                  <tr key={t.minQty} className="border-t border-line">
                    <td className="py-2">{t.minQty}</td>
                    <td>{formatPercent(t.percent)}</td>
                    <td>{formatPercent(r.appliedPercent)}</td>
                    <td>{money(r.discountPerUnitC)}</td>
                    <td>{money(r.grossProfitAfterPerUnitC)}</td>
                    <td>{money(r.estimatedGrossProfitAfterC)}</td>
                    <td className="text-gold-soft">{capReasonText(r.capReason)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      ))}
    </div>
  );
}
