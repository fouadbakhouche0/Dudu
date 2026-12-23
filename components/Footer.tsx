import Link from "next/link";
import { siteConfig, whatsappLink } from "@/config/site";
import { getDict, getLocale } from "@/lib/i18n-server";
import { Logo } from "./Logo";
import { FacebookIcon, InstagramIcon, SocialLink, TikTokIcon, WhatsAppIcon } from "./SocialIcons";

export async function Footer({ logoSrc }: { logoSrc: string | null }) {
  const t = getDict(await getLocale());
  const { socials, contact } = siteConfig;
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-gold/20 bg-coal">
      <div className="container-x grid gap-10 py-14 md:grid-cols-3">
        <div className="space-y-4">
          <Logo src={logoSrc} className="h-14" />
          <p className="text-mute">{t.footer.location}</p>
          <div className="flex flex-wrap gap-3">
            <SocialLink href={whatsappLink()} label="WhatsApp">
              <WhatsAppIcon />
            </SocialLink>
            {socials.instagram && (
              <SocialLink href={socials.instagram} label="Instagram">
                <InstagramIcon />
              </SocialLink>
            )}
            {socials.facebook && (
              <SocialLink href={socials.facebook} label="Facebook">
                <FacebookIcon />
              </SocialLink>
            )}
            {socials.tiktok && (
              <SocialLink href={socials.tiktok} label="TikTok">
                <TikTokIcon />
              </SocialLink>
            )}
          </div>
        </div>

        <nav aria-label={t.footer.links}>
          <h2 className="mb-4 text-lg font-bold text-gold-soft">{t.footer.links}</h2>
          <ul className="space-y-2 text-mute">
            <li><Link className="hover:text-gold" href="/#products">{t.nav.products}</Link></li>
            <li><Link className="hover:text-gold" href="/order">{t.common.orderNow}</Link></li>
            <li><Link className="hover:text-gold" href="/#delivery">{t.nav.delivery}</Link></li>
            <li><Link className="hover:text-gold" href="/#faq">{t.nav.faq}</Link></li>
            <li><Link className="hover:text-gold" href="/#collaboration">{t.collab.title}</Link></li>
          </ul>
        </nav>

        <div>
          <h2 className="mb-4 text-lg font-bold text-gold-soft">{t.footer.contact}</h2>
          <ul className="space-y-2 text-mute">
            <li>
              <a className="hover:text-gold" href={`tel:+${contact.whatsappDigits}`} dir="ltr">
                {contact.phoneDisplay}
              </a>
            </li>
            <li>
              <a className="hover:text-gold" href={whatsappLink()} target="_blank" rel="noopener noreferrer">
                {t.common.whatsapp}
              </a>
            </li>
            {contact.email && (
              <li>
                <a className="hover:text-gold" href={`mailto:${contact.email}`}>{contact.email}</a>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-line py-6 text-center text-sm text-mute">
        <p>
          © {year} DuduLuxe. {t.footer.rights}
        </p>
        <p className="mt-1 px-4 text-xs opacity-80">{t.footer.notAffiliated}</p>
      </div>
    </footer>
  );
}
