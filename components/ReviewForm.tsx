"use client";

import { useState, type FormEvent } from "react";
import { postJson } from "@/lib/client-api";
import { useI18n } from "./I18nProvider";

export function ReviewForm({ defaultName }: { defaultName: string }) {
  const { t } = useI18n();
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const err = (c?: string) => (c ? ((t.errors as Record<string, string>)[c] ?? t.errors.server_error) : t.errors.server_error);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const v = (k: string) => String(fd.get(k) ?? "").trim();
    setError("");
    if (v("name").length < 2) return setError(err("invalid_name"));
    if (v("comment").length < 5) return setError(err("invalid_message"));
    if (fd.get("consent") !== "on") return setError(err("consent_required"));
    setStatus("sending");
    const res = await postJson("/api/reviews", {
      name: v("name"),
      country: v("country"),
      dialect: v("dialect"),
      rating: Number(v("rating")),
      comment: v("comment"),
      consent: true,
    });
    if (res.ok) setStatus("done");
    else {
      setStatus("idle");
      setError(err(res.error));
    }
  }

  if (status === "done") return <p role="status" className="text-success">{t.account.reviewSent}</p>;

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
      <div>
        <label className="label" htmlFor="r-name">{t.account.reviewName}</label>
        <input id="r-name" name="name" defaultValue={defaultName} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="r-rating">{t.account.reviewRating}</label>
        <select id="r-rating" name="rating" defaultValue="5" className="input">
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>{"★".repeat(n)} ({n}/5)</option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="r-country">{t.account.reviewCountry}</label>
        <input id="r-country" name="country" className="input" />
      </div>
      <div>
        <label className="label" htmlFor="r-dialect">{t.account.reviewDialect}</label>
        <input id="r-dialect" name="dialect" className="input" />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="r-comment">{t.account.reviewComment}</label>
        <textarea id="r-comment" name="comment" rows={4} maxLength={1500} className="input" />
      </div>
      <label className="flex items-start gap-3 text-sm sm:col-span-2">
        <input type="checkbox" name="consent" className="mt-1 h-5 w-5 accent-[#d4af5a]" />
        <span>{t.account.reviewConsent}</span>
      </label>
      <div className="sm:col-span-2">
        <button type="submit" className="btn btn-gold" disabled={status === "sending"}>
          {status === "sending" ? t.common.sending : t.account.reviewSubmit}
        </button>
        <p role="alert" className="field-error">{error}</p>
      </div>
    </form>
  );
}
