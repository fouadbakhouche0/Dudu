/**
 * ============================================================
 *  SITE SETTINGS — brand, contact, links, assets, feature flags
 * ============================================================
 *  Empty strings mean "not provided yet": the related UI element is hidden.
 *  Nothing here is fabricated — fill these in as the owner sends the info.
 */

export const siteConfig = {
  name: "DuduLuxe",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",

  contact: {
    /** international format, digits only (used in wa.me links) */
    whatsappDigits: "213774382095",
    phoneDisplay: "+213 774 382 095",
    email: "", // hidden until provided
  },

  /** Brand's own social accounts — hidden until the owner sends the links. */
  socials: {
    instagram: "",
    facebook: "",
    tiktok: "",
  },

  /** Marketing / advertising partner shown in the Collaboration section. */
  collaboration: {
    name: "lbakhcha Production",
    socials: {
      instagram: "https://www.instagram.com/l.bakhcha?knvt=b3FsYXltanE4bHVp",
      facebook: "https://www.facebook.com/share/1G4Ff1J2GB/",
      tiktok: "", // hidden until the link is sent
    },
  },

  /**
   * Image slots. Drop the files into /public/brand with these exact names.
   * Missing files are detected automatically and a neutral fallback is shown.
   */
  assets: {
    logo: "brand/dudu-luxe-logo.png", // transparent gold wordmark
    heroBackground: "brand/hero.jpg", // owner's hero image (image #3)
    heroFallback: "images/ambience-generated.jpg", // AI-generated ambience, NOT the product
    packReference: "brand/pack-reference.png", // image #2 — used for the scroll-reveal
    products: {
      "sophie-noir": "brand/product-sophie-noir.png",
      "vanilla-laundry": "brand/product-vanilla-laundry.png",
    } as Record<string, string>,
    collabLogo: "brand/lbakhcha-production-logo.png", // image #5
  },

  /**
   * Brand story: ONLY text supplied by the owner. Leave empty until provided.
   * Do not add history, founding year, origin of formula, ingredients, etc.
   */
  story: {
    paragraphs: [] as string[],
  },

  /**
   * Video (lazy, no autoplay). Host the file on your own storage/CDN
   * (or /public/video) and paste the URL. Add WebVTT captions per language.
   */
  video: {
    src: "", // e.g. "/video/dudu-luxe.mp4"
    poster: "", // e.g. "/video/poster.jpg"
    captions: [
      // { lang: "ar", label: "العربية", src: "/video/captions-ar.vtt" },
    ] as { lang: string; label: string; src: string }[],
  },

  features: {
    /** Public "Quality & Verification" section — hidden by default. Needs verified public records too. */
    qualitySection: false,
    /** Demo reviews, labelled "demo". Ignored in production builds. */
    demoReviews: false,
    /** Facebook login button appears only when FACEBOOK_APP_ID/SECRET are set on the server. */
  },
} as const;

export const demoReviews = [
  { id: -1, authorName: "اسم تجريبي", country: "", rating: 5, comment: "نص تجريبي لعرض التصميم فقط." },
];

export function whatsappLink(text?: string) {
  const base = `https://wa.me/${siteConfig.contact.whatsappDigits}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
