import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { reviews } from "@/db/schema";
import { demoReviews, siteConfig } from "@/config/site";
import { getDict, getLocale } from "@/lib/i18n-server";

type Item = { id: number; authorName: string; country: string | null; dialect: string | null; rating: number; comment: string; demo?: boolean };

async function load(): Promise<Item[]> {
  let real: Item[] = [];
  try {
    real = await db
      .select({
        id: reviews.id,
        authorName: reviews.authorName,
        country: reviews.country,
        dialect: reviews.dialect,
        rating: reviews.rating,
        comment: reviews.comment,
      })
      .from(reviews)
      .where(eq(reviews.status, "approved"))
      .orderBy(desc(reviews.createdAt))
      .limit(9);
  } catch {
    real = [];
  }
  // Demo data: development only, always labelled, never in production.
  if (siteConfig.features.demoReviews && process.env.NODE_ENV !== "production") {
    return [...real, ...demoReviews.map((d) => ({ ...d, country: null, dialect: null, demo: true }))];
  }
  return real;
}

export async function ReviewsSection() {
  const t = getDict(await getLocale());
  const items = await load();
  return (
    <section id="reviews" className="section">
      <div className="container-x">
        <h2 className="h2">{t.reviews.title}</h2>
        {items.length === 0 ? (
          <p className="mt-8 rounded-3xl border border-dashed border-gold/30 p-8 text-mute">{t.reviews.empty}</p>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {items.map((r) => (
              <figure key={`${r.demo ? "d" : "r"}${r.id}`} className="card p-7">
                {r.demo && (
                  <span className="mb-3 inline-block rounded-full bg-gold/20 px-3 py-0.5 text-xs text-gold-soft">{t.reviews.demo}</span>
                )}
                <p className="text-gold" role="img" aria-label={`${r.rating}/5`}>
                  {"★".repeat(r.rating)}
                  <span className="text-line">{"★".repeat(5 - r.rating)}</span>
                </p>
                <blockquote className="mt-3 text-lg">{r.comment}</blockquote>
                <figcaption className="mt-4 text-sm text-mute">
                  {r.authorName}
                  {r.country ? ` — ${r.country}` : ""}
                  {r.dialect ? ` · ${r.dialect}` : ""}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
