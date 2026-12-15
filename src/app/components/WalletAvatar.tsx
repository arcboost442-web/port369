'use client'

import { useAccount } from 'wagmi'

// Deterministic profile avatar generated from the wallet address:
// a unique gradient + mirrored identicon pattern, same for the same
// address everywhere. No backend, no uploaded photo needed.

function hashAddress(address: string, seed = 0): number {
  const a = address.toLowerCase()
  let h = (0x811c9dc5 ^ seed) >>> 0
  for (let i = 0; i < a.length; i++) {
    h ^= a.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

export function WalletAvatar({ address, size, shape = 'squircle' }: { address: string; size: number; shape?: 'squircle' | 'circle' }) {
  const h1 = hashAddress(address)
  const h2 = hashAddress(address, 0x9e3779b9)
  const hueA = h1 % 360
  const hueB = (hueA + 40 + (h2 % 80)) % 360
  const radius = shape === 'circle' ? size / 2 : Math.round(size * 0.28)

  // 5x5 mirrored identicon cells from hash bits.
  const cells: { x: number; y: number }[] = []
  let bits = h2
  for (let y = 0; y < 5; y++) {
    for (let x = 0; x < 3; x++) {
      bits = (Math.imul(bits, 1103515245) + 12345) >>> 0
      if (bits % 2 === 0) {
        cells.push({ x, y })
        if (x !== 2) cells.push({ x: 4 - x, y })
      }
    }
  }
  const cell = 100 / 5
  const gid = `wa-${address.slice(2, 10).toLowerCase()}-${size}`

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ borderRadius: radius, display: 'block', flexShrink: 0 }} aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={`hsl(${hueA},72%,46%)`} />
          <stop offset="100%" stopColor={`hsl(${hueB},78%,32%)`} />
        </linearGradient>
        <clipPath id={`${gid}-clip`}><rect width="100" height="100" rx={shape === 'circle' ? 50 : 28} /></clipPath>
      </defs>
      <g clipPath={`url(#${gid}-clip)`}>
        <rect width="100" height="100" fill={`url(#${gid})`} />
        <circle cx={18 + (h1 % 64)} cy={14 + (h2 % 30)} r="34" fill="rgba(255,255,255,0.16)" />
        {cells.map((c, i) => (
          <rect key={i} x={c.x * cell + 3} y={c.y * cell + 3} width={cell - 6} height={cell - 6} rx="5" fill="rgba(255,255,255,0.88)" />
        ))}
      </g>
    </svg>
  )
}

// Local official logos for the PulseChain-capable wallets in the connect modal.
const WALLET_LOGOS: { match: string[]; icon: string; fullBleed?: boolean }[] = [
  { match: ['walletconnect'], icon: '/wallets/walletconnect.png' },
  { match: ['metamask'], icon: '/wallets/metamask.svg' },
  { match: ['rabby'], icon: '/wallets/rabby.png' },
  { match: ['trust'], icon: '/wallets/trust.png' },
  { match: ['okx', 'okex'], icon: '/wallets/okx.png', fullBleed: true },
  { match: ['phantom'], icon: '/wallets/phantom.svg' },
  { match: ['rainbow'], icon: '/wallets/rainbow.png', fullBleed: true },
  { match: ['tokenpocket'], icon: '/wallets/tokenpocket.png', fullBleed: true },
]

export function ConnectedWalletBadge({ size }: { size: number }) {
  const { connector } = useAccount()
  const haystack = `${connector?.id ?? ''} ${connector?.name ?? ''}`.toLowerCase()
  const known = WALLET_LOGOS.find(w => w.match.some(m => haystack.includes(m)))
  const src = known?.icon ?? connector?.icon
  if (!src) return null
  return (
    <span title={connector?.name} style={{ width: size, height: size, borderRadius: '50%', background: 'var(--bg-card, #17102b)', border: '2px solid var(--bg-nav, #0d0819)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={connector?.name ?? 'Wallet'} style={known?.fullBleed
        ? { width: '100%', height: '100%', objectFit: 'cover', display: 'block' }
        : { width: '80%', height: '80%', objectFit: 'contain', display: 'block' }} />
    </span>
  )
}

// Avatar with the connected wallet's logo as a small corner badge.
export function WalletIdentityAvatar({ address, size, shape = 'squircle' }: { address: string; size: number; shape?: 'squircle' | 'circle' }) {
  const badge = Math.max(14, Math.round(size * 0.46))
  return (
    <span style={{ position: 'relative', width: size, height: size, display: 'inline-flex', flexShrink: 0 }}>
      <WalletAvatar address={address} size={size} shape={shape} />
      <span style={{ position: 'absolute', right: -3, bottom: -3, display: 'flex' }}>
        <ConnectedWalletBadge size={badge} />
      </span>
    </span>
  )
}
