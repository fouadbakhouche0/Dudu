import { getDict, getLocale } from "@/lib/i18n-server";

export async function Why() {
  const t = getDict(await getLocale());
  return (
    <section id="why" className="section border-y border-gold/10 bg-coal">
      <div className="container-x">
        <h2 className="h2 max-w-2xl">{t.why.title}</h2>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {t.why.items.map((it, i) => (
            <div key={it.t} className="rounded-3xl border border-line bg-panel/60 p-8">
              <span className="gold-text font-[family-name:var(--font-latin-display)] text-5xl font-bold" aria-hidden>
                0{i + 1}
              </span>
              <h3 className="mt-4 text-xl font-bold">{it.t}</h3>
              <p className="mt-2 text-mute">{it.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
