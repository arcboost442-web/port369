import type { Metadata } from 'next'
import { Inter, JetBrains_Mono, Space_Grotesk } from 'next/font/google'
import './globals.css'
import Providers from './providers'

const inter = Inter({ variable: '--font-inter', subsets: ['latin'], display: 'swap' })
const spaceGrotesk = Space_Grotesk({ variable: '--font-display', subsets: ['latin'], display: 'swap' })
const jetBrainsMono = JetBrains_Mono({ variable: '--font-mono', subsets: ['latin'], display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL('https://port369.com'),
  title: 'Port369 — Fair-launch tokens on PulseChain',
  description: 'Launch and trade fair-launch bonding-curve tokens on PulseChain. Anti-snipe protection, max wallet cap, and graduation to PulseX with LP burned.',
  icons: { icon: [{ url: '/logo.png', type: 'image/png', sizes: '512x512' }, { url: '/favicon.ico', sizes: 'any' }], apple: '/apple-touch-icon.png' },
  openGraph: {
    type: 'website',
    siteName: 'Port369',
    url: 'https://port369.com',
    title: 'Port369 — Fair-launch tokens on PulseChain',
    description: 'Launch and trade fair-launch bonding-curve tokens on PulseChain. Anti-snipe protection, max wallet cap, and graduation to PulseX with LP burned.',
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Port369 — Fair-launch tokens on PulseChain' }],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@PORT369PLS',
    title: 'Port369 — Fair-launch tokens on PulseChain',
    description: 'Launch and trade fair-launch bonding-curve tokens on PulseChain. Anti-snipe protection, max wallet cap, and graduation to PulseX with LP burned.',
    images: [{ url: '/twitter-image', width: 1200, height: 630, alt: 'Port369 — Fair-launch tokens on PulseChain' }],
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${spaceGrotesk.variable} ${jetBrainsMono.variable}`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
