"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { postJson } from "@/lib/client-api";
import { useI18n } from "./I18nProvider";

type Mode = "login" | "register" | "forgot" | "reset";

export function AuthForm({
  mode,
  token,
  facebook = false,
  oauthError = false,
}: {
  mode: Mode;
  token?: string;
  facebook?: boolean;
  oauthError?: boolean;
}) {
  const { t } = useI18n();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(oauthError ? t.errors.server_error : "");
  const [done, setDone] = useState<null | { devLink?: string }>(null);

  const title = {
    login: t.auth.loginTitle,
    register: t.auth.registerTitle,
    forgot: t.auth.forgotTitle,
    reset: t.auth.resetTitle,
  }[mode];
  const submitLabel = { login: t.auth.login, register: t.auth.register, forgot: t.common.send, reset: t.auth.reset }[mode];
  const err = (c?: string) => (c ? ((t.errors as Record<string, string>)[c] ?? t.errors.server_error) : t.errors.server_error);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const v = (k: string) => String(fd.get(k) ?? "").trim();
    const password = String(fd.get("password") ?? "");
    setError("");

    if (mode === "register" && v("name").length < 2) return setError(err("invalid_name"));
    if (mode !== "reset" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v("email"))) return setError(err("invalid_email"));
    if ((mode === "register" || mode === "reset") && password.length < 8) return setError(err("weak_password"));
    if (mode === "login" && !password) return setError(err("bad_credentials"));

    setBusy(true);
    const payload =
      mode === "register"
        ? { name: v("name"), email: v("email"), password }
        : mode === "login"
          ? { email: v("email"), password }
          : mode === "forgot"
            ? { email: v("email") }
            : { token, password };
    const res = await postJson(`/api/auth/${mode}`, payload);
    setBusy(false);

    if (!res.ok) return setError(err(res.error));
    if (mode === "login" || mode === "register") {
      router.push(typeof res.redirect === "string" ? res.redirect : "/account");
      router.refresh();
    } else {
      setDone({ devLink: typeof res.devLink === "string" ? res.devLink : undefined });
    }
  }

  return (
    <div className="container-x flex min-h-[70vh] items-center justify-center py-14">
      <div className="card w-full max-w-md p-7 sm:p-10">
        <h1 className="text-3xl font-bold"><span className="gold-text">{title}</span></h1>
        {mode === "forgot" && !done && <p className="mt-3 text-mute">{t.auth.forgotDesc}</p>}

        {done ? (
          <div className="mt-6 space-y-4" role="status">
            <p className="text-success">{mode === "reset" ? t.auth.resetDone : t.auth.forgotSent}</p>
            {done.devLink && (
              <div className="break-all rounded-xl border border-dashed border-gold/50 p-4 text-sm">
                <p className="mb-2 text-gold-soft">{t.auth.devLink}</p>
                <a href={done.devLink} className="underline" dir="ltr">{done.devLink}</a>
              </div>
            )}
            {mode === "reset" && <Link href="/login" className="btn btn-gold">{t.auth.login}</Link>}
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
            {mode === "register" && (
              <div>
                <label className="label" htmlFor="a-name">{t.auth.name}</label>
                <input id="a-name" name="name" autoComplete="name" className="input" />
              </div>
            )}
            {mode !== "reset" && (
              <div>
                <label className="label" htmlFor="a-email">{t.auth.email}</label>
                <input id="a-email" name="email" type="email" dir="ltr" autoComplete="email" className="input" />
              </div>
            )}
            {(mode === "login" || mode === "register" || mode === "reset") && (
              <div>
                <label className="label" htmlFor="a-pass">{mode === "reset" ? t.auth.newPassword : t.auth.password}</label>
                <input
                  id="a-pass"
                  name="password"
                  type="password"
                  dir="ltr"
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  className="input"
                />
                {mode !== "login" && <p className="mt-1 text-xs text-mute">{t.auth.passwordHint}</p>}
              </div>
            )}

            <button type="submit" className="btn btn-gold w-full" disabled={busy}>
              {busy ? t.common.loading : submitLabel}
            </button>
            <p role="alert" className="field-error min-h-5">{error}</p>

            {mode === "login" && (
              <Link href="/forgot-password" className="block text-sm text-gold-soft hover:underline">{t.auth.forgotLink}</Link>
            )}
          </form>
        )}

        {(mode === "login" || mode === "register") && !done && (
          <div className="mt-6 space-y-4 border-t border-line pt-6">
            {facebook && (
              <a href="/api/auth/facebook" className="btn btn-ghost w-full">{t.auth.facebook}</a>
            )}
            <p className="text-sm text-mute">
              {mode === "login" ? t.auth.noAccount : t.auth.haveAccount}{" "}
              <Link href={mode === "login" ? "/register" : "/login"} className="text-gold-soft underline">
                {mode === "login" ? t.auth.register : t.auth.login}
              </Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
