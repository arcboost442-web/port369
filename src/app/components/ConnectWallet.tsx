'use client'

import { useEffect, useRef, useState } from 'react'
import { useConnect } from 'wagmi'

// Connect button that offers every configured connector. With no
// NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID set, only the injected browser
// wallet exists and this behaves like a plain connect button. When
// WalletConnect is configured, a small menu lets mobile users pick it
// (QR modal) instead of the browser extension.
export default function ConnectWallet({
  className,
  style,
  label = 'Connect wallet',
}: {
  className?: string
  style?: React.CSSProperties
  label?: string
}) {
  const { connect, connectors, isPending } = useConnect()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLSpanElement | null>(null)

  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const keyHandler = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', handler)
    document.addEventListener('keydown', keyHandler)
    return () => {
      document.removeEventListener('mousedown', handler)
      document.removeEventListener('keydown', keyHandler)
    }
  }, [open])

  const pick = (connector: (typeof connectors)[number]) => {
    setOpen(false)
    connect({ connector })
  }

  if (connectors.length <= 1) {
    return (
      <button className={className} style={style} disabled={isPending}
        onClick={() => connectors[0] && pick(connectors[0])}>
        {isPending ? 'Connecting…' : label}
      </button>
    )
  }

  return (
    <span ref={ref} style={{ position: 'relative', display: 'inline-block' }}>
      <button className={className} style={style} disabled={isPending}
        onClick={() => setOpen(o => !o)}>
        {isPending ? 'Connecting…' : label}
      </button>
      {open && (
        <span style={{
          position: 'absolute', top: 'calc(100% + 8px)', right: 0, zIndex: 9999,
          display: 'block', minWidth: 230, padding: 6,
          background: 'var(--bg-dropdown, #17102b)', border: '1px solid var(--border-strong)',
          borderRadius: 12, boxShadow: '0 24px 60px rgba(0,0,0,0.45)',
          backdropFilter: 'blur(20px) saturate(1.3)',
        }}>
          {connectors.map(c => (
            <button key={c.uid} onClick={() => pick(c)}
              style={{
                display: 'flex', width: '100%', alignItems: 'center', justifyContent: 'space-between',
                gap: 10, padding: '10px 12px', border: 'none', borderRadius: 8, cursor: 'pointer',
                background: 'transparent', color: 'var(--text-primary)', fontSize: 13.5, fontWeight: 650,
                fontFamily: 'var(--font-inter), Inter, sans-serif', textAlign: 'left',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-item-hover)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
              <span>{c.id === 'walletConnect' ? 'WalletConnect' : 'Browser wallet'}</span>
              <span style={{ fontSize: 11, color: 'var(--text-faint)', fontWeight: 550 }}>
                {c.id === 'walletConnect' ? 'QR · mobile' : 'Extension'}
              </span>
            </button>
          ))}
        </span>
      )}
    </span>
  )
}
