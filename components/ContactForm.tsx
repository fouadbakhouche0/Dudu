"use client";

import { useState, type FormEvent } from "react";
import { postJson } from "@/lib/client-api";
import { normalizePhone } from "@/lib/validation";
import { useI18n } from "./I18nProvider";

type Status = "idle" | "sending" | "success" | "error";

export function ContactForm() {
  const { t, locale } = useI18n();
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");

  const err = (code: string) => (t.errors as Record<string, string>)[code] ?? t.errors.server_error;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const v = (k: string) => String(fd.get(k) ?? "").trim();
    const next: Record<string, string> = {};
    if (v("name").length < 2) next.name = "invalid_name";
    if (!normalizePhone(v("phone"))) next.phone = "invalid_phone";
    if (v("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v("email"))) next.email = "invalid_email";
    if (v("message").length < 5) next.message = "invalid_message";
    setErrors(next);
    setFormError("");
    if (Object.keys(next).length) return;

    setStatus("sending");
    const res = await postJson("/api/inquiries", {
      kind: v("kind"),
      name: v("name"),
      phone: v("phone"),
      email: v("email"),
      quantity: v("quantity"),
      message: v("message"),
      locale,
    });
    if (res.ok) {
      setStatus("success");
      form.reset();
    } else {
      setStatus("error");
      setFormError(err(res.error ?? "server_error"));
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="card grid gap-5 p-6 sm:grid-cols-2 sm:p-10">
      <div className="sm:col-span-2">
        <label className="label" htmlFor="c-kind">{t.contact.kind}</label>
        <select id="c-kind" name="kind" defaultValue="quote" className="input">
          <option value="quote">{t.contact.kindQuote}</option>
          <option value="contact">{t.contact.kindContact}</option>
        </select>
      </div>
      <Field id="c-name" name="name" label={t.contact.name} autoComplete="name" error={errors.name && err(errors.name)} />
      <Field id="c-phone" name="phone" label={t.contact.phone} type="tel" autoComplete="tel" dir="ltr" error={errors.phone && err(errors.phone)} />
      <Field id="c-email" name="email" label={`${t.contact.email} (${t.common.optional})`} type="email" autoComplete="email" dir="ltr" error={errors.email && err(errors.email)} />
      <Field id="c-qty" name="quantity" label={`${t.contact.quantity} (${t.common.optional})`} type="number" inputMode="numeric" dir="ltr" />
      <div className="sm:col-span-2">
        <label className="label" htmlFor="c-message">{t.contact.message}</label>
        <textarea id="c-message" name="message" rows={5} maxLength={2000} className="input" aria-invalid={!!errors.message} />
        {errors.message && <p className="field-error">{err(errors.message)}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button type="submit" className="btn btn-gold" disabled={status === "sending"}>
          {status === "sending" ? t.common.sending : t.common.send}
        </button>
        <div role="status" aria-live="polite" className="text-sm">
          {status === "success" && <p className="text-success">{t.contact.success}</p>}
          {status === "error" && <p className="text-danger">{formError}</p>}
        </div>
      </div>
    </form>
  );
}

function Field({
  id, name, label, error, ...rest
}: { id: string; name: string; label: string; error?: string | false } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <input id={id} name={name} className="input" aria-invalid={!!error} {...rest} />
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
