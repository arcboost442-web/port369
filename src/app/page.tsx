'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useReadContract, usePublicClient } from 'wagmi'
import { formatUnits } from 'viem'
import { BONDING_CURVE_ADDRESS, BONDING_CURVE_ABI } from '@/config/contracts'
import Navbar from './components/Navbar'
import Footer from './components/Footer'

const IPFS_GW = 'https://gateway.pinata.cloud/ipfs/'
const TOTAL_SUPPLY = 1_000_000_000

function ipfsToHttp(uri?: string) {
  if (!uri) return ''
  if (uri.startsWith('ipfs://')) return IPFS_GW + uri.slice(7)
  return uri
}

function num(v?: bigint) {
  return v === undefined ? 0 : Number(formatUnits(v, 18))
}

function fmtPls(n: number) {
  if (!Number.isFinite(n)) return '— PLS'
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 2,
  }).format(n) + ' PLS'
}

function useTokenImage(metaURI?: string) {
  const [imgSrc, setImgSrc] = useState('')
  useEffect(() => {
    if (!metaURI) return
    if (metaURI.startsWith('data:application/json,')) {
      try {
        const meta = JSON.parse(decodeURIComponent(metaURI.slice(22)))
        setImgSrc(ipfsToHttp(meta.image))
      } catch {}
      return
    }
    if (metaURI.startsWith('ipfs://')) {
      fetch(IPFS_GW + metaURI.slice(7))
        .then(r => r.json())
        .then(d => setImgSrc(ipfsToHttp(d.image)))
        .catch(() => {})
    }
  }, [metaURI])
  return imgSrc
}

interface TokenData {
  address: string
  name: string
  symbol: string
  metaURI: string
  reservePLS: number
  tokensSold: number
  graduated: boolean
  antiSnipe: boolean
  walletCap: boolean
  creator: string
  createdAt: number
  price: number
  marketCap: number
  milestone: number
  volume: number  // FIXED: always 0 on load, fetched lazily if needed
  imgSrc: string
}

