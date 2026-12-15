'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'next/navigation'
import {
  useAccount,
  useReadContract,
  usePublicClient,
  useWriteContract,
  useWaitForTransactionReceipt,
} from 'wagmi'
import { erc20Abi, formatUnits, parseUnits } from 'viem'
import { BONDING_CURVE_ADDRESS, BONDING_CURVE_ABI } from '@/config/contracts'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import ConnectWallet from '../../components/ConnectWallet'

const CSS = `
.tp{--bg:var(--bg-page);--bg2:var(--bg-card);--bg3:var(--bg-subtle);--bg4:var(--bg-item-hover);--border2:var(--border-strong);--border-focus:rgba(217,70,239,0.55);--text:var(--text-primary);--text2:var(--text-muted);--text3:var(--text-faint);--green-dim:rgba(23,201,116,0.12);--red:var(--danger);--red-dim:var(--danger-bg);--purple:var(--accent);--purple-dim:var(--accent-bg);--yellow:#F5A623;--r:6px;--r2:10px;--gutter:20px;font-family:var(--font-inter),Inter,sans-serif;background:transparent;color:var(--text);-webkit-font-smoothing:antialiased;min-height:100vh;font-size:14px;font-variant-numeric:tabular-nums;}
.tp *,.tp *::before,.tp *::after{box-sizing:border-box;margin:0;padding:0;}
.tp a{color:inherit;text-decoration:none;}
.tp input[type=number]::-webkit-outer-spin-button,.tp input[type=number]::-webkit-inner-spin-button{-webkit-appearance:none;margin:0;}
.tp input[type=number]{-moz-appearance:textfield;}

/* ── Token Header Bar ── */
.tp .tok-header-bar{border-bottom:1px solid var(--border);background:linear-gradient(135deg,var(--accent-bg),transparent 55%),var(--bg2);backdrop-filter:blur(16px) saturate(1.25);width:100%;}
.tp .tok-header-main{display:flex;align-items:center;gap:14px;padding:14px var(--gutter);}
.tp .tok-avatar{width:44px;height:44px;border-radius:11px;overflow:hidden;border:1px solid var(--border2);flex-shrink:0;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#2a1452,#160a2e);}
.tp .tok-avatar img{width:100%;height:100%;object-fit:cover;}
.tp .tok-avatar-fb{font-size:12px;font-weight:900;color:var(--text3);}
.tp .tok-name-col{display:flex;flex-direction:column;gap:3px;min-width:0;}
.tp .tok-name-row{display:flex;align-items:center;gap:8px;}
.tp .tok-sym{font-family:var(--font-display),var(--font-inter),sans-serif;font-size:24px;font-weight:750;letter-spacing:-.04em;color:var(--text);line-height:1.1;}
.tp .tok-v-badge{font-size:10px;font-weight:700;color:var(--purple);background:var(--purple-dim);border:1px solid rgba(168,85,247,.22);padding:2px 6px;border-radius:4px;}
.tp .tok-socials{display:flex;gap:6px;align-items:center;margin-left:4px;}
.tp .tok-soc{width:28px;height:28px;display:flex;align-items:center;justify-content:center;color:var(--text2);background:var(--bg3);border:1px solid var(--border);border-radius:7px;transition:all .13s;flex-shrink:0;}
.tp .tok-soc:hover{color:var(--text);border-color:var(--border2);background:var(--bg4);}
.tp .tok-soc svg{width:15px;height:15px;}
.tp .tok-fullname{font-size:12px;color:var(--text2);}
.tp .tok-mcap-col{margin-left:auto;text-align:right;flex-shrink:0;}
.tp .tok-mcap-top{display:flex;align-items:baseline;gap:5px;justify-content:flex-end;}
.tp .tok-mcap-val{font-family:var(--font-display),var(--font-inter),sans-serif;font-size:25px;font-weight:750;letter-spacing:-.04em;line-height:1.1;}
.tp .tok-mcap-lbl{font-size:11px;color:var(--text3);font-weight:600;}
.tp .tok-mcap-bot{display:flex;align-items:center;gap:8px;justify-content:flex-end;margin-top:3px;}
.tp .tok-chg{font-size:12px;font-weight:700;}
.tp .tok-chg.up{color:var(--green);}
.tp .tok-chg.dn{color:var(--red);}
.tp .tok-pair{display:flex;align-items:center;gap:5px;font-size:11px;color:var(--text3);}
.tp .tok-pair-ico{width:15px;height:15px;border-radius:50%;background:var(--purple-dim);border:1px solid rgba(168,85,247,.2);display:flex;align-items:center;justify-content:center;}

/* meta row */
.tp .tok-meta-row{display:flex;align-items:center;padding:0 var(--gutter);border-top:1px solid var(--border);overflow-x:auto;}
.tp .tok-meta-item{display:flex;align-items:center;gap:7px;padding:9px 18px 9px 0;font-size:11px;white-space:nowrap;flex-shrink:0;}
.tp .tok-meta-item+.tok-meta-item{border-left:1px solid var(--border);padding-left:18px;}
.tp .tok-meta-lbl{color:var(--text3);font-weight:500;}
.tp .tok-meta-val{color:var(--text2);font-weight:600;font-family:var(--font-mono),ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;}
.tp .tok-meta-val.plain{font-family:var(--font-inter),Inter,sans-serif;font-size:11px;}
.tp .tok-creator-wrap{display:flex;align-items:center;gap:7px;}
.tp .tok-creator-av{width:18px;height:18px;border-radius:5px;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:8px;font-weight:900;color:#fff;}
.tp .icobtn{width:20px;height:20px;display:inline-flex;align-items:center;justify-content:center;border-radius:4px;cursor:pointer;color:var(--text3);border:none;background:transparent;padding:0;transition:all .13s;flex-shrink:0;}
.tp .icobtn:hover{color:var(--text);background:var(--bg3);}
.tp .icobtn svg{width:12px;height:12px;}

/* ── Layout ── */
.tp .layout{display:grid;grid-template-columns:1fr 330px;gap:16px;padding:20px var(--gutter) 48px;align-items:start;}

/* ── Chart & stats ── */
.tp .token-desc{font-size:12px;color:var(--text2);line-height:1.6;margin-bottom:14px;max-width:720px;}
.tp .price-row{display:flex;align-items:baseline;gap:12px;margin-bottom:16px;flex-wrap:wrap;}
.tp .price-main{font-family:var(--font-display),var(--font-inter),sans-serif;font-size:34px;font-weight:750;letter-spacing:-.045em;line-height:1;}
.tp .price-unit{font-size:13px;color:var(--text2);font-weight:600;margin-left:6px;letter-spacing:0;}
.tp .price-ath{font-size:11px;color:var(--text3);}
.tp .chart-card{background:var(--bg2);border:1px solid var(--border);border-radius:14px;box-shadow:var(--glass-shadow);backdrop-filter:blur(16px) saturate(1.25);padding:16px;margin-bottom:12px;}
.tp .chart-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;flex-wrap:wrap;}
.tp .chart-title{font-size:10px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.08em;}
.tp .tf-group{display:flex;gap:4px;}
.tp .tf-btn{font-size:11px;font-weight:600;padding:4px 9px;border-radius:5px;cursor:pointer;color:var(--text3);border:1px solid transparent;background:transparent;font-family:var(--font-inter),Inter,sans-serif;transition:color .13s;}
.tp .tf-btn:hover{color:var(--text2);}
.tp .tf-btn.active{background:var(--bg3);color:var(--text);border-color:var(--border);}
.tp .chart-wrap{position:relative;overflow:hidden;}
.tp .chart-svg{display:block;width:100%;}
.tp .chart-empty{height:260px;display:flex;align-items:center;justify-content:center;font-size:12px;color:var(--text3);text-align:center;padding:0 12px;}
.tp .chart-tip{position:absolute;top:8px;z-index:2;pointer-events:none;background:var(--bg3);border:1px solid var(--border2);border-radius:8px;padding:8px 10px;font-size:11px;min-width:150px;box-shadow:var(--glass-shadow);}
.tp .chart-tip-time{font-weight:700;color:var(--text);margin-bottom:5px;white-space:nowrap;}
.tp .chart-tip-row{display:flex;justify-content:space-between;gap:16px;color:var(--text3);line-height:1.55;}
.tp .chart-tip-row span:last-child{color:var(--text2);font-family:var(--font-mono),ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10.5px;}
.tp .stats-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:12px;}
.tp .sc{background:var(--bg2);border:1px solid var(--border);border-radius:14px;box-shadow:var(--glass-shadow);backdrop-filter:blur(16px) saturate(1.25);padding:14px 16px;}
.tp .sc-label{font-size:10px;color:var(--text3);font-weight:600;text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px;}
.tp .sc-val{font-family:var(--font-display),var(--font-inter),sans-serif;font-size:21px;font-weight:750;letter-spacing:-.035em;}
.tp .sc-sub{font-size:10px;color:var(--text3);margin-top:3px;}
.tp .ms-card{background:var(--bg2);border:1px solid var(--border);border-radius:14px;box-shadow:var(--glass-shadow);backdrop-filter:blur(16px) saturate(1.25);padding:16px;margin-bottom:12px;}
.tp .ms-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;}
.tp .ms-title{font-size:13px;font-weight:700;color:var(--text);}
.tp .ms-sub{font-size:11px;color:var(--text2);margin-top:2px;}
.tp .ms-pct{font-family:var(--font-display),var(--font-inter),sans-serif;font-size:22px;font-weight:750;letter-spacing:-.035em;color:var(--green);}
.tp .ms-bar-bg{height:6px;background:var(--bg4);border-radius:3px;overflow:hidden;margin-bottom:8px;}
.tp .ms-bar-fill{height:100%;border-radius:3px;background:var(--accent-gradient);}
.tp .ms-labs{display:flex;justify-content:space-between;font-size:10px;color:var(--text3);}
.tp .ms-note{font-size:11px;color:var(--text2);margin-top:12px;padding-top:12px;border-top:1px solid var(--border);line-height:1.55;}
.tp .trades-card{background:var(--bg2);border:1px solid var(--border);border-radius:14px;box-shadow:var(--glass-shadow);backdrop-filter:blur(16px) saturate(1.25);overflow:hidden;}
.tp .trades-head{padding:12px 16px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;}
.tp .trades-title{font-size:13px;font-weight:700;color:var(--text);}
.tp .trades-filters{display:flex;gap:4px;}
.tp .tfil{font-size:11px;font-weight:600;padding:4px 9px;border-radius:5px;cursor:pointer;color:var(--text3);border:1px solid transparent;background:transparent;font-family:var(--font-inter),Inter,sans-serif;transition:color .13s;}
.tp .tfil:hover{color:var(--text2);}
.tp .tfil.active{background:var(--bg3);color:var(--text);border-color:var(--border);}
.tp table{width:100%;border-collapse:collapse;}
.tp th{font-size:10px;color:var(--text3);font-weight:600;text-align:left;padding:8px 16px;border-bottom:1px solid var(--border);text-transform:uppercase;letter-spacing:.06em;}
.tp td{font-size:11px;padding:9px 16px;border-bottom:1px solid var(--border);font-weight:500;color:var(--text2);}
.tp tr:last-child td{border-bottom:none;}
.tp tbody tr:hover td{background:var(--bg3);}
.tp .buy-c{color:var(--green)!important;font-weight:700;}
.tp .sell-c{color:var(--red)!important;font-weight:700;}
.tp .mono{font-family:var(--font-mono),ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10px;}

/* ── Right sidebar ── */
.tp .bs-card{background:var(--bg2);border:1px solid var(--border);border-radius:14px;box-shadow:var(--glass-shadow);backdrop-filter:blur(16px) saturate(1.25);padding:16px;margin-bottom:12px;}
.tp .bs-tabs{display:flex;margin-bottom:16px;background:var(--bg3);border-radius:var(--r);overflow:hidden;padding:3px;gap:3px;}
.tp .bs-tab{flex:1;text-align:center;padding:7px;font-size:13px;font-weight:700;cursor:pointer;border-radius:4px;color:var(--text3);transition:all .14s;border:1px solid transparent;user-select:none;}
.tp .bs-tab:hover{color:var(--text2);}
.tp .bs-tab.buy.on{background:var(--green-dim);color:var(--green);border-color:rgba(23,201,116,.22);}
.tp .bs-tab.sell.on{background:var(--red-dim);color:var(--red);border-color:rgba(240,69,90,.18);}
.tp .inp-label{font-size:10px;font-weight:600;color:var(--text3);text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px;}
.tp .inp-wrap{background:var(--bg3);border:1px solid var(--border2);border-radius:var(--r);padding:10px 12px;margin-bottom:8px;display:flex;align-items:center;gap:7px;}
.tp .inp-wrap:focus-within{border-color:var(--border-focus);}
.tp .inp{background:transparent;border:none;outline:none;font-size:16px;font-weight:700;color:var(--text);font-family:var(--font-inter),Inter,sans-serif;flex:1;width:0;}
.tp .inp::placeholder{color:var(--text3);}
.tp .inp-cur{font-size:12px;font-weight:700;color:var(--text2);white-space:nowrap;}
.tp .quick-btns{display:flex;gap:6px;margin-bottom:14px;}
.tp .qbtn{flex:1;background:var(--bg3);border:1px solid var(--border);border-radius:var(--r);padding:6px;font-size:11px;font-weight:600;color:var(--text2);cursor:pointer;text-align:center;font-family:var(--font-inter),Inter,sans-serif;transition:all .13s;}
.tp .qbtn:hover{border-color:var(--border2);color:var(--text);}
.tp .info-row{display:flex;justify-content:space-between;font-size:11px;color:var(--text3);margin-bottom:9px;}
.tp .info-row span{color:var(--text2);}
.tp .btn-buy{width:100%;background:var(--green);color:#0C0C0E;border:none;border-radius:var(--r);padding:12px;font-size:14px;font-weight:800;cursor:pointer;font-family:var(--font-inter),Inter,sans-serif;letter-spacing:-.2px;transition:opacity .14s;margin-top:4px;}
.tp .btn-buy:hover{opacity:.88;}
.tp .btn-buy:disabled{opacity:.35;cursor:not-allowed;}
.tp .btn-sell-active{background:var(--red)!important;color:#fff!important;}
.tp .inp-disc{font-size:10px;color:var(--text3);text-align:center;margin-top:10px;line-height:1.5;}
.tp .info-card{background:var(--bg2);border:1px solid var(--border);border-radius:14px;box-shadow:var(--glass-shadow);backdrop-filter:blur(16px) saturate(1.25);padding:14px 16px;margin-bottom:12px;}
.tp .ic-title{font-size:10px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.08em;margin-bottom:8px;}
.tp .ic-row{display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border);}
.tp .ic-row:last-child{border-bottom:none;padding-bottom:0;}
.tp .ic-key{font-size:11px;color:var(--text3);}
.tp .ic-val{font-size:11px;font-weight:600;color:var(--text);}
.tp .ic-val.green{color:var(--green);}
.tp .ic-val.mono{font-family:var(--font-mono),ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;}
.tp .holders-card{background:var(--bg2);border:1px solid var(--border);border-radius:14px;box-shadow:var(--glass-shadow);backdrop-filter:blur(16px) saturate(1.25);overflow:hidden;}
.tp .hc-head{padding:12px 16px;border-bottom:1px solid var(--border);font-size:10px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.08em;}
.tp .hr{display:flex;align-items:center;gap:8px;padding:9px 16px;border-bottom:1px solid var(--border);}
.tp .hr:last-child{border-bottom:none;}
.tp .hr-n{font-size:10px;color:var(--text3);width:14px;text-align:center;font-weight:700;}
.tp .hr-addr{font-family:var(--font-mono),ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10px;color:var(--text2);flex:1;}
.tp .hr-you{font-size:9px;color:var(--purple);margin-left:4px;font-family:var(--font-inter),Inter,sans-serif;font-weight:700;}
.tp .hr-bar-bg{width:48px;height:3px;background:var(--bg4);border-radius:2px;overflow:hidden;}
.tp .hr-bar-fill{height:100%;border-radius:2px;background:var(--accent-gradient);opacity:.9;}
.tp .hr-pct{font-size:11px;font-weight:700;color:var(--text);min-width:40px;text-align:right;}
.tp .msg{font-size:11px;margin-top:8px;line-height:1.5;word-break:break-word;}
.tp .msg.err{color:var(--red);}
.tp .msg.ok{color:var(--green);}
.tp .tbl-wrap{overflow-x:auto;}
.tp .empty{padding:24px 16px;font-size:12px;color:var(--text3);text-align:center;}
.tp .notfound{max-width:520px;margin:80px auto;text-align:center;color:var(--text2);}
@media(max-width:900px){.tp{--gutter:16px;}.tp .layout{grid-template-columns:1fr;}.tp .stats-grid{grid-template-columns:repeat(2,1fr);}.tp .nav-search-wrap{display:none;}}
`

