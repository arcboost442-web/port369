'use client'

import { useAccount } from 'wagmi'

// Deterministic profile avatar generated from the wallet address:
// a cute hoodie character (Argus-style profile picture) whose colors,
// hair, expression and accessory are picked from the address hash, so
// the same wallet always shows the same character everywhere.
// Pure local SVG — no backend, no external avatar service.

function hashAddress(address: string, seed = 0): number {
  const a = address.toLowerCase()
  let h = (0x811c9dc5 ^ seed) >>> 0
  for (let i = 0; i < a.length; i++) {
    h ^= a.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

// Small deterministic PRNG so each trait is an independent pick.
function rng(seed: number) {
  let s = seed >>> 0
  return (n: number) => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return Math.floor(((s >>> 8) / 0xffffff) * n) % n
  }
}

const PALETTES = [
  { bg: ['#38bdf8', '#2563eb'], hoodie: '#22c55e', hoodDark: '#15803d', accent: '#facc15' },
  { bg: ['#a78bfa', '#6d28d9'], hoodie: '#ec4899', hoodDark: '#be185d', accent: '#fde68a' },
  { bg: ['#2dd4bf', '#0f766e'], hoodie: '#fb923c', hoodDark: '#ea580c', accent: '#fef08a' },
  { bg: ['#fda4af', '#e11d48'], hoodie: '#8b5cf6', hoodDark: '#6d28d9', accent: '#a5f3fc' },
  { bg: ['#fde68a', '#f59e0b'], hoodie: '#14b8a6', hoodDark: '#0f766e', accent: '#fff7ed' },
  { bg: ['#818cf8', '#4338ca'], hoodie: '#a3e635', hoodDark: '#65a30d', accent: '#fbcfe8' },
  { bg: ['#67e8f9', '#0891b2'], hoodie: '#f472b6', hoodDark: '#db2777', accent: '#fef9c3' },
  { bg: ['#c084fc', '#7e22ce'], hoodie: '#38bdf8', hoodDark: '#0284c7', accent: '#fde68a' },
]
const SKIN = ['#ffe0bd', '#ffdbac', '#f1c27d', '#e0ac69', '#c68642', '#8d5524']
const HAIR = ['#23202b', '#4a2c14', '#92400e', '#dc2626', '#7c3aed', '#ec4899', '#0284c7', '#eab308']

export function WalletAvatar({ address, size, shape = 'squircle' }: { address: string; size: number; shape?: 'squircle' | 'circle' }) {
  const pick = rng(hashAddress(address, 0x369))
  const pal = PALETTES[pick(PALETTES.length)]
  const skin = SKIN[pick(SKIN.length)]
  const hair = HAIR[pick(HAIR.length)]
  const hairStyle = pick(4)
  const eyes = pick(4)
  const mouth = pick(4)
  const accessory = pick(6) // 0 none, 1 glasses, 2 halo, 3 cap, 4 antenna, 5 headphones
  const radius = shape === 'circle' ? size / 2 : Math.round(size * 0.28)
  const gid = `wa-${address.slice(2, 10).toLowerCase()}-${size}-${shape}`
  const ink = '#26202e'

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ borderRadius: radius, display: 'block', flexShrink: 0 }} aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={pal.bg[0]} />
          <stop offset="100%" stopColor={pal.bg[1]} />
        </linearGradient>
        <clipPath id={`${gid}-clip`}><rect width="100" height="100" rx={shape === 'circle' ? 50 : 28} /></clipPath>
      </defs>
      <g clipPath={`url(#${gid}-clip)`}>
        <rect width="100" height="100" fill={`url(#${gid})`} />
        {/* backdrop sparkles */}
        <circle cx="14" cy="18" r="7" fill="rgba(255,255,255,0.20)" />
        <circle cx="87" cy="26" r="5" fill="rgba(255,255,255,0.22)" />
        <circle cx="82" cy="74" r="8" fill="rgba(255,255,255,0.14)" />
        <path d="M16 42l1.8 4.2L22 48l-4.2 1.8L16 54l-1.8-4.2L10 48l4.2-1.8Z" fill="rgba(255,255,255,0.75)" />
        <path d="M86 48l1.3 3 3 1.3-3 1.3L86 57l-1.3-3.4-3-1.3 3-1.3Z" fill="rgba(255,255,255,0.65)" />

        {/* hood behind the head */}
        <ellipse cx="50" cy="50" rx="35" ry="37" fill={pal.hoodDark} />
        <ellipse cx="50" cy="50" rx="29" ry="31" fill={pal.hoodie} />

        {/* body / hoodie */}
        <path d="M12 100c2-20 16-30 38-30s36 10 38 30Z" fill={pal.hoodie} />
        <path d="M12 100c2-20 16-30 38-30s36 10 38 30" fill="none" stroke="rgba(0,0,0,0.16)" strokeWidth="2" />
        <rect x="38" y="89" width="24" height="11" rx="4" fill={pal.hoodDark} opacity="0.55" />
        <path d="M44 74v9M56 74v9" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" opacity="0.9" />
        <circle cx="44" cy="85" r="2" fill={pal.accent} />
        <circle cx="56" cy="85" r="2" fill={pal.accent} />

        {/* neck + ears + face */}
        <rect x="44" y="62" width="12" height="11" rx="4" fill={skin} />
        <rect x="44" y="62" width="12" height="5" rx="2.5" fill="rgba(0,0,0,0.14)" />
        <circle cx="29" cy="49" r="5.5" fill={skin} />
        <circle cx="71" cy="49" r="5.5" fill={skin} />
        <ellipse cx="50" cy="47" rx="21.5" ry="23" fill={skin} />

        {/* hair fringe */}
        {hairStyle === 0 && <path d="M28.5 44c-1-13 9-21 21.5-21s22.5 8 21.5 21c-4-7-8-9-12-6-3 2.2-6 2.2-9.5 0-4-2.6-8-1-12 3-3.4 3.4-6.5 4.5-9.5 3Z" fill={hair} />}
        {hairStyle === 1 && <path d="M28.5 46c0-14 9.5-23 21.5-23s21.5 9 21.5 23c-6-9-13-12-21.5-12S34.5 37 28.5 46Z" fill={hair} />}
        {hairStyle === 2 && (<>
          <path d="M28.5 45c-1-13 9-22 21.5-22s22.5 9 21.5 22c-5-6-9-8-13-5l4-8c-8 1-14 5-18 11-3.2 4.8-6 6-16 2Z" fill={hair} />
          <circle cx="50" cy="21" r="6" fill={hair} />
        </>)}
        {hairStyle === 3 && (<>
          <path d="M28.5 47c-1.5-14 9-24 21.5-24s23 10 21.5 24c-3-8-7-11-11-9l2.5-6c-7.5.5-13 4-17 10-3 4.5-6 6.5-17 5Z" fill={hair} />
          <path d="M30 44c-2 8-1.5 15 1 21l5-2c-2.5-6-3-12-2-18Z" fill={hair} />
          <path d="M70 44c2 8 1.5 15-1 21l-5-2c2.5-6 3-12 2-18Z" fill={hair} />
        </>)}

        {/* brows */}
        <path d="M37 42.5c2.4-1.6 5.6-1.6 8 0M55 42.5c2.4-1.6 5.6-1.6 8 0" fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" opacity="0.75" />

        {/* eyes */}
        {eyes === 0 && (<>
          <circle cx="41.5" cy="49" r="3.1" fill={ink} /><circle cx="58.5" cy="49" r="3.1" fill={ink} />
          <circle cx="42.6" cy="47.8" r="1.1" fill="#fff" /><circle cx="59.6" cy="47.8" r="1.1" fill="#fff" />
        </>)}
        {eyes === 1 && <path d="M37 50c2.5-3.4 6.5-3.4 9 0M54 50c2.5-3.4 6.5-3.4 9 0" fill="none" stroke={ink} strokeWidth="2.8" strokeLinecap="round" />}
        {eyes === 2 && (<>
          <circle cx="41.5" cy="49" r="3.1" fill={ink} /><circle cx="42.6" cy="47.8" r="1.1" fill="#fff" />
          <path d="M54 50c2.5-3.4 6.5-3.4 9 0" fill="none" stroke={ink} strokeWidth="2.8" strokeLinecap="round" />
        </>)}
        {eyes === 3 && (<>
          <ellipse cx="41.5" cy="49" rx="3" ry="4" fill={ink} /><ellipse cx="58.5" cy="49" rx="3" ry="4" fill={ink} />
          <circle cx="42.6" cy="47.4" r="1.2" fill="#fff" /><circle cx="59.6" cy="47.4" r="1.2" fill="#fff" />
        </>)}

        {/* nose + blush */}
        <path d="M50 52.5c.8 1.6.6 3-1 3.8" fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth="1.8" strokeLinecap="round" />
        <ellipse cx="35" cy="57" rx="4.6" ry="2.8" fill="#fb7185" opacity="0.55" />
        <ellipse cx="65" cy="57" rx="4.6" ry="2.8" fill="#fb7185" opacity="0.55" />

        {/* mouth */}
        {mouth === 0 && <path d="M43 60c2.2 3 4.6 4.4 7 4.4s4.8-1.4 7-4.4" fill="none" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />}
        {mouth === 1 && (<>
          <path d="M42.5 59.5h15c-.6 5.4-3.6 8.5-7.5 8.5s-6.9-3.1-7.5-8.5Z" fill="#7f1d2d" />
          <path d="M42.5 59.5h15c-.2 2-1 3.4-2.2 4.4H44.7c-1.2-1-2-2.4-2.2-4.4Z" fill="#fff" />
          <ellipse cx="50" cy="66" rx="3.6" ry="1.9" fill="#fb7185" />
        </>)}
        {mouth === 2 && <circle cx="50" cy="62" r="3.4" fill="#7f1d2d" />}
        {mouth === 3 && <path d="M43 60.5c1.8 2.4 3.8 3.2 7 1.6 3.2 1.6 5.2.8 7-1.6" fill="none" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />}

        {/* accessories */}
        {accessory === 1 && (<g fill="none" stroke={ink} strokeWidth="2.6">
          <circle cx="41.5" cy="49" r="8.6" fill="rgba(255,255,255,0.10)" />
          <circle cx="58.5" cy="49" r="8.6" fill="rgba(255,255,255,0.10)" />
          <path d="M50.1 48h-.2M32.9 46.5 28 44M67.1 46.5 72 44" strokeLinecap="round" />
        </g>)}
        {accessory === 2 && (<>
          <ellipse cx="50" cy="12.5" rx="15" ry="4.6" fill="none" stroke="#fde68a" strokeWidth="4.5" opacity="0.45" />
          <ellipse cx="50" cy="12.5" rx="15" ry="4.6" fill="none" stroke="#facc15" strokeWidth="2.6" />
        </>)}
        {accessory === 3 && (<>
          <path d="M29 34c2-10 10.5-16 21-16s19 6 21 16Z" fill={pal.accent} />
          <path d="M24 35.5c8-3.4 44-3.4 52 0 1.6.7 1.2 3.4-.6 3.8-15 3-35.8 3-50.8 0-1.8-.4-2.2-3.1-.6-3.8Z" fill={pal.hoodDark} />
          <circle cx="50" cy="17.5" r="3.4" fill={pal.hoodDark} />
        </>)}
        {accessory === 4 && (<>
          <path d="M50 24c0-7 4-10 9-12" fill="none" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="61" cy="11" r="5" fill={pal.accent} stroke="rgba(0,0,0,0.18)" strokeWidth="1.4" />
          <circle cx="59.4" cy="9.4" r="1.6" fill="#fff" opacity="0.9" />
        </>)}
        {accessory === 5 && (<>
          <path d="M27 50c0-16 10-27 23-27s23 11 23 27" fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round" />
          <rect x="20.5" y="44" width="11" height="19" rx="5.5" fill={pal.accent} stroke="rgba(0,0,0,0.2)" strokeWidth="1.4" />
          <rect x="68.5" y="44" width="11" height="19" rx="5.5" fill={pal.accent} stroke="rgba(0,0,0,0.2)" strokeWidth="1.4" />
        </>)}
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
