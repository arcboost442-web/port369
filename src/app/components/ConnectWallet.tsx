'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { createPortal } from 'react-dom'
import { useAccount, useConnect } from 'wagmi'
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
@keyframes spin{to{transform:rotate(360deg)}}
.cw-qrwrap{display:flex;flex-direction:column;align-items:center;text-align:center;padding:8px 10px 14px}
.cw-qrbox{width:232px;height:232px;border-radius:18px;background:#fff;display:flex;align-items:center;justify-content:center;margin:10px 0 14px;overflow:hidden}
.cw-qrbox img{width:100%;height:100%;display:block}
.cw-qrtitle{font-size:15px;font-weight:700}
.cw-qrsub{font-size:12.5px;line-height:1.55;color:var(--text-muted);margin-top:6px;max-width:280px}
.cw-qrbtns{display:flex;gap:8px;margin-top:14px;flex-wrap:wrap;justify-content:center}
.cw-btn{padding:9px 16px;border-radius:999px;border:1px solid var(--border-strong);background:var(--bg-subtle);color:var(--text-primary);font-size:13px;font-weight:650;cursor:pointer}
.cw-btn:hover{background:var(--bg-item-hover)}
.cw-btn.primary{background:var(--accent-gradient);border-color:transparent;color:#fff}
.cw-back{align-self:flex-start;background:none;border:none;color:var(--text-muted);font-size:13px;font-weight:650;cursor:pointer;padding:2px 4px}
.cw-back:hover{color:var(--text-primary)}
`

// Raw provider/relay errors are never shown to users; map them to a
// short, honest message with a next step.
function friendlyError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err ?? '')
  const m = msg.toLowerCase()
  if (m.includes('publish') || m.includes('relay') || m.includes('websocket') || m.includes('socket'))
    return "WalletConnect couldn't reach its relay service. This can happen when the site domain isn't allowlisted for the WalletConnect project, or the relay is unreachable. Please try again in a moment, or connect with a browser wallet below."
  if (m.includes('reject') || m.includes('denied') || m.includes('cancel'))
    return 'The connection request was rejected in your wallet. You can try again whenever you are ready.'
  if (m.includes('timeout') || m.includes('timed out') || m.includes('expired'))
    return 'The connection request timed out. Please try again and approve it in your wallet.'
  if (m.includes('chain') || m.includes('network'))
    return 'Your wallet could not switch to PulseChain (Chain ID 369). Add PulseChain in your wallet, then try again.'
  return 'Something went wrong while connecting. Please try again, or use a browser wallet below.'
}

const QR_TIMEOUT_MS = 15000

// The modal itself. Mounted once globally (see providers.tsx) so it can
// be opened both while disconnected (Connect buttons) and while
// connected (dropdown "Change wallet") via the port369:open-connect event.
export function ConnectWalletModal() {
  const { connect, connectAsync, connectors, isPending, error, reset } = useConnect()
  const { connector: activeConnector, isConnected } = useAccount()
  const [open, setOpen] = useState(false)
  const [searching, setSearching] = useState(false)
  const [query, setQuery] = useState('')
  const [help, setHelp] = useState(false)
  const [pendingUid, setPendingUid] = useState<string | null>(null)
  const [view, setView] = useState<'list' | 'qr'>('list')
  const [qrUri, setQrUri] = useState<string | null>(null)
  const [qrImg, setQrImg] = useState<string | null>(null)
  const [wcError, setWcError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const attemptRef = useRef(0)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const providerRef = useRef<{ disconnect: () => Promise<void> } | null>(null)

  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { attemptRef.current += 1; providerRef.current?.disconnect().catch(() => {}); setView('list'); setOpen(false) } }
    document.addEventListener('keydown', key)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', key)
      document.body.style.overflow = prev
    }
  }, [open])

  useEffect(() => { if (!isPending) setPendingUid(null) }, [isPending])

  // Allow other UI (e.g. dropdown "Change wallet") to open this modal.
  useEffect(() => {
    const handler = () => { setOpen(true); setHelp(false); setSearching(false); setQuery(''); setView('list') }
    window.addEventListener('port369:open-connect', handler)
    return () => window.removeEventListener('port369:open-connect', handler)
  }, [])

  useEffect(() => {
    if (!qrUri) { setQrImg(null); return }
    let live = true
    QRCode.toDataURL(qrUri, { width: 464, margin: 2 })
      .then(url => { if (live) setQrImg(url) })
      .catch(() => { if (live) setQrImg(null) })
    return () => { live = false }
  }, [qrUri])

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

  const clearTimer = () => {
    if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null }
  }

  const cancelWc = () => {
    attemptRef.current += 1
    clearTimer()
    providerRef.current?.disconnect().catch(() => {})
    providerRef.current = null
    setQrUri(null)
    setWcError(null)
    setCopied(false)
    reset()
  }

  const closeModal = () => {
    if (view === 'qr') cancelWc()
    setView('list')
    setOpen(false)
  }

  const pick = (connector: (typeof connectors)[number]) => {
    reset()
    setPendingUid(connector.uid)
    // chainId makes wagmi ask the wallet to add/switch to PulseChain
    // (Chain ID 369) as part of connecting.
    connect({ connector, chainId: pulsechain.id }, { onSuccess: () => setOpen(false) })
  }

  // WalletConnect with our own QR panel: listen for the provider's
  // display_uri and render it inside this modal (Argus-style), with a
  // hard timeout so a relay/allowlist failure never spins forever.
  const pickWalletConnect = async () => {
    if (!wcConnector) return
    const attempt = ++attemptRef.current
    reset()
    setView('qr')
    setQrUri(null)
    setWcError(null)
    setCopied(false)
    setPendingUid(wcConnector.uid)
    clearTimer()
    timerRef.current = setTimeout(() => {
      if (attemptRef.current !== attempt) return
      attemptRef.current += 1
      providerRef.current?.disconnect().catch(() => {})
      providerRef.current = null
      setWcError("WalletConnect didn't respond within 15 seconds. The relay may be unreachable, or this site's domain may not be allowlisted for the WalletConnect project yet. Please try again, or connect with a browser wallet.")
      reset()
    }, QR_TIMEOUT_MS)
    try {
      const provider = await wcConnector.getProvider() as {
        on: (e: string, fn: (uri: string) => void) => void
        removeListener: (e: string, fn: (uri: string) => void) => void
        disconnect: () => Promise<void>
      }
      if (attemptRef.current !== attempt) return
      providerRef.current = provider
      const onUri = (uri: string) => {
        if (attemptRef.current !== attempt) return
        clearTimer()
        setQrUri(uri)
      }
      provider.on('display_uri', onUri)
      try {
        await connectAsync({ connector: wcConnector, chainId: pulsechain.id })
        if (attemptRef.current !== attempt) return
        clearTimer()
        setView('list')
        setQrUri(null)
        setOpen(false)
      } finally {
        provider.removeListener('display_uri', onUri)
      }
    } catch (err) {
      if (attemptRef.current !== attempt) return
      clearTimer()
      setQrUri(null)
      setWcError(friendlyError(err))
      reset()
    }
  }

  const pickWallet = (row: (typeof rows)[number]) => {
    if (row.connector) return pick(row.connector)
    // Not installed: WalletConnect QR covers most of these on mobile;
    // otherwise send the user to the official install page.
    if (wcConnector) return void pickWalletConnect()
    window.open(row.installUrl, '_blank', 'noopener,noreferrer')
  }

  const q = query.trim().toLowerCase()
  const visibleRows = q ? rows.filter(r => r.name.toLowerCase().includes(q)) : rows
  const showWc = !q || 'walletconnect'.includes(q)
  const visibleOther = q
    ? otherInjected.filter(c => c.name.toLowerCase().includes(q))
    : otherInjected

  if (!open || typeof document === 'undefined') return null
  return createPortal(
        <div className="cw-overlay" onClick={closeModal}>
          <style>{CSS}</style>
          <div className="cw-card" role="dialog" aria-modal="true" aria-label="Connect Wallet"
            onClick={e => e.stopPropagation()}>
            <div className="cw-head">
              <button className="cw-iconbtn" style={{ left: 12 }} aria-label="What is a wallet?"
                onClick={() => setHelp(h => !h)}>?</button>
              <div className="cw-title">Connect Wallet</div>
              <button className="cw-iconbtn" style={{ right: 12 }} aria-label="Close"
                onClick={closeModal}>×</button>
            </div>

            <div className="cw-list">
              {view === 'qr' ? (
                <div className="cw-qrwrap">
                  <button className="cw-back" onClick={() => { cancelWc(); setView('list') }}>‹ All wallets</button>
                  <div className="cw-qrtitle">Scan with your wallet</div>
                  <p className="cw-qrsub">
                    Open a WalletConnect-compatible wallet on your phone and scan
                    this code to connect to PulseChain.
                  </p>
                  <div className="cw-qrbox">
                    {qrImg
                      ? <img src={qrImg} alt="WalletConnect QR code" />
                      : wcError
                        ? <span style={{ fontSize: 26, color: 'var(--danger)' }}>!</span>
                        : <span className="cw-spin" style={{ width: 28, height: 28 }} />}
                  </div>
                  {wcError
                    ? <p className="cw-error" style={{ textAlign: 'center' }}>{wcError}</p>
                    : <p className="cw-note" style={{ textAlign: 'center' }}>
                        {qrUri ? 'Waiting for approval in your wallet…' : 'Preparing QR code…'}
                      </p>}
                  <div className="cw-qrbtns">
                    {wcError
                      ? <button className="cw-btn primary" onClick={() => void pickWalletConnect()}>Try again</button>
                      : qrUri && (
                          <button className="cw-btn" onClick={() => {
                            navigator.clipboard?.writeText(qrUri).then(() => setCopied(true)).catch(() => {})
                          }}>{copied ? 'Link copied' : 'Copy link'}</button>
                        )}
                    <button className="cw-btn" onClick={() => { cancelWc(); setView('list') }}>
                      {wcError ? 'Back to wallets' : 'Cancel'}
                    </button>
                  </div>
                </div>
              ) : (
              <>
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
              {error && view === 'list' && <p className="cw-error">{friendlyError(error)}</p>}

              {showWc && (
                <button className="cw-row" disabled={!wcConnector || isPending}
                  onClick={() => void pickWalletConnect()}>
                  <span className="cw-tile"><img src="/wallets/walletconnect.png" alt="" /></span>
                  <span className="cw-name">WalletConnect</span>
                  {pendingUid === wcConnector?.uid
                    ? <span className="cw-spin" />
                    : isConnected && wcConnector && wcConnector.uid === activeConnector?.uid
                      ? <span className="cw-badge qr">Connected</span>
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
                    : isConnected && row.connector && row.connector.uid === activeConnector?.uid
                      ? <span className="cw-badge qr">Connected</span>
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
                    : isConnected && c.uid === activeConnector?.uid
                      ? <span className="cw-badge qr">Connected</span>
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
              </>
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
  )
}

// Trigger button used in the navbar / token / create pages. The modal
// lives in providers.tsx; this only asks it to open.
export default function ConnectWallet({
  className,
  style,
  label = 'Connect wallet',
}: {
  className?: string
  style?: React.CSSProperties
  label?: string
}) {
  const { isPending } = useConnect()
  return (
    <button className={className} style={style} disabled={isPending}
      onClick={() => window.dispatchEvent(new Event('port369:open-connect'))}>
      {isPending ? 'Connecting…' : label}
    </button>
  )
}
