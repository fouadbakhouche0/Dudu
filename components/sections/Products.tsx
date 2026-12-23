import Link from "next/link";
import { catalog } from "@/config/catalog";
import { pricingConfig } from "@/config/pricing";
import { siteConfig } from "@/config/site";
import { publicAsset } from "@/lib/assets";
import { getDict, getLocale } from "@/lib/i18n-server";

export async function Products() {
  const t = getDict(await getLocale());
  return (
    <section id="products" className="section">
      <div className="container-x">
        <div className="max-w-2xl">
          <p className="eyebrow">DuduLuxe</p>
          <h2 className="h2 mt-3">{t.products.title}</h2>
          <p className="lead mt-4">{t.products.subtitle}</p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {catalog.map((p) => {
            const img = publicAsset(siteConfig.assets.products[p.id] ?? "");
            const type = p.type === "handwash" ? t.products.handwashType : t.products.laundryType;
            const desc = p.type === "handwash" ? t.products.handwashDesc : t.products.laundryDesc;
            return (
              <article key={p.id} className="card flex flex-col overflow-hidden">
                <div className="relative flex aspect-[4/3] items-center justify-center bg-[radial-gradient(circle_at_50%_40%,rgba(212,175,90,0.22),transparent_65%)]">
                  {img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={img} alt={p.name} loading="lazy" width={800} height={800} className="h-full w-auto max-w-full object-contain p-6" />
                  ) : (
                    <p className="m-6 rounded-2xl border border-dashed border-gold/40 px-6 py-10 text-center text-sm text-mute">
                      {t.products.imageSlot}
                    </p>
                  )}
                  <span className="absolute start-4 top-4 rounded-full border border-gold/40 bg-ink/70 px-3 py-1 text-xs text-gold-soft">
                    {t.products.minBadge}
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-4 p-7">
                  <div>
                    <p className="text-sm text-gold">{type}</p>
                    <h3 className="mt-1 text-2xl font-bold" dir="ltr">
                      <span className="block text-start">{p.name}</span>
                    </h3>
                  </div>
                  <p className="text-mute">{desc}</p>
                  <div>
                    <p className="text-xs text-mute/80">{t.products.printed}</p>
                    <ul className="mt-1 flex flex-wrap gap-2" dir="ltr">
                      {p.labelLines.map((l) => (
                        <li key={l} className="rounded-md border border-line px-2 py-0.5 text-xs text-gold-soft">{l}</li>
                      ))}
                    </ul>
                  </div>
                  <p className="text-sm text-mute">
                    {t.products.priceNote}{" "}
                    <span className="text-gold-soft">({pricingConfig.minOrderQty}+ {t.common.box})</span>
                  </p>
                  <div className="mt-auto flex flex-wrap gap-3 pt-2">
                    <Link href={`/order?product=${p.id}`} className="btn btn-gold">{t.products.orderCta}</Link>
                    <Link href="/#contact" className="btn btn-ghost">{t.products.quoteCta}</Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