const TOTAL_SUPPLY = 1_000_000_000
const ZERO = '0x0000000000000000000000000000000000000000'
const IPFS_GW = 'https://gateway.pinata.cloud/ipfs/'

type Trade = { type: 'buy' | 'sell'; pls: number; tokens: number; price: number; wallet: string; block: bigint; idx: number; time: number }

function toWei(v: string): bigint | undefined {
  try { if (!v || Number(v) <= 0) return undefined; return parseUnits(v, 18) } catch { return undefined }
}
function num(v?: bigint) { return v === undefined ? 0 : Number(formatUnits(v, 18)) }
function fmt(v: number, dp = 2) { return v.toLocaleString('en-US', { maximumFractionDigits: dp }) }
function fmtPls(n: number) {
  if (!Number.isFinite(n)) return '— PLS'
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 2,
  }).format(n) + ' PLS'
}
// Consistent address format everywhere: 0xAe26…ade4
function short(a?: string) { return a ? a.slice(0, 6) + '…' + a.slice(-4) : '—' }
function ipfsToHttp(uri?: string) { if (!uri) return ''; if (uri.startsWith('ipfs://')) return IPFS_GW + uri.slice(7); return uri }
function agoSeconds(s: number) {
  if (s < 60) return Math.max(0, Math.floor(s)) + 's ago'
  if (s < 3600) return Math.floor(s / 60) + 'm ago'
  if (s < 86400) return Math.floor(s / 3600) + 'h ago'
  return Math.floor(s / 86400) + 'd ago'
}
function agoFull(s: number) {
  const d = Math.floor(s / 86400)
  if (d >= 1) return d + (d === 1 ? ' day ago' : ' days ago')
  const h = Math.floor(s / 3600)
  if (h >= 1) return h + (h === 1 ? ' hour ago' : ' hours ago')
  const m = Math.floor(s / 60)
  return m + (m === 1 ? ' minute ago' : ' minutes ago')
}
function addrHue(a?: string) { return a ? parseInt(a.slice(2, 6), 16) % 360 : 200 }

