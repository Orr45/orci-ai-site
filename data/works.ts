/* Portfolio — one list for the Hebrew business page (/products) and the English portfolio (/work).
   `views` = Instagram views, a sticker appears only when it's set. Numbers read 02.12.2026 — refresh by hand. */

export type Lang = 'he' | 'en';

export interface Brand {
  name: string;
  logo: string;
  /* fills the circle behind the logo */
  bg: string;
}

export const BRANDS: Brand[] = [
  { name: 'LAGO', logo: '/products/logos/lago.png', bg: '#fefbef' },
  { name: 'TROYA', logo: '/products/logos/troya.png', bg: '#000000' },
  { name: 'ELA-YAM', logo: '/products/logos/ela-yam.png', bg: '#0e1525' },
  { name: 'BARDA', logo: '/products/logos/barda.png', bg: '#ffffff' },
  { name: 'Vibe or Value', logo: '/products/logos/vibe-or-value.png', bg: '#f4f0e8' },
  { name: 'Wave-Adv', logo: '/products/logos/wave-adv.png', bg: '#ffcd2a' },
  { name: 'פינוקים', logo: '/products/logos/pinookim.png', bg: '#ffffff' },
];
export const brandOf = (name: string) => BRANDS.find((b) => b.name === name);

interface WorkText {
  /* shown as the tile title; falls back to `brand` */
  title?: string;
  industry: string;
  format: string;
  hook: string;
}

export interface Work {
  id: string;
  /* matches BRANDS for the logo; works without a client get an icon instead */
  brand: string;
  icon?: 'calendar' | 'viral';
  video: string;
  poster: string;
  views?: string;
  he: WorkText;
  en: WorkText;
}

export const WORKS: Work[] = [
  {
    id: 'troya-sequel',
    brand: 'TROYA',
    video: '/products/work/troya-sequel.mp4',
    poster: '/products/work/poster-troya-sequel.jpg',
    he: {
      industry: 'אולם אירועים',
      format: 'אנימציה בסגנון פיקסאר · פרק 2',
      hook: 'אחרי שהעתיקו להם את הפרסומת — סרט המשך במצלמות האבטחה: הגנבים כבר לא גונבים כסף, הם גונבים את המותג.',
    },
    en: {
      industry: 'Wedding venue',
      format: 'Pixar-style animated ad · Part 2',
      hook: 'A competitor copied their first ad, so we made a sequel about it: security-cam footage of thieves who steal the brand itself.',
    },
  },
  {
    id: 'lago',
    brand: 'LAGO',
    video: '/products/work/lago.mp4',
    poster: '/products/work/poster-lago.jpg',
    he: {
      industry: 'אולם אירועים',
      format: 'השוואת קיץ / חורף',
      hook: 'קיץ או חורף — אותה חתונה. ככה מוכרים תאריכי חורף.',
    },
    en: {
      industry: 'Wedding venue',
      format: 'Summer vs. winter split screen',
      hook: 'Summer or winter, the same wedding. A split-screen ad built to sell winter dates.',
    },
  },
  {
    id: 'ela-yam-reveal',
    brand: 'ELA-YAM',
    video: '/products/work/ela-yam-reveal.mp4',
    poster: '/products/work/poster-ela-yam-reveal.jpg',
    he: {
      industry: 'אולם אירועים חדש',
      format: 'טיזר חשיפה',
      hook: 'הכרזה על אולם שעוד נמצא בבנייה: מהאגם של LAGO — אל הים.',
    },
    en: {
      industry: 'New event venue',
      format: 'Launch teaser',
      hook: 'Announcing a venue that is still under construction: from the lakeside venue to a new one on the sea.',
    },
  },
  {
    id: 'ela-yam-wedding',
    brand: 'ELA-YAM',
    video: '/products/work/ela-yam-wedding.mp4',
    poster: '/products/work/poster-ela-yam-wedding.jpg',
    he: {
      industry: 'אולם אירועים חדש',
      format: 'הדמיית חתונה',
      hook: 'האולם עוד אתר בנייה — וכבר אפשר להסתובב בו ביום החתונה.',
    },
    en: {
      industry: 'New event venue',
      format: 'Wedding simulation',
      hook: 'The hall is still a construction site. This walk-through lets couples see their wedding day there before it opens.',
    },
  },
  {
    id: 'ela-yam-business',
    brand: 'ELA-YAM',
    video: '/products/work/ela-yam-business.mp4',
    poster: '/products/work/poster-ela-yam-business.jpg',
    he: {
      industry: 'אולם אירועים חדש',
      format: 'הדמיית אירוע עסקי',
      hook: 'אותו אולם, בבוקר של כנס: הרשמה, קפה מול הים ומליאה.',
    },
    en: {
      industry: 'New event venue',
      format: 'Corporate event simulation',
      hook: 'The same unfinished hall, staged as a morning conference: registration, coffee facing the sea, the plenary.',
    },
  },
  {
    id: 'barda',
    brand: 'BARDA',
    video: '/products/work/barda.mp4',
    poster: '/products/work/poster-barda.jpg',
    he: {
      industry: 'מספרה',
      format: 'מיתוג + סרטון',
      hook: 'מיתוג חדש וסרטון שמוביל ישר לקביעת תור.',
    },
    en: {
      industry: 'Barbershop',
      format: 'Branding + promo video',
      hook: 'A full rebrand and a promo that sends viewers straight to booking.',
    },
  },
  {
    id: 'save-the-date',
    brand: 'Save The Date',
    icon: 'calendar',
    video: '/products/work/save-the-date.mp4',
    poster: '/products/work/poster-save-the-date.jpg',
    he: {
      industry: 'אירוע פרטי',
      format: 'הזמנה לחתונה',
      hook: 'הזמנה לחתונה שעוברת דרך תקופות בהיסטוריה.',
    },
    en: {
      industry: 'Private event',
      format: 'Wedding invitation',
      hook: 'A wedding invitation that travels through eras of history.',
    },
  },
  {
    id: 'viral-deni',
    brand: 'viral',
    icon: 'viral',
    video: '/products/work/viral-deni.mp4',
    poster: '/products/work/poster-viral-deni.jpg',
    views: '935K',
    he: {
      title: 'דני אבדיה × לאמין יאמל',
      industry: 'תוכן ויראלי',
      format: 'מערכון ספורט ב-AI',
      hook: 'דני אבדיה פגש את לאמין יאמל במשחק העונה. 935 אלף צפיות באינסטגרם.',
    },
    en: {
      title: 'Deni Avdija × Lamine Yamal',
      industry: 'Viral content',
      format: 'AI sports skit',
      hook: 'Two sports stars at the derby of the season, and a cake. 935K views on Instagram.',
    },
  },
  {
    id: 'viral-penguin',
    brand: 'viral',
    icon: 'viral',
    video: '/products/work/viral-penguin.mp4',
    poster: '/products/work/poster-viral-penguin.jpg',
    views: '140K',
    he: {
      title: 'הפינגווין',
      industry: 'תוכן ויראלי',
      format: 'טרנד בגרסה ישראלית',
      hook: 'הטרנד העולמי של הפינגווין, בגרסה ישראלית. 140 אלף צפיות ו-1.8K שיתופים.',
    },
    en: {
      title: 'The Penguin',
      industry: 'Viral content',
      format: 'Trend remake',
      hook: 'A global meme re-made as an Israeli story. 140K views and 1.8K shares on Instagram.',
    },
  },
];
