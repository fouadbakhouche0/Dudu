import Link from "next/link";
import { siteConfig } from "@/config/site";
import { publicAsset } from "@/lib/assets";
import { getDict, getLocale } from "@/lib/i18n-server";
import { PackReveal } from "../PackReveal";

export async function Hero() {
  const t = getDict(await getLocale());
  const realBg = publicAsset(siteConfig.assets.heroBackground);
  const bg = realBg ?? `/${siteConfig.assets.heroFallback}`;
  const pack = publicAsset(siteConfig.assets.packReference);

  return (
    <section className="relative isolate overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={bg} alt="" aria-hidden width={1536} height={1024} fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full object-cover" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/80 via-ink/60 to-ink" aria-hidden />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_60%_at_70%_40%,rgba(212,175,90,0.15),transparent)]" aria-hidden />

      <div className="container-x grid min-h-[calc(100svh-4.5rem)] items-center gap-12 py-16 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="max-w-2xl">
          <p className="eyebrow fade-up">{t.hero.eyebrow}</p>
          <h1 className="fade-up-2 mt-5 text-4xl font-bold leading-tight text-ivory sm:text-5xl md:text-6xl lg:text-7xl">
            <span className="gold-text">{t.hero.title}</span>
          </h1>
          <p className="fade-up-3 lead mt-6 max-w-xl">{t.hero.subtitle}</p>
          <div className="fade-up-3 mt-9 flex flex-wrap gap-4">
            <Link href="/order" className="btn btn-gold">{t.hero.primary}</Link>
            <Link href="/#products" className="btn btn-ghost">{t.hero.secondary}</Link>
          </div>
          <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-ink/50 px-4 py-1.5 text-sm text-gold-soft">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-gold" />
            {t.hero.minOrder}
          </p>
        </div>

        <PackReveal src={pack} alt="DuduLuxe Premium Hand Wash — Sophie & Noir" slotText={t.hero.packSlot} />
      </div>

      {!realBg && (
        <p className="container-x pb-4 text-xs text-mute/80">{t.hero.imageNote}</p>
      )}
    </section>
  );
}
