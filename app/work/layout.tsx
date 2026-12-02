import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Portfolio — Or Shemer, AI Content Creator | Orci AI',
  description:
    'AI ads and viral content by Or Shemer: animated ads, venue simulations and launch teasers for real businesses, plus reels with 935K and 140K views. No shoot day.',
  alternates: {
    canonical: 'https://orci-ai-site.vercel.app/work',
    languages: { he: 'https://orci-ai-site.vercel.app/products' },
  },
  openGraph: {
    title: 'Portfolio — Or Shemer, AI Content Creator',
    description: 'AI ads for real businesses and viral reels with 935K and 140K views. No shoot day.',
    url: 'https://orci-ai-site.vercel.app/work',
    siteName: 'Orci AI',
    locale: 'en_US',
    type: 'website',
  },
};

export default function WorkLayout({ children }: { children: React.ReactNode }) {
  return children;
}
