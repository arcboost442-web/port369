import type { Metadata } from 'next'
import Image from 'next/image'

export const metadata: Metadata = {
  title: 'Port369 — Coming soon',
  description: 'The Port369 launchpad is opening soon on PulseChain.',
  robots: { index: false, follow: false },
}

// Shown on app.port369.com while the launchpad is not public yet.
// The gate itself lives in src/proxy.ts.
export default function ComingSoonPage() {
  return (
    <main
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '48px 24px',
        background:
          'radial-gradient(720px 420px at 50% -80px, rgba(124,58,237,0.32), transparent 70%), #07040f',
        color: '#f4f0ff',
        fontFamily: 'var(--font-inter), system-ui, sans-serif',
      }}
    >
      <Image
        src="/logo.png"
        alt="Port369"
        width={96}
        height={96}
        priority
        style={{ borderRadius: 22, border: '1px solid rgba(168,85,247,0.45)', boxShadow: '0 0 44px rgba(124,58,237,0.45)' }}
      />
      <p
        style={{
          marginTop: 28,
          fontFamily: 'var(--font-mono), monospace',
          fontSize: 12,
          letterSpacing: '0.22em',
          color: '#b3a4d1',
          textTransform: 'uppercase',
        }}
      >
        PulseChain · Chain ID 369
      </p>
      <h1
        style={{
          marginTop: 14,
          fontFamily: 'var(--font-display), sans-serif',
          fontSize: 'clamp(40px, 7vw, 64px)',
          lineHeight: 1.05,
          fontWeight: 700,
        }}
      >
        Coming{' '}
        <span
          style={{
            background: 'linear-gradient(92deg, #7c3aed, #c026d3, #ec4899)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          soon
        </span>
      </h1>
      <p style={{ marginTop: 16, maxWidth: 460, fontSize: 16.5, lineHeight: 1.65, color: '#cdbcf2' }}>
        The Port369 launchpad is not open yet. Fair launches, anti-snipe
        protection, and graduation to PulseX with the LP burned — opening
        soon.
      </p>
      <div style={{ marginTop: 32, display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        <a
          href="https://port369.com"
          style={{
            padding: '13px 26px',
            borderRadius: 12,
            background: 'linear-gradient(92deg, #7c3aed, #c026d3, #ec4899)',
            color: '#fff',
            fontWeight: 600,
            fontSize: 15,
            textDecoration: 'none',
          }}
        >
          port369.com
        </a>
        <a
          href="https://x.com/PORT369PLS"
          target="_blank"
          rel="noreferrer"
          style={{
            padding: '13px 26px',
            borderRadius: 12,
            border: '1px solid rgba(168,85,247,0.5)',
            background: 'rgba(124,58,237,0.10)',
            color: '#f4f0ff',
            fontWeight: 600,
            fontSize: 15,
            textDecoration: 'none',
          }}
        >
          Follow @PORT369PLS
        </a>
      </div>
    </main>
  )
}
