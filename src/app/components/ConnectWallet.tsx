'use client'

import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { useConnect } from 'wagmi'
import { walletConnectEnabled, pulsechain } from '@/config/wagmi'

// Connect Wallet modal modeled on the Reown AppKit experience:
// narrow card, wallet list with INSTALLED badges (detected through
// EIP-6963 connectors wagmi discovers), WalletConnect QR first,
// search, and a Terms / Privacy footer. Custom-built so it also
// works with no WalletConnect Project ID configured.

type WalletDef = {
  name: string
  match: string[] // substrings matched against connector id/name
  installUrl: string
  icon: string // official wallet logo, stored locally in public/wallets/
  fullBleed?: boolean // logo already carries its own background
  featured?: boolean
}

// Only wallets that can add/use the PulseChain custom network are
// listed, so users are never offered a wallet that cannot work here.
// Binance Wallet and TronLink cannot use PulseChain and are excluded
// even when detected as installed.
const EXCLUDED = ['binance', 'tronlink', 'tron']

const WALLETS: WalletDef[] = [
  { name: 'MetaMask', match: ['metamask'], installUrl: 'https://metamask.io/download/', icon: '/wallets/metamask.svg', featured: true },
  { name: 'Rabby Wallet', match: ['rabby'], installUrl: 'https://rabby.io/', icon: '/wallets/rabby.png' },
  { name: 'Trust Wallet', match: ['trust'], installUrl: 'https://trustwallet.com/download', icon: '/wallets/trust.png' },
  { name: 'OKX Wallet', match: ['okx', 'okex'], installUrl: 'https://www.okx.com/web3', icon: '/wallets/okx.png', fullBleed: true },
  { name: 'Phantom', match: ['phantom'], installUrl: 'https://phantom.com/download', icon: '/wallets/phantom.svg' },
  { name: 'Rainbow', match: ['rainbow'], installUrl: 'https://rainbow.me/', icon: '/wallets/rainbow.png', fullBleed: true },
  { name: 'TokenPocket', match: ['tokenpocket'], installUrl: 'https://www.tokenpocket.pro/en/download/app', icon: '/wallets/tokenpocket.png', fullBleed: true },
]

const CSS = `
.cw-overlay{position:fixed;inset:0;z-index:10000;background:rgba(4,2,10,.66);backdrop-filter:blur(10px) saturate(1.2);display:flex;align-items:center;justify-content:center;padding:16px;animation:cw-fade .16s ease}
@keyframes cw-fade{from{opacity:0}to{opacity:1}}
@keyframes cw-pop{from{opacity:0;transform:translateY(8px) scale(.985)}to{opacity:1;transform:none}}
.cw-card{width:100%;max-width:348px;max-height:min(90dvh,720px);display:flex;flex-direction:column;background:linear-gradient(180deg,rgba(26,15,48,.98),rgba(12,7,26,.98));border:1px solid var(--accent-border);border-radius:24px;box-shadow:0 32px 90px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.05);color:var(--text-primary);font-family:var(--font-inter),Inter,sans-serif;animation:cw-pop .18s ease;overflow:hidden}
.cw-head{flex:none;position:relative;display:flex;align-items:center;justify-content:center;padding:18px 52px 12px}
.cw-title{font-size:16.5px;font-weight:750;letter-spacing:-.01em;text-align:center}
.cw-iconbtn{position:absolute;top:12px;width:32px;height:32px;border-radius:999px;border:1px solid var(--border);background:var(--bg-subtle);color:var(--text-muted);cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:15px;line-height:1;transition:background .14s,color .14s}
.cw-iconbtn:hover{background:var(--bg-item-hover);color:var(--text-primary)}
.cw-list{flex:1;min-height:0;overflow-y:auto;padding:6px 12px 10px;scrollbar-width:thin}
.cw-row{display:flex;width:100%;align-items:center;gap:12px;padding:10px;border:none;border-radius:16px;background:transparent;color:var(--text-primary);cursor:pointer;text-align:left;transition:background .13s}
.cw-row:hover:not(:disabled){background:var(--bg-item-hover)}
.cw-row:disabled{opacity:.55;cursor:default}
.cw-tile{width:40px;height:40px;flex:none;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:17px;font-weight:800;color:#fff;overflow:hidden;background:rgba(255,255,255,.06);border:1px solid var(--border)}
.cw-tile img{width:100%;height:100%;object-fit:contain;padding:5px;box-sizing:border-box}
.cw-tile.full img{padding:0;object-fit:cover}
.cw-row.featured{background:var(--accent-bg);border:1px solid var(--accent-border)}
.cw-row.featured:hover:not(:disabled){background:var(--bg-item-hover)}
.cw-name{flex:1;min-width:0;font-size:14.5px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cw-badge{flex:none;font-size:9px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;padding:3px 7px;border-radius:999px;border:1px solid var(--border-strong);color:var(--text-muted)}
.cw-badge.green{color:var(--green);border-color:rgba(34,201,138,.4);background:rgba(34,201,138,.1)}
.cw-badge.qr{color:#d8b4fe;border-color:var(--accent-border);background:var(--accent-bg)}
.cw-chev{flex:none;color:var(--text-faint);font-size:17px;line-height:1}
.cw-search{width:100%;margin:2px 0 8px;padding:11px 14px;border-radius:14px;border:1px solid var(--border-strong);background:var(--bg-input);color:var(--text-primary);font-size:14px;outline:none}
.cw-search:focus{border-color:var(--accent-border)}
.cw-note{margin:2px 4px 8px;font-size:12px;line-height:1.55;color:var(--text-muted)}
.cw-error{margin:2px 4px 8px;font-size:12px;line-height:1.55;color:var(--danger)}
.cw-foot{flex:none;padding:12px 16px 16px;border-top:1px solid var(--border-subtle);text-align:center}
.cw-legal{font-size:11.5px;color:var(--text-faint)}
.cw-legal a{color:var(--text-muted);text-decoration:none}
.cw-legal a:hover{color:var(--text-primary);text-decoration:underline}
.cw-pill{display:inline-flex;margin-top:10px;padding:4px 12px;border-radius:999px;border:1px solid var(--border);background:var(--bg-subtle);font-size:10.5px;font-weight:700;letter-spacing:.04em;color:var(--text-muted)}
.cw-spin{width:15px;height:15px;flex:none;border-radius:999px;border:2px solid var(--border-strong);border-top-color:var(--accent);animation:spin .7s linear infinite}
`

