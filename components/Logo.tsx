/**
 * Brand logo. If the owner's transparent logo file exists (see siteConfig.assets.logo)
 * it is used as-is; otherwise a plain text wordmark is shown (not a reproduction of the logo).
 */
export function Logo({ src, className = "h-12" }: { src: string | null; className?: string }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="DuduLuxe" className={`${className} w-auto object-contain`} />;
  }
  return (
    <span className="gold-text font-[family-name:var(--font-script)] text-3xl leading-none sm:text-4xl" dir="ltr">
      DuduLuxe
    </span>
  );
}
