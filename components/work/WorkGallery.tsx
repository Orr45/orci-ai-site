'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { X, Play, Eye, ChevronLeft, ChevronRight, CalendarHeart, Flame } from 'lucide-react';
import s from '@/app/products/products.module.css';
import { WORKS, brandOf, type Lang, type Work } from '@/data/works';

const UI = {
  he: { watch: 'צפייה', close: 'סגירה', prev: 'העבודה הקודמת', next: 'העבודה הבאה' },
  en: { watch: 'Watch', close: 'Close', prev: 'Previous project', next: 'Next project' },
} as const;

const titleOf = (w: Work, lang: Lang) => w[lang].title ?? w.brand;

/* Round logo for a tile / the lightbox; works without a client logo get an icon */
function WorkLogo({ work, className }: { work: Work; className: string }) {
  const b = brandOf(work.brand);
  const Icon = work.icon === 'viral' ? Flame : CalendarHeart;
  return (
    <span className={className} style={{ background: b?.bg ?? 'var(--cyan)' }}>
      {b ? <Image src={b.logo} alt="" width={96} height={96} /> : <Icon className="w-1/2 h-1/2" color="#111112" />}
    </span>
  );
}

/* ─── Full-screen player: tap a tile, watch with sound, step through with the arrows ─── */
function Lightbox({
  index,
  lang,
  cta,
  onClose,
  onStep,
}: {
  index: number;
  lang: Lang;
  cta: React.ReactNode;
  onClose: () => void;
  onStep: (dir: 1 | -1) => void;
}) {
  const work = WORKS[index];
  const t = work[lang];
  const ui = UI[lang];
  const rtl = lang === 'he';
  const closeRef = useRef<HTMLButtonElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
      // In RTL the left arrow means "next"
      if (e.key === 'ArrowLeft') onStep(rtl ? 1 : -1);
      if (e.key === 'ArrowRight') onStep(rtl ? -1 : 1);
    }
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose, onStep, rtl]);

  useEffect(() => {
    videoRef.current?.play().catch(() => {});
  }, [index]);

  const Back = rtl ? ChevronRight : ChevronLeft;
  const Forward = rtl ? ChevronLeft : ChevronRight;

  return (
    <div role="dialog" aria-modal="true" aria-label={`${titleOf(work, lang)} — ${t.format}`} className={s.lightbox} onClick={onClose}>
      <div className={s.lbInner} onClick={(e) => e.stopPropagation()}>
        <div className={s.lbTop}>
          <WorkLogo work={work} className={s.tileLogo} />
          <div className={s.lbTitle}>
            <b>{titleOf(work, lang)}</b>
            <span>
              {t.industry} · {t.format}
            </span>
          </div>
          <button ref={closeRef} onClick={onClose} aria-label={ui.close} className={s.lbClose}>
            <X className="w-5 h-5" />
          </button>
        </div>
        <video key={work.video} ref={videoRef} src={work.video} poster={work.poster} controls playsInline className={s.lbVideo} />
        <p className={s.lbHook}>{t.hook}</p>
        <div className={s.lbBar}>
          <button onClick={() => onStep(-1)} aria-label={ui.prev} className={s.lbNavBtn}>
            <Back className="w-5 h-5" />
          </button>
          {cta}
          <button onClick={() => onStep(1)} aria-label={ui.next} className={s.lbNavBtn}>
            <Forward className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── The work grid + its player. `cta` sits between the arrows in the player. ─── */
export function WorkGallery({ lang, cta }: { lang: Lang; cta: React.ReactNode }) {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const step = useCallback(
    (dir: 1 | -1) => setOpen((i) => (i === null ? i : (i + dir + WORKS.length) % WORKS.length)),
    []
  );

  return (
    <>
      <ul className={s.workGrid}>
        {WORKS.map((w, i) => (
          <li key={w.id}>
            <button className={s.tile} onClick={() => setOpen(i)} aria-label={`${UI[lang].watch}: ${titleOf(w, lang)} — ${w[lang].format}`}>
              <Image src={w.poster} alt="" fill sizes="(min-width: 768px) 33vw, 50vw" />
              <span className={s.tileShade} />
              <span className={s.tilePlay}>
                <Play className="w-1/2 h-1/2 ml-0.5" fill="currentColor" />
              </span>
              {w.views && (
                <span className={`${s.sticker} ${s.stLime} ${s.views}`}>
                  <Eye className="w-4 h-4" />
                  {w.views}
                </span>
              )}
              <span className={s.tileInfo}>
                <WorkLogo work={w} className={s.tileLogo} />
                <span className={s.tileText}>
                  <span className={s.tileName}>{titleOf(w, lang)}</span>
                  <span className={s.tileInd}>{w[lang].format}</span>
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {open !== null && <Lightbox index={open} lang={lang} cta={cta} onClose={close} onStep={step} />}
    </>
  );
}