// ── Candlestick chart ─────────────────────────────────────────────────────────
// OHLC candles aggregated client-side from on-chain trade events. Trade times
// are real block timestamps fetched from the RPC (see loadTrades); trades
// whose block timestamp could not be loaded (time = 0) are excluded here.
type Candle = { t: number; o: number; h: number; l: number; c: number; v: number; n: number }
const TIMEFRAMES = [
  { label: '1m', secs: 60 },
  { label: '5m', secs: 300 },
  { label: '15m', secs: 900 },
  { label: '1h', secs: 3600 },
] as const

function fmtPrice(p: number) {
  if (!Number.isFinite(p) || p === 0) return '0'
  if (p >= 1000) return fmt(p, 0)
  if (p >= 1) return p.toFixed(4).replace(/0+$/, '').replace(/\.$/, '')
  if (p >= 0.0001) return p.toFixed(6).replace(/0+$/, '').replace(/\.$/, '')
  if (p >= 0.00000001) return p.toFixed(8).replace(/0+$/, '').replace(/\.$/, '')
  return p.toExponential(2)
}
function fmtAxisTime(t: number, tf: number) {
  const d = new Date(t * 1000)
  const hm = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  return tf >= 3600
    ? d.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' ' + hm
    : hm
}
function fmtTipTime(t: number) {
  return new Date(t * 1000).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function CandleChart({ trades }: { trades: Trade[] }) {
  const [tf, setTf] = useState<number>(300)
  const [hover, setHover] = useState<number | null>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(320)

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setWidth(el.clientWidth || 320))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const timed = useMemo(() => trades.filter(t => t.price > 0 && t.time > 0), [trades])

  // Visible window: last 24–120 buckets ending at the latest trade bucket.
  // Empty buckets inside the window render as flat candles at the previous
  // close (volume 0) so the time axis stays true.
  const visible = useMemo<(Candle | null)[]>(() => {
    if (timed.length === 0) return []
    const buckets = new Map<number, Candle>()
    for (const t of timed) {
      const key = Math.floor(t.time / tf) * tf
      const b = buckets.get(key)
      if (b) {
        b.h = Math.max(b.h, t.price); b.l = Math.min(b.l, t.price)
        b.c = t.price; b.v += t.pls; b.n += 1
      } else {
        buckets.set(key, { t: key, o: t.price, h: t.price, l: t.price, c: t.price, v: t.pls, n: 1 })
      }
    }
    const keys = [...buckets.keys()].sort((a, b) => a - b)
    const first = keys[0], last = keys[keys.length - 1]
    const total = Math.round((last - first) / tf) + 1
    const count = Math.min(120, Math.max(24, total))
    const start = last - (count - 1) * tf
    let prevClose: number | null = null
    for (const k of keys) if (k < start) prevClose = buckets.get(k)!.c
    const out: (Candle | null)[] = []
    for (let i = 0; i < count; i++) {
      const t = start + i * tf
      const b = buckets.get(t)
      if (b) { out.push(b); prevClose = b.c }
      else if (prevClose !== null) out.push({ t, o: prevClose, h: prevClose, l: prevClose, c: prevClose, v: 0, n: 0 })
      else out.push(null)
    }
    return out
  }, [timed, tf])

  const head = (
    <div className="chart-head">
      <span className="chart-title">Price · PLS</span>
      <div className="tf-group">
        {TIMEFRAMES.map(f => (
          <button key={f.label} className={'tf-btn' + (tf === f.secs ? ' active' : '')}
            onClick={() => { setTf(f.secs); setHover(null) }}>{f.label}</button>
        ))}
      </div>
    </div>
  )

  if (timed.length === 0) {
    return (
      <div className="chart-card">
        {head}
        <div className="chart-empty">
          {trades.length === 0
            ? 'Chart appears after the first trades'
            : 'Chart unavailable — block timestamps could not be loaded'}
        </div>
      </div>
    )
  }

  const H = 260, axisR = 68, axisB = 24, top = 10
  const plotW = Math.max(60, width - axisR - 8)
  const plotH = H - axisB - top
  const volH = Math.round(plotH * 0.16)
  const priceH = plotH - volH - 6
  const volBase = top + priceH + 6 + volH

  const present = visible.filter((c): c is Candle => c !== null)
  let mn = Math.min(...present.map(c => c.l))
  let mx = Math.max(...present.map(c => c.h))
  if (mx === mn) { const pad = mx * 0.02 || 1e-12; mn -= pad; mx += pad }
  else { const pad = (mx - mn) * 0.08; mn -= pad; mx += pad }
  const maxVol = Math.max(...present.map(c => c.v), 0)
  const lastCandle = [...present].reverse().find(c => c.n > 0) ?? present[present.length - 1]
  const lastUp = lastCandle.c >= lastCandle.o

  const step = plotW / visible.length
  const candleW = Math.max(1, Math.min(14, step * 0.65))
  const xC = (i: number) => (i + 0.5) * step
  const y = (p: number) => top + ((mx - p) / (mx - mn)) * priceH
  const ticks = [0, 1, 2, 3, 4].map(i => mn + ((mx - mn) * i) / 4)
  const tickEvery = Math.max(1, Math.ceil(visible.length / 4))
  const hovered = hover !== null ? visible[hover] : null

  function onMove(clientX: number, el: SVGSVGElement) {
    const rect = el.getBoundingClientRect()
    const i = Math.floor((clientX - rect.left) / step)
    setHover(Math.max(0, Math.min(visible.length - 1, i)))
  }

  return (
    <div className="chart-card">
      {head}
      <div className="chart-wrap" ref={wrapRef}>
        <svg className="chart-svg" width={width} height={H} role="img" aria-label="Candlestick price chart"
          onMouseMove={e => onMove(e.clientX, e.currentTarget)}
          onMouseLeave={() => setHover(null)}
          onTouchStart={e => onMove(e.touches[0].clientX, e.currentTarget)}
          onTouchMove={e => onMove(e.touches[0].clientX, e.currentTarget)}
          onTouchEnd={() => setHover(null)}>
          {/* grid + price axis */}
          {ticks.map((p, i) => (
            <g key={i}>
              <line x1={0} y1={y(p)} x2={plotW} y2={y(p)} stroke="var(--border)" strokeWidth={1} />
              <text x={plotW + 6} y={y(p) + 3} fontSize={9.5} fill="var(--text3)"
                fontFamily="var(--font-mono),ui-monospace,monospace">{fmtPrice(p)}</text>
            </g>
          ))}
          {/* volume + candles */}
          {visible.map((c, i) => {
            if (!c) return null
            const up = c.c >= c.o
            const col = up ? 'var(--green)' : 'var(--red)'
            const bodyTop = y(Math.max(c.o, c.c))
            const bodyH = Math.max(1, Math.abs(y(c.o) - y(c.c)))
            const vH = maxVol > 0 ? (c.v / maxVol) * volH : 0
            return (
              <g key={c.t}>
                {vH > 0 && <rect x={xC(i) - candleW / 2} y={volBase - vH} width={candleW} height={vH} fill={col} opacity={0.35} />}
                <line x1={xC(i)} y1={y(c.h)} x2={xC(i)} y2={y(c.l)} stroke={col} strokeWidth={1} />
                <rect x={xC(i) - candleW / 2} y={bodyTop} width={candleW} height={bodyH} fill={col} />
              </g>
            )
          })}
          {/* last price line */}
          <line x1={0} y1={y(lastCandle.c)} x2={plotW} y2={y(lastCandle.c)}
            stroke={lastUp ? 'var(--green)' : 'var(--red)'} strokeWidth={1} strokeDasharray="4 4" opacity={0.7} />
          <rect x={plotW + 2} y={Math.max(0, Math.min(H - axisB - 16, y(lastCandle.c) - 8))}
            width={axisR - 4} height={16} rx={3} fill={lastUp ? 'var(--green)' : 'var(--red)'} />
          <text x={plotW + axisR / 2} y={Math.max(0, Math.min(H - axisB - 16, y(lastCandle.c) - 8)) + 11.5}
            fontSize={9.5} fontWeight={700} textAnchor="middle" fill={lastUp ? '#0C0C0E' : '#fff'}
            fontFamily="var(--font-mono),ui-monospace,monospace">{fmtPrice(lastCandle.c)}</text>
          {/* time axis */}
          {visible.map((c, i) => {
            if (!c || i % tickEvery !== 0) return null
            return (
              <text key={'t' + c.t} x={Math.max(24, Math.min(plotW - 24, xC(i)))} y={H - 6}
                fontSize={9.5} textAnchor="middle" fill="var(--text3)"
                fontFamily="var(--font-mono),ui-monospace,monospace">{fmtAxisTime(c.t, tf)}</text>
            )
          })}
          {/* crosshair */}
          {hover !== null && hovered && (
            <g>
              <line x1={xC(hover)} y1={top} x2={xC(hover)} y2={volBase} stroke="var(--text3)" strokeWidth={1} strokeDasharray="3 3" opacity={0.6} />
              <circle cx={xC(hover)} cy={y(hovered.c)} r={3} fill="var(--text)" />
            </g>
          )}
        </svg>
        {hover !== null && hovered && (
          <div className="chart-tip" style={{
            left: xC(hover),
            transform: xC(hover) > width * 0.55 ? 'translateX(calc(-100% - 12px))' : 'translateX(12px)',
          }}>
            <div className="chart-tip-time">{fmtTipTime(hovered.t)} · {TIMEFRAMES.find(f => f.secs === tf)?.label}</div>
            {hovered.n === 0
              ? <div className="chart-tip-row"><span>No trades</span><span>{fmtPrice(hovered.c)} PLS</span></div>
              : <>
                  <div className="chart-tip-row"><span>Open</span><span>{fmtPrice(hovered.o)}</span></div>
                  <div className="chart-tip-row"><span>High</span><span>{fmtPrice(hovered.h)}</span></div>
                  <div className="chart-tip-row"><span>Low</span><span>{fmtPrice(hovered.l)}</span></div>
                  <div className="chart-tip-row"><span>Close</span><span>{fmtPrice(hovered.c)}</span></div>
                  <div className="chart-tip-row"><span>Volume</span><span>{fmt(hovered.v, 2)} PLS</span></div>
                  <div className="chart-tip-row"><span>Trades</span><span>{hovered.n}</span></div>
                </>}
          </div>
        )}
      </div>
    </div>
  )
}

