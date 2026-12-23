import { getDict, getLocale } from "@/lib/i18n-server";

export async function Faq() {
  const t = getDict(await getLocale());
  return (
    <section id="faq" className="section">
      <div className="container-x max-w-3xl">
        <h2 className="h2">{t.faq.title}</h2>
        <div className="mt-10 divide-y divide-line rounded-3xl border border-line bg-panel/50">
          {t.faq.items.map((it) => (
            <details key={it.q} className="group p-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold">
                {it.q}
                <span aria-hidden className="text-2xl text-gold transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-mute">{it.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
