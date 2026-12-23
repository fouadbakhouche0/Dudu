import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Header } from "@/components/Header";
import { I18nProvider } from "@/components/I18nProvider";
import { Footer } from "@/components/Footer";
import { siteConfig } from "@/config/site";
import { fontClassNames } from "@/config/fonts";
import { getCurrentUser } from "@/lib/auth";
import { publicAsset } from "@/lib/assets";
import { getDict, getLocale } from "@/lib/i18n-server";
import { dirOf } from "@/lib/locales";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const t = getDict(await getLocale());
  const image = publicAsset(siteConfig.assets.heroBackground) ?? `/${siteConfig.assets.heroFallback}`;
  return {
    metadataBase: new URL(siteConfig.url),
    title: t.meta.title,
    description: t.meta.description,
    openGraph: {
      title: t.meta.title,
      description: t.meta.description,
      siteName: siteConfig.name,
      type: "website",
      images: [{ url: image }],
    },
    twitter: { card: "summary_large_image", title: t.meta.title, description: t.meta.description, images: [image] },
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale();
  const dict = getDict(locale);
  const user = await getCurrentUser();
  const logo = publicAsset(siteConfig.assets.logo);

  return (
    <html lang={locale} dir={dirOf(locale)} className={fontClassNames}>
      <body>
        <I18nProvider locale={locale} dict={dict}>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-gold focus:px-5 focus:py-2 focus:text-ink"
          >
            {dict.common.skip}
          </a>
          <Header user={user ? { name: user.name, role: user.role } : null} logoSrc={logo} />
          <main id="main">{children}</main>
          <Footer logoSrc={logo} />
        </I18nProvider>
      </body>
    </html>
  );
}
