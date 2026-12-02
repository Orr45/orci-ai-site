'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Mail, Linkedin } from 'lucide-react';
import s from '../products/products.module.css';
import { BRANDS } from '@/data/works';
import { Stretch, Sticker } from '@/components/work/motion';
import { WorkGallery } from '@/components/work/WorkGallery';

/* English portfolio — the same works and look as /products, for recruiters and international clients.
   No price and no lead form here: the offer is Israeli; this page only shows the work and how to reach Or. */

const EMAIL = 'mailto:orciai45@gmail.com?subject=Hi%20Or%20%E2%80%94%20saw%20your%20portfolio';
const LINKEDIN = 'https://www.linkedin.com/in/or-shemer-a814121a4/';
const WHATSAPP = `https://wa.me/972542599107?text=${encodeURIComponent('Hi Or! I saw your portfolio.')}`;

const VALUES = [
  { big: '72 hours', text: 'from an approved script to a finished ad' },
  { big: '0 shoot days', text: 'no location, no actors, no gear' },
  { big: 'Script first', text: 'every client approves the script before anything is generated' },
];

const TOOLKIT = [
  'Creative strategy & hooks',
  'Scriptwriting',
  'Generative AI video',
  'AI image & character design',
  'AI voice & lip sync',
  'Editing (Premiere Pro)',
  'AI workflows & automation',
  'Claude Code',
];

function WhatsAppIcon() {
  return (
    <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

export default function WorkPage() {
  return (
    <div className={`${s.page} ${s.en}`} dir="ltr" lang="en">
      {/* ═══ HERO ═══ */}
      <section className={s.hero}>
        <div className={s.topo} aria-hidden="true" />
        <h1 className="sr-only">Or Shemer — AI ads that look like a production. No shoot day.</h1>

        <div className={`${s.wrap} ${s.heroMeta}`}>
          <span className={s.label}>OR SHEMER · ORCI AI</span>
          <span className={s.label}>AI CONTENT CREATOR</span>
        </div>

        <div className={s.stage}>
          <Stretch className={`${s.display} ${s.heroWord}`}>PORTFOLIO</Stretch>
          <Image src="/products/or-cutout.webp" alt="Or Shemer" width={1086} height={1284} priority className={s.portrait} />
          <Sticker className={`${s.st} ${s.st1} ${s.sticker} ${s.stLime}`} delay={0.35}>
            935K views on one reel
          </Sticker>
          <Sticker className={`${s.st} ${s.st2} ${s.sticker}`} delay={0.5}>
            Generative AI video
          </Sticker>
          <Sticker className={`${s.st} ${s.st3} ${s.sticker}`} delay={0.65}>
            130K subscribers · 25M views
          </Sticker>
          <Sticker className={`${s.st} ${s.st4}`} delay={0.8}>
            {BRANDS.slice(0, 2).map((b) => (
              <span key={b.name} className={s.logoSticker} style={{ background: b.bg }}>
                <Image src={b.logo} alt={b.name} width={152} height={152} />
              </span>
            ))}
          </Sticker>
        </div>

        <div className={s.heroBottom}>
          <div className={`${s.wrap} ${s.heroBottomInner}`}>
            <p className={`${s.display} ${s.heroTitle}`} aria-hidden="true">
              Ads that look like a <span className={s.serifAccent}>production</span>.
              <br />
              No shoot day.
            </p>
            <div className={s.heroCtas}>
              <a href={EMAIL} className={`${s.pill} ${s.pillCyan}`}>
                <Mail className="w-5 h-5" />
                Get in touch
              </a>
              <a href="#work" className={`${s.pill} ${s.pillGhost}`}>
                See the work
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ CLIENTS ═══ */}
      <section className={s.clients}>
        <div className={s.wrap}>
          <div className={s.clientsHead}>
            <h2 className={`${s.display} ${s.sectionTitle}`}>CLIENTS</h2>
            <span className={`${s.sticker} ${s.stLime}`}>{BRANDS.length} brands</span>
          </div>
          <ul className={s.logoGrid}>
            {BRANDS.map((b) => (
              <li key={b.name} className={s.logoItem}>
                <span className={s.logoBubble} style={{ background: b.bg }}>
                  <Image src={b.logo} alt="" width={216} height={216} />
                </span>
                <span className={s.logoName}>{b.name === 'פינוקים' ? 'Pinookim' : b.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ═══ WORK ═══ */}
      <section id="work" className={`${s.work} scroll-mt-20`} data-track-seen="works-en">
        <div className={s.wrap}>
          <div className={s.workHead}>
            <h2 className="sr-only">Work</h2>
            <Stretch className={`${s.display} ${s.sectionTitle}`}>WORK</Stretch>
            <div className={s.workHeadRow}>
              <p className={s.workLead}>Tap a project to watch. Client ads first, then my own viral reels.</p>
              <nav className={s.langSwitch} aria-label="Language">
                <Link href="/products#work" lang="he">עברית</Link>
                <a href="#work" aria-current="true" lang="en">English</a>
              </nav>
            </div>
          </div>
          <WorkGallery
            lang="en"
            cta={
              <a href={EMAIL} className={`${s.pill} ${s.pillCyan} ${s.pillOnDark}`}>
                <Mail className="w-5 h-5" />
                Let&apos;s talk
              </a>
            }
          />
        </div>
      </section>

      {/* ═══ VALUE + TOOLKIT ═══ */}
      <section className={s.values} aria-label="How I work">
        <div className={s.wrap}>
          <ul className={s.valueGrid}>
            {VALUES.map((v) => (
              <li key={v.big} className={s.value}>
                <span className={s.valueBig}>{v.big}</span>
                <span className={s.valueText}>{v.text}</span>
              </li>
            ))}
          </ul>
          <ul className={s.toolRow} aria-label="Skills">
            {TOOLKIT.map((t) => (
              <li key={t} className={s.sticker}>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ═══ CONTACT ═══ */}
      <section id="contact" className={`${s.contact} scroll-mt-20`}>
        <div className={`${s.wrap} ${s.contactGrid}`}>
          <div className={s.contactIntro}>
            <span className={s.avatar}>
              <Image src="/products/or-cutout.webp" alt="Or Shemer" width={144} height={144} />
            </span>
            <h2 className="sr-only">Hi, I&apos;m Or</h2>
            <Stretch className={`${s.display} ${s.contactTitle}`}>
              Hi, I&apos;m <span style={{ color: 'var(--cyan)' }}>Or</span>
            </Stretch>
            <p className={s.contactText}>
              I run ORCI AI, an AI content studio in Israel. I write the script, design the look, generate and edit every
              ad, and check every frame before it ships. Before that: a YouTube channel with 130K subscribers and an IDF
              officer.
            </p>
          </div>
          <div className={s.formCard}>
            <span className={s.formTitle}>Get in touch</span>
            <div className={s.contactLinks}>
              <a href={EMAIL} className={`${s.pill} ${s.pillInk}`}>
                <Mail className="w-5 h-5" />
                Email
              </a>
              <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className={`${s.pill} ${s.pillGhost}`}>
                <Linkedin className="w-5 h-5" />
                LinkedIn
              </a>
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className={`${s.pill} ${s.pillGhost}`}>
                <WhatsAppIcon />
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className={s.enFoot}>
        © 2026 Or Shemer · ORCI AI · <Link href="/products">עברית</Link>
      </footer>
    </div>
  );
}