// ── Copy icon button ──────────────────────────────────────────────────────────
function CopyBtn({ text }: { text: string }) {
  const [ok, setOk] = useState(false)
  return (
    <button className="icobtn" onClick={() => { navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 1400) }} title="Copy">
      {ok
        ? <svg viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
        : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
      }
    </button>
  )
}

// ── Explorer link button ──────────────────────────────────────────────────────
function ExplorerBtn({ href }: { href: string }) {
  return (
    <a className="icobtn" href={href} target="_blank" rel="noreferrer" title="View on explorer">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
    </a>
  )
}

// ── Token Header Bar ──────────────────────────────────────────────────────────
function TokenHeaderBar({ info, meta, tokenAddr, priceN, trades, symbol }: {
  info: any; meta: any; tokenAddr: string; priceN: number; trades: Trade[]; symbol: string
}) {
  const nowSec = Date.now() / 1000
  const launched = info ? agoFull(nowSec - Number(info.createdAt)) : '—'
  const mcap = priceN * TOTAL_SUPPLY
  const hue = addrHue(info?.creator)
  const imgSrc = meta.image ? ipfsToHttp(meta.image) : ''

  const firstPrice = trades.length > 0 ? trades[0].price : 0
  const chg24 = firstPrice > 0 && priceN > 0 ? ((priceN - firstPrice) / firstPrice) * 100 : null

  return (
    <div className="tok-header-bar">
      {/* Row 1 */}
      <div className="tok-header-main">
        <div className="tok-avatar">
          {imgSrc
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={imgSrc} alt={symbol} />
            : <span className="tok-avatar-fb">{symbol.slice(0, 3)}</span>
          }
        </div>

        <div className="tok-name-col">
          <div className="tok-name-row">
            <span className="tok-sym">${symbol || '…'}</span>
            <span className="tok-v-badge">V2</span>
            {info?.antiSnipe && <span className="pv-badge">Anti-snipe</span>}
            {info?.walletCap && <span className="pv-badge">Cap 2%</span>}
            <div className="tok-socials">
              {meta.website && (
                <a className="tok-soc" href={meta.website} target="_blank" rel="noreferrer" title="Website">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
                </a>
              )}
              {meta.twitter && (
                <a className="tok-soc" href={'https://x.com/' + meta.twitter.replace(/^@/, '')} target="_blank" rel="noreferrer" title="X / Twitter">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                </a>
              )}
              {meta.telegram && (
                <a className="tok-soc" href={meta.telegram} target="_blank" rel="noreferrer" title="Telegram">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8-1.7 8.02c-.12.55-.46.69-.93.43l-2.57-1.89-1.24 1.19c-.14.13-.26.25-.53.25l.19-2.63 4.83-4.36c.21-.19-.05-.29-.32-.1L7.9 14.47l-2.52-.79c-.55-.17-.56-.55.11-.81l9.85-3.8c.46-.17.86.11.7.73z"/></svg>
                </a>
              )}
            </div>
          </div>
          <div className="tok-fullname">{info?.name || '…'}</div>
        </div>

        <div className="tok-mcap-col">
          <div className="tok-mcap-top">
            <span className="tok-mcap-val">{mcap > 0 ? fmtPls(mcap) : '—'}</span>
            <span className="tok-mcap-lbl">mcap</span>
          </div>
          <div className="tok-mcap-bot">
            {chg24 !== null && (
              <span className={'tok-chg ' + (chg24 >= 0 ? 'up' : 'dn')}>
                {chg24 >= 0 ? '+' : ''}{chg24.toFixed(1)}% 24h
              </span>
            )}
            <div className="tok-pair">
              <div className="tok-pair-ico">
                <svg width="8" height="8" viewBox="0 0 13 13" fill="none" stroke="var(--purple)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="1,10 4,6 7,8 10,3 12,4.5"/></svg>
              </div>
              <span>WPLS pair</span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2 — meta */}
      <div className="tok-meta-row">
        <div className="tok-meta-item">
          <span className="tok-meta-lbl">Contract</span>
          <span className="tok-meta-val">{short(tokenAddr)}</span>
          <CopyBtn text={tokenAddr} />
          <ExplorerBtn href={`https://scan.pulsechain.com/address/${tokenAddr}`} />
        </div>

        <div className="tok-meta-item">
          <span className="tok-meta-lbl">Creator</span>
          <div className="tok-creator-wrap">
            <div className="tok-creator-av" style={{ background: `hsl(${hue},55%,38%)` }}>
              {info?.creator ? info.creator.slice(2, 4).toUpperCase() : '?'}
            </div>
            <span className="tok-meta-val">{short(info?.creator)}</span>
            {info?.creator && <CopyBtn text={info.creator} />}
            {info?.creator && <ExplorerBtn href={`https://scan.pulsechain.com/address/${info.creator}`} />}
          </div>
        </div>

        <div className="tok-meta-item">
          <span className="tok-meta-lbl">Launched</span>
          <span className="tok-meta-val plain">{launched}</span>
        </div>
      </div>
    </div>
  )
}


