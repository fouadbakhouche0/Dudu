"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { postJson } from "@/lib/client-api";

const MESSAGES: Record<string, string> = {
  publish_blocked: "لا يمكن النشر: يلزم إدخال مرجع ملف الإثبات ورقم الوثيقة وأن تكون حالة إذن الاستخدام «granted».",
  unauthorized: "انتهت الجلسة أو لا تملك صلاحية الإدارة.",
  bad_request: "بيانات غير صالحة.",
};

function useAdminPost() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function run(payload: Record<string, unknown>) {
    setBusy(true);
    const res = await postJson("/api/admin", payload);
    setBusy(false);
    if (!res.ok) {
      alert(MESSAGES[res.error ?? ""] ?? "تعذّر تنفيذ العملية.");
      return false;
    }
    router.refresh();
    return true;
  }
  return { run, busy };
}

export function AdminSelect({
  payload,
  field,
  value,
  options,
  label,
}: {
  payload: Record<string, unknown>;
  field: string;
  value: string;
  options: { value: string; label: string }[];
  label: string;
}) {
  const { run, busy } = useAdminPost();
  return (
    <select
      aria-label={label}
      value={value}
      disabled={busy}
      onChange={(e) => run({ ...payload, [field]: e.target.value })}
      className="input !w-auto !py-1.5 text-sm"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}

export function AdminButton({ payload, children, confirmText }: { payload: Record<string, unknown>; children: React.ReactNode; confirmText?: string }) {
  const { run, busy } = useAdminPost();
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => (!confirmText || confirm(confirmText)) && run(payload)}
      className="rounded-full border border-gold/50 px-4 py-1.5 text-sm text-gold-soft hover:bg-gold/10 disabled:opacity-50"
    >
      {children}
    </button>
  );
}

export function DeliveryFeeForm({ id, currentDZD, note }: { id: string; currentDZD: number | null; note: string }) {
  const { run, busy } = useAdminPost();
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    await run({ action: "order_delivery", id, feeDZD: Number(fd.get("fee")), note: String(fd.get("note") ?? "") });
  }
  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-end gap-2">
      <label className="text-xs text-mute">
        رسوم التوصيل (دج)
        <input name="fee" type="number" min={0} step="1" defaultValue={currentDZD ?? ""} required dir="ltr" className="input !py-1.5 text-sm" />
      </label>
      <label className="text-xs text-mute">
        ملاحظة (شركة التوصيل/المدة بعد التحقق)
        <input name="note" defaultValue={note} maxLength={200} className="input !py-1.5 text-sm" />
      </label>
      <button disabled={busy} className="rounded-full bg-gold px-4 py-1.5 text-sm font-bold text-ink disabled:opacity-50">حفظ</button>
    </form>
  );
}

export function QualityCreateForm() {
  const { run, busy } = useAdminPost();
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const payload: Record<string, unknown> = { action: "quality_create" };
    fd.forEach((v, k) => (payload[k] = String(v)));
    if (await run(payload)) form.reset();
  }
  return (
    <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-2">
      <label className="label">اسم المختبر / جهة الاعتماد<input name="labName" required className="input mt-1" /></label>
      <label className="label">نوع التحليل<input name="analysisType" required className="input mt-1" /></label>
      <label className="label">تاريخ الإجراء<input name="analysisDate" type="date" required dir="ltr" className="input mt-1" /></label>
      <label className="label">رقم الوثيقة<input name="documentNumber" required dir="ltr" className="input mt-1" /></label>
      <label className="label sm:col-span-2">مرجع ملف الإثبات (اسم الملف أو رابط خاص)<input name="proofRef" className="input mt-1" /></label>
      <label className="label">حالة إذن استخدام الشعار
        <select name="logoPermission" defaultValue="none" className="input mt-1">
          <option value="none">لا يوجد إذن</option>
          <option value="pending">قيد الطلب</option>
          <option value="granted">مُنح الإذن (مثبت)</option>
        </select>
      </label>
      <label className="label">ملاحظات داخلية<input name="internalNotes" className="input mt-1" /></label>
      <div className="sm:col-span-2"><button disabled={busy} className="btn btn-gold !min-h-11">إضافة السجل (غير منشور)</button></div>
    </form>
  );
}
