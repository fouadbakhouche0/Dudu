"use client";

import { useRef, useState } from "react";
import { useI18n } from "./I18nProvider";

type Caption = { lang: string; label: string; src: string };

/**
 * Lightweight native player: nothing is downloaded until the visitor presses play
 * (preload="none"), no autoplay, no sound by default, WebVTT captions supported.
 */
export function StoryVideo({ src, poster, captions }: { src: string; poster: string; captions: Caption[] }) {
  const { t, locale } = useI18n();
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);

  if (!src) {
    return (
      <div className="flex aspect-video items-center justify-center rounded-3xl border border-dashed border-gold/40 bg-panel/60 p-8 text-center text-mute">
        {t.video.unavailable}
      </div>
    );
  }

  return (
    <div className="relative aspect-video overflow-hidden rounded-3xl border border-gold/25 bg-black">
      <video
        ref={ref}
        className="h-full w-full object-cover"
        controls={started}
        preload="none"
        playsInline
        poster={poster || undefined}
        aria-label={t.video.alt}
      >
        {started && <source src={src} />}
        {captions.map((c) => (
          <track key={c.lang} kind="captions" src={c.src} srcLang={c.lang} label={`${t.video.captions}: ${c.label}`} default={c.lang === locale} />
        ))}
      </video>
      {!started && (
        <button
          type="button"
          onClick={() => {
            setStarted(true);
            setTimeout(() => ref.current?.load(), 0);
            setTimeout(() => void ref.current?.play().catch(() => undefined), 50);
          }}
          className="absolute inset-0 flex items-center justify-center bg-ink/40 transition hover:bg-ink/25"
          aria-label={t.video.play}
        >
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-gold text-ink shadow-xl">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden className="ms-1">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}
