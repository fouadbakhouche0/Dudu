import { siteConfig, whatsappLink } from "@/config/site";
import { getDict, getLocale } from "@/lib/i18n-server";
import { ContactForm } from "../ContactForm";
import { WhatsAppIcon } from "../SocialIcons";

export async function Contact() {
  const t = getDict(await getLocale());
  return (
    <section id="contact" className="section">
      <div className="container-x grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <h2 className="h2">{t.contact.title}</h2>
          <p className="lead mt-5">{t.contact.desc}</p>
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-8">
            <WhatsAppIcon /> {t.common.whatsapp}
          </a>
          <p className="mt-4 text-mute" dir="ltr">
            <a href={`tel:+${siteConfig.contact.whatsappDigits}`} className="hover:text-gold">{siteConfig.contact.phoneDisplay}</a>
          </p>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