// Loads token data incrementally: pages appended by "Load more" only fetch
// the addresses not seen yet, so earlier pages are never re-requested.
function useAllTokens(addresses?: readonly `0x${string}`[]) {
  const client = usePublicClient()
  const [tokens, setTokens] = useState<TokenData[]>([])
  const [loading, setLoading] = useState(true)
  const cache = useRef(new Map<string, TokenData>())

  const load = useCallback(async () => {
    if (!client || !addresses) return
    if (addresses.length === 0) {
      setTokens([])
      setLoading(false)
      return
    }
    const missing = addresses.filter(a => !cache.current.has(a.toLowerCase()))
    const publish = () => setTokens(
      addresses.map(a => cache.current.get(a.toLowerCase())).filter(Boolean) as TokenData[]
    )
    if (missing.length === 0) { publish(); setLoading(false); return }

    try {
      const results = await Promise.all(
        missing.map(async (addr) => {
          try {
            const [info, price, milestone] = await Promise.all([
              client.readContract({ address: BONDING_CURVE_ADDRESS, abi: BONDING_CURVE_ABI, functionName: 'getTokenInfo', args: [addr] }),
              client.readContract({ address: BONDING_CURVE_ADDRESS, abi: BONDING_CURVE_ABI, functionName: 'currentPrice', args: [addr] }),
              client.readContract({ address: BONDING_CURVE_ADDRESS, abi: BONDING_CURVE_ABI, functionName: 'milestone', args: [addr] }),
            ])
            const priceN = num(price as bigint)
            const reserveN = num((info as any).reservePLS)
            const mc = priceN * TOTAL_SUPPLY

            let imgSrc = ''
            const uri = (info as any).metaURI
            if (uri?.startsWith('data:application/json,')) {
              try { imgSrc = ipfsToHttp(JSON.parse(decodeURIComponent(uri.slice(22))).image) } catch {}
            }

            return {
              address: addr,
              name: (info as any).name,
              symbol: (info as any).symbol,
              metaURI: uri,
              reservePLS: reserveN,
              tokensSold: num((info as any).tokensSold),
              graduated: (info as any).graduated,
              antiSnipe: Boolean((info as any).antiSnipe),
              walletCap: Boolean((info as any).walletCap),
              creator: (info as any).creator,
              createdAt: Number((info as any).createdAt),
              price: priceN,
              marketCap: mc,
              milestone: Number(milestone as bigint),
              volume: 0,
              imgSrc,
            } as TokenData
          } catch { return null }
        })
      )
      const base = results.filter(Boolean) as TokenData[]
      base.forEach(t => cache.current.set(t.address.toLowerCase(), t))
      publish()
      setLoading(false)

      // Background fill: IPFS images + volume for the newly loaded tokens.
      let head: bigint | null = null
      try { head = await client.getBlockNumber() } catch {}

      base.forEach(async (t) => {
        if (!t.imgSrc && t.metaURI?.startsWith('ipfs://')) {
          try {
            const d = await fetch(IPFS_GW + t.metaURI.slice(7)).then(r => r.json())
            const img = ipfsToHttp(d.image)
            const cur = cache.current.get(t.address.toLowerCase())
            if (cur) cache.current.set(t.address.toLowerCase(), { ...cur, imgSrc: img })
            setTokens(prev => prev.map(x => x.address === t.address ? { ...x, imgSrc: img } : x))
          } catch {}
        }
        if (head === null) return
        try {
          const from = head > BigInt(100000) ? head - BigInt(100000) : BigInt(0)
          const [buys, sells] = await Promise.all([
            client.getContractEvents({ address: BONDING_CURVE_ADDRESS, abi: BONDING_CURVE_ABI, eventName: 'TokensBought', args: { tokenAddr: t.address as `0x${string}` }, fromBlock: from, toBlock: head }),
            client.getContractEvents({ address: BONDING_CURVE_ADDRESS, abi: BONDING_CURVE_ABI, eventName: 'TokensSold', args: { tokenAddr: t.address as `0x${string}` }, fromBlock: from, toBlock: head }),
          ])
          const volume = [...buys, ...sells].reduce((sum, e: any) => sum + num(e.args.plsIn ?? e.args.plsOut ?? BigInt(0)), 0)
          const cur = cache.current.get(t.address.toLowerCase())
          if (cur) cache.current.set(t.address.toLowerCase(), { ...cur, volume })
          setTokens(prev => prev.map(x => x.address === t.address ? { ...x, volume } : x))
        } catch {}
      })
    } catch {
      setLoading(false)
    }
  }, [addresses, client])

  useEffect(() => { load() }, [load])
  return { tokens, loading, reload: load }
}

