const links = [
  { label: 'X', href: 'https://x.com/PORT369PLS', external: true },
  { label: 'Docs', href: '/docs', external: false },
  { label: 'Terms', href: '/terms', external: false },
  { label: 'Privacy', href: '/privacy', external: false },
]

export default function Footer() {
  return (
    <footer
      style={{
        borderTop: '1px solid var(--border)',
        background: 'var(--bg-nav)',
        backdropFilter: 'blur(16px) saturate(1.25)',
        color: 'var(--text-muted)',
        fontFamily: 'var(--font-inter), Inter, sans-serif',
      }}
    >
      <div
        style={{
          maxWidth: 1260,
          margin: '0 auto',
          padding: '22px 20px 26px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 18,
          flexWrap: 'wrap',
        }}
      >
        <a href="/" style={{ display: 'flex', alignItems: 'center', gap: 9, color: 'var(--text-primary)', textDecoration: 'none' }}>
          <span
            aria-hidden="true"
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'var(--accent-gradient)',
              boxShadow: '0 8px 24px rgba(192,38,211,.28)',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 13 13" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="1,10 4,6 7,8 10,3 12,4.5" />
            </svg>
          </span>
          <span className="pv-display" style={{ fontSize: 16, fontWeight: 750 }}>Port369</span>
          <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>PulseChain · Chain 369</span>
        </a>

        <nav aria-label="Footer" style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              {...(link.external ? { target: '_blank', rel: 'noreferrer' } : {})}
              style={{ color: 'var(--text-muted)', fontSize: 12, fontWeight: 650, textDecoration: 'none' }}
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
      <div
        className="pv-mono"
        style={{
          maxWidth: 1260,
          margin: '0 auto',
          padding: '0 20px 22px',
          fontSize: 10.5,
          letterSpacing: '.02em',
          color: 'var(--text-faint)',
        }}
      >
        Supply 1B · Fee 1% · Anti-snipe 30s · Max wallet 2%
      </div>
    </footer>
  )
}