// ── Top holders ───────────────────────────────────────────────────────────────
// Real holder balances aggregated client-side from the token's ERC20 Transfer
// events (eth_getLogs), scanned in block chunks from the token's deployment
// block. Progress is cached in localStorage so repeat visits only scan new
// blocks. If the RPC cannot serve the scan, an honest error is shown instead
// of invented data.
type Holder = { address: string; balance: bigint }

const HOLDERS_CHUNK = BigInt(50000)
const HOLDERS_MAX_CHUNKS = 600

function HoldersCard({ tokenAddr, creator, you, refreshKey }: {
  tokenAddr: `0x${string}`; creator?: string; you?: string; refreshKey: number
}) {
  const client = usePublicClient()
  const [holders, setHolders] = useState<Holder[] | null>(null)
  const [supply, setSupply] = useState<bigint>(BigInt(TOTAL_SUPPLY) * BigInt(10) ** BigInt(18))
  const [status, setStatus] = useState<'loading' | 'ok' | 'partial' | 'error'>('loading')
  const [progress, setProgress] = useState('')

  useEffect(() => {
    if (!client || !tokenAddr) return
    let cancelled = false

    async function scanChunk(
      balances: Map<string, bigint>, from: bigint, to: bigint, depth = 0,
    ): Promise<boolean> {
      try {
        const logs = await client!.getContractEvents({
          address: tokenAddr, abi: erc20Abi, eventName: 'Transfer',
          fromBlock: from, toBlock: to,
        })
        for (const log of logs as any[]) {
          const fromAddr = (log.args.from as string).toLowerCase()
          const toAddr = (log.args.to as string).toLowerCase()
          const value = log.args.value as bigint
          if (fromAddr !== ZERO) balances.set(fromAddr, (balances.get(fromAddr) ?? BigInt(0)) - value)
          if (toAddr !== ZERO) balances.set(toAddr, (balances.get(toAddr) ?? BigInt(0)) + value)
        }
        return true
      } catch {
        // RPC range/result limits: split the chunk and retry, down to ~3k blocks.
        if (depth >= 4 || to - from < BigInt(3000)) return false
        const mid = from + (to - from) / BigInt(2)
        const a = await scanChunk(balances, from, mid, depth + 1)
        if (!a || cancelled) return a
        return scanChunk(balances, mid + BigInt(1), to, depth + 1)
      }
    }

    ;(async () => {
      setStatus('loading')
      try {
        const head = await client.getBlockNumber()
        try {
          const ts = await client.readContract({ address: tokenAddr, abi: erc20Abi, functionName: 'totalSupply' })
          if (!cancelled && ts > BigInt(0)) setSupply(ts)
        } catch {}

        // Resume from cache when available.
        const cacheKey = 'port369-holders-' + tokenAddr.toLowerCase()
        const balances = new Map<string, bigint>()
        let startBlock: bigint | null = null
        try {
          const cached = JSON.parse(localStorage.getItem(cacheKey) || 'null')
          if (cached && Array.isArray(cached.balances) && typeof cached.block === 'string') {
            for (const [addr, bal] of cached.balances) balances.set(addr, BigInt(bal))
            startBlock = BigInt(cached.block) + BigInt(1)
          }
        } catch {}

        if (startBlock === null) {
          // Find the deployment block by binary-searching eth_getCode.
          let lo = BigInt(0), hi = head
          try {
            while (lo < hi) {
              const mid = (lo + hi) / BigInt(2)
              const code = await client.getCode({ address: tokenAddr, blockNumber: mid })
              if (code && code !== '0x') hi = mid
              else lo = mid + BigInt(1)
              if (cancelled) return
            }
            startBlock = lo
          } catch {
            // Archive state unavailable: scan the recent window and say so.
            startBlock = head > BigInt(200000) ? head - BigInt(200000) : BigInt(0)
          }
        }

        let cursor = startBlock
        let chunks = 0
        let complete = true
        while (cursor <= head) {
          if (cancelled) return
          if (chunks >= HOLDERS_MAX_CHUNKS) { complete = false; break }
          const to = cursor + HOLDERS_CHUNK - BigInt(1) > head ? head : cursor + HOLDERS_CHUNK - BigInt(1)
          const ok = await scanChunk(balances, cursor, to)
          if (!ok) { complete = false; break }
          cursor = to + BigInt(1)
          chunks++
          if (chunks % 4 === 0 && !cancelled) {
            setProgress(`Scanning transfers… block ${cursor.toLocaleString()} / ${head.toLocaleString()}`)
          }
        }
        if (cancelled) return

        const scannedTo = cursor - BigInt(1)
        if (scannedTo >= startBlock) {
          try {
            localStorage.setItem(cacheKey, JSON.stringify({
              block: scannedTo.toString(),
              balances: [...balances.entries()]
                .filter(([, b]) => b > BigInt(0))
                .map(([a, b]) => [a, b.toString()]),
            }))
          } catch {}
        }

        const list = [...balances.entries()]
          .filter(([, b]) => b > BigInt(0))
          .map(([address, balance]) => ({ address, balance }))
          .sort((a, b) => (a.balance === b.balance ? 0 : a.balance > b.balance ? -1 : 1))
        setHolders(list)
        setStatus(complete && cursor > head ? 'ok' : 'partial')
        setProgress('')
      } catch {
        if (!cancelled) { setStatus('error'); setProgress('') }
      }
    })()

    return () => { cancelled = true }
  }, [client, tokenAddr, refreshKey])

  const pctOf = (b: bigint) => supply > BigInt(0) ? Number((b * BigInt(10000)) / supply) / 100 : 0
  const top = (holders ?? []).slice(0, 15)

  return (
    <div className="holders-card">
      <div className="hc-head">Top holders</div>
      {status === 'loading' && (
        <div className="empty">{progress || 'Loading holders…'}</div>
      )}
      {status === 'error' && (
        <div className="empty">Holders unavailable — the RPC could not serve the transfer history.</div>
      )}
      {status !== 'loading' && status !== 'error' && top.length === 0 && (
        <div className="empty">No holders found yet.</div>
      )}
      {top.map((h, i) => {
        const pct = pctOf(h.balance)
        const isCreator = creator && h.address === creator.toLowerCase()
        const isCurve = h.address === BONDING_CURVE_ADDRESS.toLowerCase()
        const isYou = you && h.address === you.toLowerCase()
        return (
          <div className="hr" key={h.address}>
            <span className="hr-n">{i + 1}</span>
            <a className="hr-addr" href={`https://scan.pulsechain.com/address/${h.address}`}
              target="_blank" rel="noreferrer" title={h.address}>
              {isCurve ? 'Bonding curve' : short(h.address)}
              {isCreator && <span className="hr-you">CREATOR</span>}
              {isCurve && <span className="hr-you">CURVE</span>}
              {isYou && <span className="hr-you">you</span>}
            </a>
            <div className="hr-bar-bg">
              <div className="hr-bar-fill" style={{ width: Math.min(100, pct) + '%' }} />
            </div>
            <span className="hr-pct">{fmt(pct, pct < 1 ? 2 : 1)}%</span>
          </div>
        )
      })}
      {status === 'partial' && (
        <div className="empty" style={{ padding: '10px 16px' }}>
          Partial scan — the RPC limited the transfer history, so this list may be incomplete.
        </div>
      )}
      {status === 'ok' && holders && holders.length > 15 && (
        <div className="empty" style={{ padding: '10px 16px' }}>
          {holders.length.toLocaleString()} holders in total
        </div>
      )}
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function TokenDetail() {
  const params = useParams()
  const raw = params?.address
  const tokenAddr = (Array.isArray(raw) ? raw[0] : raw) as `0x${string}`

  const { address, isConnected } = useAccount()
  const client = usePublicClient()

  const [mode, setMode] = useState<'buy' | 'sell'>('buy')
  const [fetchedMeta, setFetchedMeta] = useState<{ description?: string; website?: string; twitter?: string; telegram?: string; image?: string }>({})
  const [amt, setAmt] = useState('')
  const [filter, setFilter] = useState<'all' | 'buy' | 'sell' | 'mine'>('all')
  const [trades, setTrades] = useState<Trade[]>([])
  const [headBlock, setHeadBlock] = useState<bigint>(BigInt(0))
  const blockTimes = useRef(new Map<string, number>())

  const common = { address: BONDING_CURVE_ADDRESS, abi: BONDING_CURVE_ABI } as const

  const { data: info, refetch: refetchInfo } = useReadContract({ ...common, functionName: 'getTokenInfo', args: [tokenAddr] })
  const { data: price, refetch: refetchPrice } = useReadContract({ ...common, functionName: 'currentPrice', args: [tokenAddr], query: { enabled: !!info && info.tokenAddr !== ZERO } })
  const { data: milestone, refetch: refetchMilestone } = useReadContract({ ...common, functionName: 'milestone', args: [tokenAddr], query: { enabled: !!info && info.tokenAddr !== ZERO } })
  const { data: bal, refetch: refetchBal } = useReadContract({
    address: tokenAddr, abi: erc20Abi, functionName: 'balanceOf', args: [address as `0x${string}`],
    query: { enabled: !!address && !!info && info.tokenAddr !== ZERO },
  })

  const amtWei = toWei(amt)
  const { data: buyQuote } = useReadContract({ ...common, functionName: 'quoteTokensOut', args: [tokenAddr, amtWei ?? BigInt(0)], query: { enabled: mode === 'buy' && !!amtWei && !!info && info.tokenAddr !== ZERO } })
  const { data: sellQuote } = useReadContract({ ...common, functionName: 'quotePlsOut', args: [tokenAddr, amtWei ?? BigInt(0)], query: { enabled: mode === 'sell' && !!amtWei && !!info && info.tokenAddr !== ZERO } })

  const { writeContract, data: hash, isPending, error, reset } = useWriteContract()
  const { isLoading: confirming, isSuccess } = useWaitForTransactionReceipt({ hash })

  useEffect(() => {
    if (!info?.metaURI) return
    const uri = info.metaURI
    if (uri.startsWith('data:application/json,')) { try { setFetchedMeta(JSON.parse(decodeURIComponent(uri.slice(22)))) } catch {}; return }
    if (uri.startsWith('ipfs://')) { fetch(IPFS_GW + uri.slice(7)).then(r => r.json()).then(d => setFetchedMeta(d)).catch(() => {}) }
  }, [info?.metaURI])

  const loadTrades = useCallback(async () => {
    if (!client || !tokenAddr) return
    try {
      const head = await client.getBlockNumber()
      setHeadBlock(head)
      for (const r of [200000, 50000, 10000]) {
        try {
          const from = head > BigInt(r) ? head - BigInt(r) : BigInt(0)
          const [b, s] = await Promise.all([
            client.getContractEvents({ ...common, eventName: 'TokensBought', args: { tokenAddr }, fromBlock: from, toBlock: head }),
            client.getContractEvents({ ...common, eventName: 'TokensSold', args: { tokenAddr }, fromBlock: from, toBlock: head }),
          ])
          const list: Trade[] = []
          for (const l of b) { const pls = num(l.args.plsIn), tk = num(l.args.tokensOut); list.push({ type: 'buy', pls, tokens: tk, price: tk ? pls / tk : 0, wallet: String(l.args.buyer), block: l.blockNumber ?? BigInt(0), idx: l.logIndex ?? 0, time: 0 }) }
          for (const l of s) { const pls = num(l.args.plsOut), tk = num(l.args.tokensIn); list.push({ type: 'sell', pls, tokens: tk, price: tk ? pls / tk : 0, wallet: String(l.args.seller), block: l.blockNumber ?? BigInt(0), idx: l.logIndex ?? 0, time: 0 }) }
          list.sort((x, y) => x.block === y.block ? x.idx - y.idx : x.block < y.block ? -1 : 1)
          // Trade events carry no timestamp, only the block number. Resolve
          // real block timestamps from the RPC (cached across reloads) so
          // the candlestick chart buckets by true time. Show trades first,
          // then fill times in; cap at the latest 600 uncached blocks so a
          // very active token cannot hammer the public RPC.
          const applyTimes = () => list.map(t => ({ ...t, time: blockTimes.current.get(t.block.toString()) ?? 0 }))
          setTrades(applyTimes())
          const missing = [...new Set(list.map(t => t.block.toString()))]
            .filter(bn => !blockTimes.current.has(bn)).slice(-600)
          for (let i = 0; i < missing.length; i += 25) {
            await Promise.allSettled(missing.slice(i, i + 25).map(async bn => {
              const blk = await client.getBlock({ blockNumber: BigInt(bn) })
              blockTimes.current.set(bn, Number(blk.timestamp))
            }))
          }
          if (missing.length > 0) setTrades(applyTimes())
          return
        } catch {}
      }
    } catch {}
  }, [client, tokenAddr])

  useEffect(() => { loadTrades(); const t = setInterval(loadTrades, 20000); return () => clearInterval(t) }, [loadTrades])
  useEffect(() => { if (isSuccess) { refetchInfo(); refetchPrice(); refetchMilestone(); refetchBal(); loadTrades(); setAmt('') } }, [isSuccess])

  const notFound = info && info.tokenAddr === ZERO
  const meta = fetchedMeta
  const reserve = num(info?.reservePLS)
  const sold = num(info?.tokensSold)
  const priceN = num(price)
  const pct = Math.min(100, milestone !== undefined ? Number(milestone) : 0)
  const balN = num(bal)
  const graduated = !!info?.graduated
  const nowSec = Date.now() / 1000
  const created = info ? agoSeconds(nowSec - Number(info.createdAt)) : '—'
  const symbol = info?.symbol ?? ''
  const ath = trades.reduce((m, t) => Math.max(m, t.price), 0)
  const volume = trades.reduce((m, t) => m + t.pls, 0)

  const tokensOut = buyQuote ? buyQuote[0] : undefined
  const buyFee = buyQuote ? buyQuote[1] : undefined
  const priceAfter = buyQuote ? buyQuote[2] : undefined
  const plsOut = sellQuote ? sellQuote[0] : undefined
  const sellFee = sellQuote ? sellQuote[1] : undefined
  const impact = mode === 'buy' && priceAfter && price ? ((Number(priceAfter) - Number(price)) / Number(price)) * 100 : undefined

  function switchMode(m: 'buy' | 'sell') { setMode(m); setAmt(''); reset() }
  function trade() {
    if (!amtWei) return
    if (mode === 'buy') { if (!tokensOut) return; writeContract({ ...common, functionName: 'buy', args: [tokenAddr, (tokensOut * BigInt(98)) / BigInt(100)], value: amtWei }) }
    else { if (!plsOut) return; writeContract({ ...common, functionName: 'sell', args: [tokenAddr, amtWei, (plsOut * BigInt(98)) / BigInt(100)] }) }
  }

  const overBalance = mode === 'sell' && !!amtWei && !!bal && amtWei > bal
  const busy = isPending || confirming
  const canTrade = !!amtWei && !busy && !graduated && !overBalance && (mode === 'buy' ? !!tokensOut : !!plsOut)
  const shown = trades.filter(t => filter === 'all' || (filter === 'mine' ? !!address && t.wallet.toLowerCase() === address.toLowerCase() : t.type === filter)).slice().reverse().slice(0, 15)

  const sellPercent = (p: number) => { if (!bal) return; setAmt(formatUnits((bal * BigInt(p)) / BigInt(100), 18)) }

  return (
    <div className="tp">
      <style>{CSS}</style>

      <Navbar />

      {notFound ? (
        <div className="notfound">Token not found. <a href="/">Back to homepage</a></div>
      ) : (
        <>
          <TokenHeaderBar info={info} meta={meta} tokenAddr={tokenAddr} priceN={priceN} trades={trades} symbol={symbol} />

          <div className="layout">
            {/* ── Left ── */}
            <div>
              {meta.description && <p className="token-desc">{meta.description}</p>}

              <div className="price-row">
                <span className="price-main">{price ? priceN.toFixed(8) : '—'}<span className="price-unit">PLS</span></span>
                {ath > 0 && <span className="price-ath">ATH {ath.toFixed(8)} PLS</span>}
              </div>

              <CandleChart trades={trades} />

              <div className="stats-grid">
                <div className="sc"><div className="sc-label">Market cap</div><div className="sc-val">{price ? fmtPls(priceN * TOTAL_SUPPLY) : '—'}</div><div className="sc-sub">{pct.toFixed(1)}% to graduation</div></div>
                <div className="sc"><div className="sc-label">Volume</div><div className="sc-val">{fmt(volume, 0)}</div><div className="sc-sub">PLS · recent trades</div></div>
                <div className="sc"><div className="sc-label">Tokens sold</div><div className="sc-val">{fmt(sold / 1e6, 2)}M</div><div className="sc-sub">{fmt((sold / TOTAL_SUPPLY) * 100, 1)}% of supply</div></div>
                <div className="sc"><div className="sc-label">Liquidity</div><div className="sc-val">{fmt(reserve, 0)}</div><div className="sc-sub">PLS in curve</div></div>
              </div>

              <div className="ms-card">
                <div className="ms-head">
                  <div>
                    <div className="ms-title">Bonding curve progress</div>
                    <div className="ms-sub">{graduated ? 'Graduated' : pct.toFixed(1) + '% to graduation'}</div>
                  </div>
                  <div className="ms-pct">{pct.toFixed(1)}%</div>
                </div>
                <div className="ms-bar-bg"><div className="ms-bar-fill" style={{ width: pct + '%' }}/></div>
                <div className="ms-labs"><span>0%</span><span>Graduation</span></div>
                <div className="ms-note">When this token hits 100%, it graduates: its liquidity migrates to PulseX, the LP tokens are burned, and trading continues on PulseX.</div>
              </div>

              <div className="trades-card">
                <div className="trades-head">
                  <span className="trades-title">Recent trades</span>
                  <div className="trades-filters">
                    {(['all','buy','sell','mine'] as const).map(f => (
                      <button key={f} className={'tfil' + (filter === f ? ' active' : '')} onClick={() => setFilter(f)}>
                        {f[0].toUpperCase() + f.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
                {shown.length === 0
                  ? <div className="empty">No trades yet</div>
                  : <div className="tbl-wrap"><table>
                      <thead><tr><th>Type</th><th>PLS</th><th>${symbol}</th><th>Price</th><th>Wallet</th><th>Time</th></tr></thead>
                      <tbody>
                        {shown.map((t, i) => (
                          <tr key={i}>
                            <td className={t.type === 'buy' ? 'buy-c' : 'sell-c'}>{t.type === 'buy' ? 'Buy' : 'Sell'}</td>
                            <td>{fmt(t.pls, 2)}</td><td>{fmt(t.tokens, 0)}</td>
                            <td>{t.price.toFixed(8)}</td>
                            <td className="mono">{short(t.wallet)}</td>
                            <td>~{agoSeconds(Number(headBlock - t.block) * 10)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table></div>
                }
              </div>
            </div>

            {/* ── Right sidebar ── */}
            <div>
              <div className="bs-card">
                <div className="bs-tabs">
                  <div className={'bs-tab buy' + (mode === 'buy' ? ' on' : '')} onClick={() => switchMode('buy')}>Buy</div>
                  <div className={'bs-tab sell' + (mode === 'sell' ? ' on' : '')} onClick={() => switchMode('sell')}>Sell</div>
                </div>
                <div className="inp-label">Amount</div>
                <div className="inp-wrap">
                  <input className="inp" type="number" placeholder="0.00" value={amt} onChange={e => setAmt(e.target.value)}/>
                  <span className="inp-cur">{mode === 'buy' ? 'PLS' : '$' + symbol}</span>
                </div>
                <div className="quick-btns">
                  {mode === 'buy'
                    ? [[100,'100'],[500,'500'],[1000,'1K'],[5000,'5K']].map(([v,l]) => <button key={l} className="qbtn" onClick={() => setAmt(String(v))}>{l}</button>)
                    : [25,50,75,100].map(p => <button key={p} className="qbtn" onClick={() => sellPercent(p)}>{p}%</button>)
                  }
                </div>
                {mode === 'sell' && <div className="info-row"><span style={{color:'var(--text3)'}}>Your balance</span><span>{fmt(balN, 2)} ${symbol}</span></div>}
                <div className="info-row"><span style={{color:'var(--text3)'}}>You receive</span><span>{mode === 'buy' ? (tokensOut ? fmt(num(tokensOut), 0) + ' $' + symbol : '—') : (plsOut ? fmt(num(plsOut), 4) + ' PLS' : '—')}</span></div>
                <div className="info-row"><span style={{color:'var(--text3)'}}>Price impact</span><span style={{color:'var(--yellow)'}}>{impact !== undefined ? '~' + impact.toFixed(2) + '%' : '—'}</span></div>
                <div className="info-row"><span style={{color:'var(--text3)'}}>Platform fee (1%)</span><span>{mode === 'buy' ? (buyFee ? fmt(num(buyFee), 4) + ' PLS' : '—') : (sellFee ? fmt(num(sellFee), 4) + ' PLS' : '—')}</span></div>
                {isConnected
                  ? <button className={'btn-buy' + (mode === 'sell' ? ' btn-sell-active' : '')} onClick={trade} disabled={!canTrade}>
                      {graduated ? 'Trading closed' : isPending ? 'Confirm in wallet…' : confirming ? 'Waiting…' : (mode === 'buy' ? 'Buy $' : 'Sell $') + symbol}
                    </button>
                  : <ConnectWallet className="btn-buy" style={{ width: '100%' }} />}
                {overBalance && <div className="msg err">Amount exceeds your balance.</div>}
                {error && <div className="msg err">{((error as {shortMessage?:string}).shortMessage ?? error.message).slice(0, 200)}</div>}
                {isSuccess && <div className="msg ok">Transaction confirmed.</div>}
                <div className="inp-disc">Slippage tolerance 2%. DYOR — meme tokens carry significant risk.</div>
              </div>

              <div className="info-card">
                <div className="ic-title">Token info</div>
                <div className="ic-row"><span className="ic-key">Contract</span><span className="ic-val mono">{short(tokenAddr)}</span></div>
                <div className="ic-row"><span className="ic-key">Creator</span><span className="ic-val mono">{short(info?.creator)}</span></div>
                <div className="ic-row"><span className="ic-key">Created</span><span className="ic-val">{created}</span></div>
                <div className="ic-row"><span className="ic-key">Total supply</span><span className="ic-val">{fmt(TOTAL_SUPPLY, 0)}</span></div>
                <div className="ic-row"><span className="ic-key">Decimals</span><span className="ic-val">18</span></div>
                <div className="ic-row"><span className="ic-key">Status</span><span className={'ic-val' + (graduated ? '' : ' green')}>{graduated ? 'Graduated' : 'Active — bonding'}</span></div>
                <div className="ic-row"><span className="ic-key">Anti-snipe</span><span className="ic-val">{info?.antiSnipe ? 'Enabled · 30s' : 'Off'}</span></div>
                <div className="ic-row"><span className="ic-key">Wallet cap</span><span className="ic-val">{info?.walletCap ? '2% max' : 'Off'}</span></div>
              </div>

              <HoldersCard tokenAddr={tokenAddr} creator={info?.creator} you={address} refreshKey={isSuccess ? 1 : 0} />
            </div>
          </div>
        </>
      )}
      <Footer />
    </div>
  )
}