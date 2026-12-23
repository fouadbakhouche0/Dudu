import Link from "next/link";
import { getDict, getLocale } from "@/lib/i18n-server";

export async function DeliverySection() {
  const t = getDict(await getLocale());
  return (
    <section id="delivery" className="section border-y border-gold/10 bg-coal">
      <div className="container-x grid gap-10 lg:grid-cols-2">
        <div>
          <h2 className="h2">{t.delivery.title}</h2>
          <p className="lead mt-5">{t.delivery.body}</p>
          <Link href="/#contact" className="btn btn-gold mt-8">{t.delivery.cta}</Link>
        </div>
        <ul className="space-y-4 self-center">
          {t.delivery.points.map((p) => (
            <li key={p} className="flex gap-4 rounded-2xl border border-line bg-panel/60 p-5">
              <span aria-hidden className="mt-1 h-3 w-3 shrink-0 rotate-45 bg-gold" />
              <span>{p}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