export default function ConnectWallet({
  className,
  style,
  label = 'Connect wallet',
}: {
  className?: string
  style?: React.CSSProperties
  label?: string
}) {
  const { connect, connectors, isPending, error, reset } = useConnect()
  const [open, setOpen] = useState(false)
  const [searching, setSearching] = useState(false)
  const [query, setQuery] = useState('')
  const [help, setHelp] = useState(false)
  const [pendingUid, setPendingUid] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('keydown', key)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', key)
      document.body.style.overflow = prev
    }
  }, [open])

  useEffect(() => { if (!isPending) setPendingUid(null) }, [isPending])

  const wcConnector = connectors.find(c => c.id === 'walletConnect')
  const injected = connectors.filter(c => c.id !== 'walletConnect')

  // Map each known wallet to a discovered EIP-6963 connector, if present.
  const rows = useMemo(() => WALLETS.map(w => {
    const connector = injected.find(c => {
      const hay = `${c.id} ${c.name}`.toLowerCase()
      return w.match.some(m => hay.includes(m))
    })
    return { ...w, connector }
  }), [connectors]) // eslint-disable-line react-hooks/exhaustive-deps

  const matchedUids = new Set(rows.map(r => r.connector?.uid).filter(Boolean))
  // Other detected EVM wallets that can use custom networks are shown;
  // known non-PulseChain wallets (Binance, TronLink) never are.
  const otherInjected = injected.filter(c => {
    if (matchedUids.has(c.uid)) return false
    const hay = `${c.id} ${c.name}`.toLowerCase()
    return !EXCLUDED.some(x => hay.includes(x))
  })

  const pick = (connector: (typeof connectors)[number]) => {
    reset()
    setPendingUid(connector.uid)
    // chainId makes wagmi ask the wallet to add/switch to PulseChain
    // (Chain ID 369) as part of connecting.
    connect({ connector, chainId: pulsechain.id }, { onSuccess: () => setOpen(false) })
  }

  const pickWallet = (row: (typeof rows)[number]) => {
    if (row.connector) return pick(row.connector)
    // Not installed: WalletConnect QR covers most of these on mobile;
    // otherwise send the user to the official install page.
    if (wcConnector) return pick(wcConnector)
    window.open(row.installUrl, '_blank', 'noopener,noreferrer')
  }

  const q = query.trim().toLowerCase()
  const visibleRows = q ? rows.filter(r => r.name.toLowerCase().includes(q)) : rows
  const showWc = !q || 'walletconnect'.includes(q)
  const visibleOther = q
    ? otherInjected.filter(c => c.name.toLowerCase().includes(q))
    : otherInjected

  return (
    <>
      <button className={className} style={style} disabled={isPending}
        onClick={() => { setOpen(true); setHelp(false); setSearching(false); setQuery('') }}>
        {isPending ? 'Connecting…' : label}
      </button>
      {open && typeof document !== 'undefined' && createPortal(
        <div className="cw-overlay" onClick={() => setOpen(false)}>
          <style>{CSS}</style>
          <div className="cw-card" role="dialog" aria-modal="true" aria-label="Connect Wallet"
            onClick={e => e.stopPropagation()}>
            <div className="cw-head">
              <button className="cw-iconbtn" style={{ left: 12 }} aria-label="What is a wallet?"
                onClick={() => setHelp(h => !h)}>?</button>
              <div className="cw-title">Connect Wallet</div>
              <button className="cw-iconbtn" style={{ right: 12 }} aria-label="Close"
                onClick={() => setOpen(false)}>×</button>
            </div>

            <div className="cw-list">
              {help && (
                <p className="cw-note">
                  A wallet holds your PLS and tokens and signs transactions for you.
                  Port369 is non-custodial: it never sees your private keys or seed
                  phrase, and you approve every transaction in your own wallet.
                </p>
              )}
              {searching && (
                <input className="cw-search" autoFocus placeholder="Search wallet"
                  value={query} onChange={e => setQuery(e.target.value)} />
              )}
              {error && <p className="cw-error">{error.message.split('\n')[0]}</p>}

              {showWc && (
                <button className="cw-row" disabled={!wcConnector || isPending}
                  onClick={() => wcConnector && pick(wcConnector)}>
                  <span className="cw-tile"><img src="/wallets/walletconnect.png" alt="" /></span>
                  <span className="cw-name">WalletConnect</span>
                  {pendingUid === wcConnector?.uid
                    ? <span className="cw-spin" />
                    : <span className="cw-badge qr">{wcConnector ? 'QR code' : 'Unavailable'}</span>}
                  <span className="cw-chev">›</span>
                </button>
              )}
              {!walletConnectEnabled && !q && (
                <p className="cw-note">
                  WalletConnect QR is not configured yet — connect with a browser
                  wallet extension below.
                </p>
              )}

              {visibleRows.map(row => (
                <button key={row.name} className={'cw-row' + (row.featured ? ' featured' : '')} disabled={isPending}
                  onClick={() => pickWallet(row)}>
                  <span className={'cw-tile' + (row.fullBleed ? ' full' : '')}>
                    <img src={row.icon} alt="" />
                  </span>
                  <span className="cw-name">{row.name}</span>
                  {pendingUid === row.connector?.uid && row.connector
                    ? <span className="cw-spin" />
                    : row.connector
                      ? <span className="cw-badge green">Installed</span>
                      : null}
                  <span className="cw-chev">›</span>
                </button>
              ))}

              {visibleOther.map(c => (
                <button key={c.uid} className="cw-row" disabled={isPending}
                  onClick={() => pick(c)}>
                  <span className="cw-tile">
                    {c.icon
                      ? <img src={c.icon} alt="" />
                      : <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" /><path d="M3 5v14a2 2 0 0 0 2 2h16v-5" /><path d="M18 12a2 2 0 0 0 0 4h4v-4Z" /></svg>}
                  </span>
                  <span className="cw-name">{c.id === 'injected' ? 'Browser wallet' : c.name}</span>
                  {pendingUid === c.uid
                    ? <span className="cw-spin" />
                    : <span className="cw-badge green">Installed</span>}
                  <span className="cw-chev">›</span>
                </button>
              ))}

              {q && visibleRows.length === 0 && visibleOther.length === 0 && !showWc && (
                <p className="cw-note">No wallet matches “{query}”.</p>
              )}

              {!searching && (
                <button className="cw-row" onClick={() => setSearching(true)}>
                  <span className="cw-tile" style={{ background: 'var(--bg-subtle)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                  </span>
                  <span className="cw-name">Search Wallet</span>
                  <span className="cw-chev">›</span>
                </button>
              )}
            </div>

            <div className="cw-foot">
              <div className="cw-legal">
                <a href="/terms">Terms of Service</a>
                {' • '}
                <a href="/privacy">Privacy Policy</a>
              </div>
              <span className="cw-pill">Port369 · PulseChain 369</span>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  )
}
