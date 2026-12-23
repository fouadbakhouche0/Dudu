"use client";

import { useEffect, useRef } from "react";

/**
 * Pack visual with a very light parallax on scroll (translate/rotate/scale a few px).
 * Disabled when the visitor prefers reduced motion. Shows a clear slot if no image yet.
 */
export function PackReveal({ src, alt, slotText }: { src: string | null; alt: string; slotText: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, 700);
        el.style.transform = `translate3d(0, ${(-y * 0.05).toFixed(1)}px, 0) rotate(${(y * 0.004).toFixed(2)}deg) scale(${(1 + y * 0.00007).toFixed(4)})`;
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
    };
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="absolute inset-6 rounded-full bg-gold/20 blur-3xl" aria-hidden />
      <div ref={ref} className="relative will-change-transform">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={alt} width={800} height={800} className="mx-auto h-auto max-h-[28rem] w-auto object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,0.6)]" />
        ) : (
          <div className="flex aspect-[4/5] items-center justify-center rounded-3xl border border-dashed border-gold/40 bg-ink/50 p-8 text-center text-sm text-mute">
            {slotText}
          </div>
        )}
      </div>
    </div>
  );
}
