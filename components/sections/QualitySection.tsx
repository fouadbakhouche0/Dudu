import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { qualityRecords } from "@/db/schema";
import { siteConfig } from "@/config/site";
import { getDict, getLocale } from "@/lib/i18n-server";

/** Hidden unless (1) the feature flag is on AND (2) a record was verified & published in /admin. */
export async function QualitySection() {
  if (!siteConfig.features.qualitySection) return null;
  const t = getDict(await getLocale());
  let rows: { id: number; labName: string; analysisType: string; analysisDate: string }[] = [];
  try {
    rows = await db
      .select({
        id: qualityRecords.id,
        labName: qualityRecords.labName,
        analysisType: qualityRecords.analysisType,
        analysisDate: qualityRecords.analysisDate,
      })
      .from(qualityRecords)
      .where(eq(qualityRecords.isPublic, true))
      .orderBy(desc(qualityRecords.analysisDate));
  } catch {
    return null;
  }
  if (!rows.length) return null;
  return (
    <section id="quality" className="section border-y border-gold/10 bg-coal">
      <div className="container-x">
        <h2 className="h2">{t.quality.title}</h2>
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {rows.map((r) => (
            <li key={r.id} className="card p-6">
              <p className="text-sm text-mute">{t.quality.lab}</p>
              <p className="font-bold">{r.labName}</p>
              <p className="mt-3 text-sm text-mute">{t.quality.analysis}</p>
              <p>{r.analysisType}</p>
              <p className="mt-3 text-sm text-mute">{t.quality.date}</p>
              <p dir="ltr" className="text-start">{r.analysisDate}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
