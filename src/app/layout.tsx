import type { Metadata } from 'next'
import { Inter, JetBrains_Mono, Space_Grotesk } from 'next/font/google'
import './globals.css'
import Providers from './providers'

const inter = Inter({ variable: '--font-inter', subsets: ['latin'], display: 'swap' })
const spaceGrotesk = Space_Grotesk({ variable: '--font-display', subsets: ['latin'], display: 'swap' })
const jetBrainsMono = JetBrains_Mono({ variable: '--font-mono', subsets: ['latin'], display: 'swap' })

export const metadata: Metadata = {
  title: 'Port369',
  description: 'Fair-launch token factory on PulseChain',
  icons: { icon: '/favicon.svg' },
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