// FIXED: MiniChart only renders when token is featured (not for every card)
// and uses a shorter block range
function MiniChart({ address, color = '#A855F7' }: { address: string; color?: string }) {
  const client = usePublicClient()
  const [pts, setPts] = useState<number[]>([])
  const [fetching, setFetching] = useState(false)

  useEffect(() => {
    if (!client || fetching) return
    setFetching(true)
    ;(async () => {
      try {
        const head = await client.getBlockNumber()
        // FIXED: 50k blocks instead of 200k — much faster
        const from = head > BigInt(50000) ? head - BigInt(50000) : BigInt(0)
        const [b, s] = await Promise.all([
          client.getContractEvents({ address: BONDING_CURVE_ADDRESS, abi: BONDING_CURVE_ABI, eventName: 'TokensBought', args: { tokenAddr: address as `0x${string}` }, fromBlock: from, toBlock: head }),
          client.getContractEvents({ address: BONDING_CURVE_ADDRESS, abi: BONDING_CURVE_ABI, eventName: 'TokensSold', args: { tokenAddr: address as `0x${string}` }, fromBlock: from, toBlock: head }),
        ])
        const all = [...b, ...s].sort((a, b) => (a.blockNumber ?? 0n) < (b.blockNumber ?? 0n) ? -1 : 1)
        const prices = all.map((e: any) => {
          const pls = num(e.args.plsIn ?? e.args.plsOut ?? 0n)
          const tk = num(e.args.tokensOut ?? e.args.tokensIn ?? 0n)
          return tk ? pls / tk : 0
        }).filter(Boolean)
        setPts(prices.slice(-30))
      } catch {}
    })()
  }, [address, client]) // FIXED: removed `fetching` from deps to avoid loop

  if (pts.length < 2) return (
    <div style={{ height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-faint)', fontSize: 11 }}>
      No chart yet
    </div>
  )

  const mn = Math.min(...pts)
  const mx = Math.max(...pts)
  const span = mx - mn || 1
  const W = 280, H = 60
  const coords = pts.map((p, i) => ({ x: (i / (pts.length - 1)) * W, y: H - 4 - ((p - mn) / span) * (H - 8) }))
  const line = coords.map((c, i) => (i ? 'L' : 'M') + c.x.toFixed(1) + ',' + c.y.toFixed(1)).join(' ')
  const area = line + ` L${W},${H} L0,${H}Z`
  const last = coords[coords.length - 1]

  return (
    <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id={`cg-${address.slice(-4)}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity=".25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#cg-${address.slice(-4)})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="1.5" />
      <circle cx={last.x} cy={last.y} r="2.5" fill={color} />
    </svg>
  )
}

// FIXED: TokenAvatar now uses useTokenImage hook for lazy IPFS resolution
function TokenAvatar({ token, size = 40 }: { token: TokenData; size?: number }) {
  const lazyImg = useTokenImage(token.imgSrc ? undefined : token.metaURI)
  const src = token.imgSrc || lazyImg

  return (
    <div style={{ width: size, height: size, borderRadius: size * 0.22, overflow: 'hidden', background: 'linear-gradient(135deg,#2a1452,#160a2e)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border)' }}>
      {src
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={src} alt={token.symbol} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        : <span style={{ fontSize: size * 0.28, fontWeight: 900, color: 'var(--text-faint)' }}>{token.symbol.slice(0, 3)}</span>
      }
    </div>
  )
}

function SafetyBadges({ token, compact = false }: { token: TokenData; compact?: boolean }) {
  if (!token.antiSnipe && !token.walletCap) return null
  return (
    <span style={{ display: 'inline-flex', gap: 4, flexWrap: 'wrap', verticalAlign: 'middle' }}>
      {token.antiSnipe && <span className="pv-badge" style={compact ? { padding: '1px 6px' } : undefined}>Anti-snipe</span>}
      {token.walletCap && <span className="pv-badge" style={compact ? { padding: '1px 6px' } : undefined}>Cap 2%</span>}
    </span>
  )
}

// ─── contenders hero ──────────────────────────────────────────────────────────
function ContendersHero({ tokens }: { tokens: TokenData[] }) {
  const active = tokens.filter(t => !t.graduated).sort((a, b) => b.milestone - a.milestone)
  const featured = active[0]
  const leaderboard = active.slice(0, 5)

  if (!featured) return null

  return (
    <div className="home-featured" style={{ display: 'grid', gap: 12, marginBottom: 16 }}>
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 18, position: 'relative', overflow: 'hidden', boxShadow: 'var(--glass-shadow)', backdropFilter: 'blur(16px) saturate(1.25)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>Contenders</div>
            <div style={{ fontSize: 11, color: 'var(--text-faint)' }}>
              {featured.milestone >= 80 ? 'Almost graduating' : 'Closest to graduation'}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
          <TokenAvatar token={featured} size={48} />
          <div>
            <div className="pv-display" style={{ fontSize: 28, fontWeight: 750, color: 'var(--text-primary)' }}>${featured.symbol}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
              <span>{featured.name}</span><SafetyBadges token={featured} />
            </div>
          </div>
          <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
            <div className="pv-display" style={{ fontSize: 23, fontWeight: 750 }}>{fmtPls(featured.marketCap)}</div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>Market cap</div>
          </div>
        </div>

        {/* MiniChart only renders for the single featured token */}
        <MiniChart address={featured.address} color="#D946EF" />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
          <div>
            <div style={{ fontSize: 10, color: 'var(--text-faint)', marginBottom: 3 }}>Price</div>
            <div style={{ fontSize: 14, fontWeight: 800 }}>{featured.price > 0 ? featured.price.toFixed(6) : '—'}</div>
            <div style={{ fontSize: 9, color: 'var(--text-faint)' }}>PLS</div>
          </div>
          <div>
            {/* FIXED: Volume shown as — since we don't fetch it on homepage anymore */}
            <div style={{ fontSize: 10, color: 'var(--text-faint)', marginBottom: 3 }}>Volume</div>
            <div style={{ fontSize: 14, fontWeight: 800 }}>—</div>
            <div style={{ fontSize: 9, color: 'var(--text-faint)' }}>See token page</div>
          </div>
          <div>
            <div style={{ fontSize: 10, color: 'var(--text-faint)', marginBottom: 3 }}>Bonding</div>
            <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--accent)' }}>{featured.milestone}%</div>
            <div style={{ fontSize: 9, color: 'var(--text-faint)' }}>to graduation</div>
          </div>
        </div>
      </div>

      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden', boxShadow: 'var(--glass-shadow)', backdropFilter: 'blur(16px) saturate(1.25)' }}>
        <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)' }}>Contenders</span>
          <span className="pv-mono" style={{ fontSize: 10, color: 'var(--text-faint)' }}>Closest to graduation</span>
        </div>
        {leaderboard.map((t, i) => (
          <a key={t.address} href={`/token/${t.address}`} style={{ textDecoration: 'none' }}>
            <div
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 16px', borderBottom: i < leaderboard.length - 1 ? '1px solid var(--border-subtle)' : 'none', transition: 'background 0.1s' }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-item-hover)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-faint)', width: 14, textAlign: 'center' }}>{i + 1}</span>
              <TokenAvatar token={t} size={32} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)' }}>{t.symbol}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="pv-mono" style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)' }}>{fmtPls(t.marketCap)}</div>
                <div style={{ fontSize: 9, color: t.milestone >= 80 ? '#F5A623' : 'var(--text-faint)', marginTop: 2 }}>{t.milestone}% bonded</div>
              </div>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--text-faint)" strokeWidth="2.5" strokeLinecap="round">
                <path d="M7 17L17 7M17 7H7M17 7v10"/>
              </svg>
            </div>
          </a>
        ))}
        {leaderboard.length === 0 && (
          <div style={{ padding: '32px 16px', textAlign: 'center', fontSize: 12, color: 'var(--text-faint)' }}>No active tokens yet</div>
        )}
      </div>
    </div>
  )
}

function TopByMcap({ tokens }: { tokens: TokenData[] }) {
  const top = [...tokens].sort((a, b) => b.marketCap - a.marketCap).slice(0, 4)
  if (top.length === 0) return null

  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>Top by market cap</div>
      <div className="home-top-grid" style={{ display: 'grid', gap: 8 }}>
        {top.map(t => (
          <a key={t.address} href={`/token/${t.address}`} style={{ textDecoration: 'none' }}>
            <div
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden', transition: 'border-color 0.15s, transform 0.15s', boxShadow: 'var(--glass-shadow)', backdropFilter: 'blur(16px) saturate(1.25)' }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--border-hover)')}
              onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
            >
              <div style={{ width: '100%', aspectRatio: '16/9', background: 'linear-gradient(135deg,#110f23,#1a1133)', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {t.imgSrc
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={t.imgSrc} alt={t.symbol} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <span style={{ fontSize: 32, fontWeight: 900, color: 'rgba(255,255,255,0.07)' }}>{t.symbol.slice(0, 3)}</span>
                }
                <div style={{ position: 'absolute', top: 7, left: 7, background: 'var(--overlay-dark)', backdropFilter: 'blur(4px)', borderRadius: 3, padding: '2px 6px', fontSize: 9, fontWeight: 700, color: t.graduated ? 'var(--green)' : 'var(--text-muted)' }}>
                  {t.graduated ? 'GRAD' : 'V2'}
                </div>
              </div>
              <div style={{ padding: '10px 12px 12px' }}>
                <div style={{ display: 'flex', gap: 5, alignItems: 'baseline', marginBottom: 2 }}>
                  <span className="pv-display" style={{ fontSize: 12, fontWeight: 750, color: 'var(--accent)' }}>${t.symbol}</span>
                  <span style={{ fontSize: 10, color: 'var(--text-faint)' }}>{t.name}</span>
                </div>
                <div className="pv-display" style={{ fontSize: 19, fontWeight: 750, color: 'var(--text-primary)', marginBottom: 6 }}>{fmtPls(t.marketCap)}</div>
                {(t.antiSnipe || t.walletCap) && <div style={{ marginBottom: 7 }}><SafetyBadges token={t} compact /></div>}
                {/* FIXED: Volume removed from card since we don't fetch it anymore */}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-faint)' }}>
                  <span>{(t.reservePLS).toFixed(0)} PLS liq</span>
                  <span>{t.milestone}% bonded</span>
                </div>
                <div style={{ marginTop: 8, height: 2, background: 'var(--bg-subtle)', borderRadius: 1, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: t.milestone + '%', background: t.graduated ? 'var(--green)' : 'var(--accent-gradient)', borderRadius: 1 }} />
                </div>
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}

type TabKey = 'trending' | 'new' | 'graduated'

function TokenListSection({ tokens }: { tokens: TokenData[] }) {
  const [tab, setTab] = useState<TabKey>('new')
  const [sortBy, setSortBy] = useState<'last_trade' | 'mcap' | 'volume'>('last_trade')
  const [view, setView] = useState<'grid' | 'list'>('grid')

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'trending', label: 'Trending' },
    { key: 'new',      label: 'New' },
    { key: 'graduated',label: 'Graduated' },
  ]

  // FIXED: 'trending' tab now shows by mcap since volume is always 0 at load
  const filtered = tokens
    .filter(t => {
      if (tab === 'graduated') return t.graduated
      if (tab === 'new') return !t.graduated
      if (tab === 'trending') return !t.graduated
      return true
    })
    .sort((a, b) => {
      if (sortBy === 'mcap' || tab === 'trending') return b.marketCap - a.marketCap
      if (sortBy === 'volume') return b.volume - a.volume
      return b.createdAt - a.createdAt
    })

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ display: 'flex', gap: 2 }}>
          {tabs.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              style={{ background: tab === t.key ? 'var(--accent-gradient)' : 'transparent', border: '1px solid ' + (tab === t.key ? 'transparent' : 'var(--border)'), borderRadius: 999, cursor: 'pointer', padding: '6px 14px', fontSize: 13, fontWeight: tab === t.key ? 750 : 550, color: tab === t.key ? '#fff' : 'var(--text-faint)', fontFamily: 'var(--font-inter), Inter, sans-serif', boxShadow: tab === t.key ? '0 8px 24px rgba(192,38,211,.24)' : 'none', transition: 'all 0.13s', display: 'flex', alignItems: 'center', gap: 5 }}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <select value={sortBy} onChange={e => setSortBy(e.target.value as any)}
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-muted)', borderRadius: 6, padding: '5px 10px', fontSize: 11, fontFamily: 'var(--font-inter), Inter, sans-serif', cursor: 'pointer', outline: 'none' }}
          >
            <option value="last_trade">Newest</option>
            <option value="mcap">Market cap</option>
            <option value="volume">Volume</option>
          </select>
          <div style={{ display: 'flex', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 6, overflow: 'hidden' }}>
            {(['grid', 'list'] as const).map(v => (
              <button key={v} onClick={() => setView(v)}
                style={{ background: view === v ? 'var(--accent-bg)' : 'transparent', border: 'none', color: view === v ? 'var(--accent)' : 'var(--text-faint)', padding: '5px 9px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
              >
                {v === 'grid'
                  ? <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
                  : <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
                }
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, padding: '48px 20px', textAlign: 'center' }}>
          <div style={{ fontSize: 13, color: 'var(--text-faint)', marginBottom: 12 }}>
            {tab === 'graduated' ? 'No graduated tokens yet' : tab === 'trending' ? 'No trending tokens yet' : 'No tokens yet'}
          </div>
          {tab !== 'graduated' && (
            <a href="/create" style={{ background: 'var(--accent-gradient)', color: '#fff', borderRadius: 8, padding: '10px 20px', fontSize: 13, fontWeight: 750, textDecoration: 'none', boxShadow: '0 8px 24px rgba(192,38,211,.26)' }}>+ Create first token</a>
          )}
        </div>
      ) : view === 'grid' ? (
        <div className="home-token-grid" style={{ display: 'grid', gap: 8 }}>
          {filtered.map(t => <GridCard key={t.address} token={t} />)}
        </div>
      ) : (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden' }}>
          {filtered.map((t, i) => <ListRow key={t.address} token={t} last={i === filtered.length - 1} />)}
        </div>
      )}
    </div>
  )
}

function GridCard({ token: t }: { token: TokenData }) {
  return (
    <a href={`/token/${t.address}`} style={{ textDecoration: 'none' }}>
      <div
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden', transition: 'border-color 0.15s', cursor: 'pointer', boxShadow: 'var(--glass-shadow)', backdropFilter: 'blur(16px) saturate(1.25)' }}
        onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--border-hover)')}
        onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
      >
        <div style={{ width: '100%', aspectRatio: '1', background: 'linear-gradient(160deg,#1b0b38,#2a1452,#160a2e)', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {t.imgSrc
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={t.imgSrc} alt={t.symbol} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.9 }} />
            : <span style={{ fontSize: 48, fontWeight: 900, letterSpacing: -2, color: 'rgba(255,255,255,0.07)', userSelect: 'none' }}>{t.symbol}</span>
          }
          <div style={{ position: 'absolute', top: 7, left: 7, background: 'var(--overlay-dark)', backdropFilter: 'blur(4px)', borderRadius: 3, padding: '2px 6px', fontSize: 9, fontWeight: 700, color: 'var(--text-muted)', zIndex: 1 }}>
            {t.graduated ? 'GRAD' : 'V2'}
          </div>
          {(t.antiSnipe || t.walletCap) && (
            <div style={{ position: 'absolute', top: 7, right: 7, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4, zIndex: 1 }}>
              <SafetyBadges token={t} compact />
            </div>
          )}
          <div className="pv-mono" style={{ position: 'absolute', bottom: 7, left: 7, background: 'var(--overlay-dark)', backdropFilter: 'blur(6px)', borderRadius: 999, padding: '2px 7px', fontSize: 9, color: '#fff', zIndex: 1 }}>
            {t.milestone}% bonded
          </div>
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, background: 'rgba(255,255,255,0.05)', zIndex: 1 }}>
            <div style={{ height: '100%', width: t.milestone + '%', background: t.graduated ? 'var(--green)' : 'var(--accent-gradient)' }} />
          </div>
        </div>
        <div style={{ padding: '9px 11px 11px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={{ fontSize: 10, color: 'var(--text-faint)' }}>{t.name}</span>
            <span style={{ fontSize: 9, color: 'var(--text-faint)' }}>MC</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span className="pv-display" style={{ fontSize: 16, fontWeight: 750, color: 'var(--text-primary)' }}>${t.symbol}</span>
            <span className="pv-mono" style={{ fontSize: 12.5, fontWeight: 750, color: 'var(--text-primary)' }}>{fmtPls(t.marketCap)}</span>
          </div>
          <div style={{ fontSize: 9, color: 'var(--text-faint)', marginTop: 4 }}>{t.creator.slice(0, 6)}...{t.creator.slice(-4)}</div>
        </div>
      </div>
    </a>
  )
}

function ListRow({ token: t, last }: { token: TokenData; last: boolean }) {
  return (
    <a href={`/token/${t.address}`} style={{ textDecoration: 'none' }}>
      <div
        style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', borderBottom: last ? 'none' : '1px solid var(--border-subtle)', transition: 'background 0.1s' }}
        onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-item-hover)')}
        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
      >
        <TokenAvatar token={t} size={36} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
            <span>{t.name} <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>${t.symbol}</span></span>
            <SafetyBadges token={t} compact />
          </div>
          <div style={{ fontSize: 10, color: 'var(--text-faint)', fontFamily: 'var(--font-mono), monospace' }}>{t.address.slice(0, 10)}...{t.address.slice(-6)}</div>
        </div>
        <div style={{ textAlign: 'right', minWidth: 80 }}>
          <div className="pv-mono" style={{ fontSize: 12.5, fontWeight: 750, color: 'var(--text-primary)' }}>{fmtPls(t.marketCap)}</div>
          <div style={{ fontSize: 10, color: 'var(--text-faint)' }}>mcap</div>
        </div>
        {/* FIXED: Volume column removed from list row — always was 0 anyway */}
        <div style={{ textAlign: 'right', minWidth: 70 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: t.graduated ? 'var(--green)' : 'var(--accent)' }}>{t.milestone}%</div>
          <div style={{ fontSize: 10, color: 'var(--text-faint)' }}>bonded</div>
        </div>
        <div style={{ width: 32, height: 32, borderRadius: 6, background: t.graduated ? 'rgba(23,201,116,0.08)' : 'var(--accent-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={t.graduated ? 'var(--green)' : 'var(--accent)'} strokeWidth="2.5" strokeLinecap="round">
            <path d="M7 17L17 7M17 7H7M17 7v10"/>
          </svg>
        </div>
      </div>
    </a>
  )
}

// ─── main page ────────────────────────────────────────────────────────────────
const PAGE_SIZE = 20

export default function Home() {
  const client = usePublicClient()
  const { data: firstPage, error: listError } = useReadContract({
    address: BONDING_CURVE_ADDRESS,
    abi: BONDING_CURVE_ABI,
    functionName: 'getTokensPaginated',
    args: [BigInt(0), BigInt(PAGE_SIZE)],
  })
  const { data: totalTokens } = useReadContract({
    address: BONDING_CURVE_ADDRESS,
    abi: BONDING_CURVE_ABI,
    functionName: 'totalTokens',
  })
  const [extraPages, setExtraPages] = useState<`0x${string}`[]>([])
  const [loadingMore, setLoadingMore] = useState(false)
  const [loadMoreError, setLoadMoreError] = useState('')

  const addresses = [...(firstPage ?? []), ...extraPages]
  const { tokens, loading: tokensLoading } = useAllTokens(addresses)
  const loading = tokensLoading && !listError
  const total = totalTokens !== undefined ? Number(totalTokens) : undefined
  const hasMore = total !== undefined
    ? addresses.length < total
    : (firstPage?.length ?? 0) >= PAGE_SIZE && extraPages.length % PAGE_SIZE === 0 && addresses.length > 0

  async function loadMore() {
    if (!client || loadingMore) return
    setLoadingMore(true)
    setLoadMoreError('')
    try {
      const next = await client.readContract({
        address: BONDING_CURVE_ADDRESS,
        abi: BONDING_CURVE_ABI,
        functionName: 'getTokensPaginated',
        args: [BigInt(addresses.length), BigInt(PAGE_SIZE)],
      }) as readonly `0x${string}`[]
      setExtraPages(prev => {
        const seen = new Set([...(firstPage ?? []), ...prev].map(a => a.toLowerCase()))
        return [...prev, ...next.filter(a => !seen.has(a.toLowerCase()))]
      })
    } catch {
      setLoadMoreError('Could not load more tokens. Please try again.')
    } finally {
      setLoadingMore(false)
    }
  }
  return (
    <main style={{ background: 'transparent', minHeight: '100vh', color: 'var(--text-primary)', fontFamily: 'var(--font-inter), Inter, sans-serif' }}>
      <style>{`
        .home-featured { grid-template-columns: minmax(0, 1fr) 300px; }
        .home-top-grid, .home-token-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
        @media (max-width: 900px) {
          .home-featured { grid-template-columns: 1fr; }
          .home-top-grid, .home-token-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        @media (max-width: 520px) {
          .home-top-grid, .home-token-grid { grid-template-columns: 1fr; }
        }
      `}</style>
      <Navbar />
      <div style={{ maxWidth: 1260, margin: '0 auto', padding: '20px 20px 40px' }}>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300, gap: 10, color: 'var(--text-faint)', fontSize: 13 }}>
            <div style={{ width: 16, height: 16, border: '2px solid var(--accent-bg)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
            Loading tokens...
          </div>
        ) : listError ? (
          <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-faint)', fontSize: 13 }}>
            Failed to load tokens: {listError.message}
          </div>
        ) : tokens.length === 0 ? (
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: '56px 20px', textAlign: 'center', boxShadow: 'var(--glass-shadow)', backdropFilter: 'blur(16px) saturate(1.25)' }}>
            <div style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 14 }}>No tokens launched yet</div>
            <a href="/create" style={{ background: 'var(--accent-gradient)', color: '#fff', borderRadius: 8, padding: '10px 20px', fontSize: 13, fontWeight: 750, textDecoration: 'none', boxShadow: '0 8px 24px rgba(192,38,211,.26)' }}>Launch the first token</a>
            <div className="pv-mono" style={{ marginTop: 18, fontSize: 10.5, color: 'var(--text-faint)' }}>
              Supply 1B · Fee 1% · Anti-snipe 30s · Max wallet 2%
            </div>
          </div>
        ) : (
          <>
            <ContendersHero tokens={tokens} />
            <TopByMcap tokens={tokens} />
            <TokenListSection tokens={tokens} />
            {(hasMore || loadMoreError) && (
              <div style={{ textAlign: 'center', marginTop: 20 }}>
                {loadMoreError && (
                  <div style={{ fontSize: 12.5, color: 'var(--danger)', marginBottom: 10 }}>{loadMoreError}</div>
                )}
                {hasMore && (
                  <button onClick={loadMore} disabled={loadingMore}
                    style={{ background: 'var(--bg-card)', border: '1px solid var(--border-strong)', color: 'var(--text-primary)', borderRadius: 9, padding: '10px 22px', fontSize: 13.5, fontWeight: 700, cursor: loadingMore ? 'wait' : 'pointer', fontFamily: 'var(--font-inter), Inter, sans-serif', opacity: loadingMore ? 0.6 : 1 }}>
                    {loadingMore ? 'Loading…' : 'Load more tokens'}
                  </button>
                )}
                <div className="pv-mono" style={{ marginTop: 10, fontSize: 11, color: 'var(--text-faint)' }}>
                  Showing {tokens.length}{total !== undefined ? ` of ${total}` : ''} tokens
                </div>
              </div>
            )}
          </>
        )}
      </div>
      <Footer />
    </main>
  )
}
