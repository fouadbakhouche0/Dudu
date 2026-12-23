"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { postJson } from "@/lib/client-api";
import { useI18n } from "./I18nProvider";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";

export function Header({ user, logoSrc }: { user: { name: string; role: string } | null; logoSrc: string | null }) {
  const { t } = useI18n();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/#products", label: t.nav.products },
    { href: "/#why", label: t.nav.why },
    { href: "/#story", label: t.nav.story },
    { href: "/#delivery", label: t.nav.delivery },
    { href: "/#reviews", label: t.nav.reviews },
    { href: "/#faq", label: t.nav.faq },
    { href: "/#contact", label: t.nav.contact },
  ];

  async function logout() {
    await postJson("/api/auth/logout", {});
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  const authLinks = user ? (
    <>
      {user.role === "admin" && (
        <Link href="/admin" onClick={() => setOpen(false)} className="text-sm text-gold-soft hover:text-gold">
          {t.nav.admin}
        </Link>
      )}
      <Link href="/account" onClick={() => setOpen(false)} className="text-sm text-gold-soft hover:text-gold">
        {t.nav.account}
      </Link>
      <button type="button" onClick={logout} className="text-start text-sm text-mute hover:text-ivory">
        {t.nav.logout}
      </button>
    </>
  ) : (
    <>
      <Link href="/login" onClick={() => setOpen(false)} className="text-sm text-gold-soft hover:text-gold">
        {t.nav.login}
      </Link>
      <Link href="/register" onClick={() => setOpen(false)} className="text-sm text-mute hover:text-ivory">
        {t.nav.register}
      </Link>
    </>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-gold/15 bg-ink/85 backdrop-blur-md">
      <div className="container-x flex h-[4.5rem] items-center justify-between gap-4">
        <Link href="/" aria-label="DuduLuxe" className="shrink-0">
          <Logo src={logoSrc} className="h-11" />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-6 xl:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm text-ivory/85 transition hover:text-gold">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-4 xl:flex">{authLinks}</div>
          <LanguageSwitcher />
          <Link href="/order" className="btn btn-gold hidden !min-h-11 !px-5 !py-2 text-sm sm:inline-flex">
            {t.common.orderNow}
          </Link>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 text-gold-soft xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.common.close : t.common.menu}
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="border-t border-gold/15 bg-coal xl:hidden">
          <nav aria-label="Mobile" className="container-x flex flex-col gap-1 py-4">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-3 text-lg text-ivory hover:bg-gold/10"
              >
                {l.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-wrap items-center gap-5 border-t border-line px-3 pt-4">{authLinks}</div>
            <Link href="/order" onClick={() => setOpen(false)} className="btn btn-gold mt-4">
              {t.common.orderNow}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
