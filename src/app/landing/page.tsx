import type { Metadata } from 'next'
import Landing from './Landing'

export const metadata: Metadata = {
  metadataBase: new URL('https://port369.com'),
  title: 'Port369 — Launch it. Trade it. All from Port369.',
  description:
    'A fair-launch pad and a Telegram trading bot for PulseChain. Launch a token in minutes, trade it from your chat — no presale, no insider allocation.',
  icons: { icon: '/logo.png', apple: '/apple-touch-icon.png' },
  openGraph: {
    type: 'website',
    siteName: 'Port369',
    url: 'https://port369.com',
    title: 'Port369 — Launch it. Trade it. All from Port369.',
    description:
      'A fair-launch pad and a Telegram trading bot for PulseChain. Launch a token in minutes, trade it from your chat — no presale, no insider allocation.',
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Port369 — Fair-launch tokens on PulseChain' }],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@PORT369PLS',
    title: 'Port369 — Launch it. Trade it. All from Port369.',
    description:
      'A fair-launch pad and a Telegram trading bot for PulseChain. Launch a token in minutes, trade it from your chat — no presale, no insider allocation.',
    images: [{ url: '/twitter-image', width: 1200, height: 630, alt: 'Port369 — Fair-launch tokens on PulseChain' }],
  },
}

export default function LandingPage() {
  return <Landing />
}
