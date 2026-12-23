import { siteConfig } from "@/config/site";
import { publicAsset } from "@/lib/assets";
import { fmt } from "@/lib/locales";
import { getDict, getLocale } from "@/lib/i18n-server";
import { FacebookIcon, InstagramIcon, SocialLink, TikTokIcon } from "../SocialIcons";

export async function Collab() {
  const t = getDict(await getLocale());
  const { collaboration } = siteConfig;
  const logo = publicAsset(siteConfig.assets.collabLogo);
  const label = fmt(t.collab.follow, { name: collaboration.name });

  return (
    <section id="collaboration" className="section border-y border-gold/10 bg-coal">
      <div className="container-x">
        <p className="eyebrow">{t.collab.title}</p>
        <div className="card mt-6 grid items-center gap-8 p-8 md:grid-cols-[auto_1fr_auto] md:p-10">
          <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-2xl bg-ink/60 md:h-32 md:w-32">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt={collaboration.name} loading="lazy" className="h-full w-full object-contain p-2" />
            ) : (
              <span className="gold-text px-2 text-center text-sm font-bold uppercase" dir="ltr">lbakhcha<br />Production</span>
            )}
          </div>
          <div>
            <h2 className="text-3xl font-bold" dir="ltr"><span className="block text-start">{collaboration.name}</span></h2>
            <p className="mt-2 text-mute">{t.collab.desc}</p>
          </div>
          <ul className="flex gap-3" aria-label={label}>
            {collaboration.socials.instagram && (
              <li><SocialLink href={collaboration.socials.instagram} label={`Instagram — ${collaboration.name}`}><InstagramIcon /></SocialLink></li>
            )}
            {collaboration.socials.facebook && (
              <li><SocialLink href={collaboration.socials.facebook} label={`Facebook — ${collaboration.name}`}><FacebookIcon /></SocialLink></li>
            )}
            {collaboration.socials.tiktok && (
              <li><SocialLink href={collaboration.socials.tiktok} label={`TikTok — ${collaboration.name}`}><TikTokIcon /></SocialLink></li>
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}
