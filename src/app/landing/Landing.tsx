'use client'

import { useEffect, useRef, useState } from 'react'

const CSS = `
.lp{min-height:100dvh;background:#07040f;color:#f8f4ff;font-family:var(--font-inter),Inter,sans-serif;overflow-x:clip;position:relative;}
.lp *,.lp *::before,.lp *::after{box-sizing:border-box;}
.lp a{text-decoration:none;color:inherit;}
.lp-glow{position:absolute;inset:0;pointer-events:none;background:radial-gradient(720px 420px at 50% -60px,rgba(124,58,237,.34),transparent 65%),radial-gradient(560px 380px at 85% 30%,rgba(236,72,153,.10),transparent 65%);}
@keyframes lp-breathe{0%,100%{opacity:.75;transform:scale(1);}50%{opacity:1;transform:scale(1.06);}}
.lp-glow{animation:lp-breathe 16s ease-in-out infinite;transform-origin:50% 0;}
.lp-nav{position:relative;z-index:5;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;height:68px;padding:0 28px;border-bottom:1px solid rgba(196,181,253,.12);background:rgba(10,6,22,.72);backdrop-filter:blur(16px);}
.lp-brand{display:flex;align-items:center;gap:11px;justify-self:start;}
.lp-brand img{width:42px;height:42px;border-radius:11px;border:1px solid rgba(217,70,239,.35);box-shadow:0 8px 26px rgba(192,38,211,.30);display:block;}
.lp-brand-name{font-family:var(--font-display),sans-serif;font-size:21px;font-weight:800;letter-spacing:-.03em;}
.lp-brand-name b{background:linear-gradient(90deg,#a855f7,#ec4899);-webkit-background-clip:text;background-clip:text;color:transparent;font-weight:800;}
.lp-menu{display:flex;gap:34px;justify-self:center;}
.lp-menu a{font-size:15px;font-weight:600;color:#cdbcf2;transition:color .18s;position:relative;padding:6px 2px;pointer-events:auto;}
.lp-menu a::after{content:"";position:absolute;left:0;right:0;bottom:0;height:2px;border-radius:2px;background:linear-gradient(90deg,#a855f7,#ec4899);transform:scaleX(0);transform-origin:left;transition:transform .22s ease;pointer-events:none;}
.lp-menu a:hover{color:#fff;}
.lp-menu a:hover::after{transform:scaleX(1);}
.lp-wrap{position:relative;z-index:2;max-width:1080px;margin:0 auto;padding:0 24px;}
.lp-hero{text-align:center;padding:124px 0 116px;position:relative;}
.lp-pulse{position:absolute;left:50%;top:52%;transform:translate(-50%,-50%);width:min(920px,110vw);opacity:.5;pointer-events:none;}
.lp-pulse path{fill:none;stroke:url(#lp-grad);stroke-width:2;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:180 1400;stroke-dashoffset:1580;animation:lp-dash 9s ease-in-out infinite;}
@keyframes lp-dash{0%{stroke-dashoffset:1580;opacity:0;}12%{opacity:.9;}55%{stroke-dashoffset:0;opacity:.9;}72%,100%{stroke-dashoffset:-180;opacity:0;}}
.lp-badge{display:inline-flex;align-items:center;gap:9px;border:1px solid rgba(196,181,253,.24);background:rgba(27,17,49,.55);border-radius:999px;padding:9px 18px;font-family:var(--font-mono),monospace;font-size:12px;letter-spacing:.16em;color:#cdbcf2;position:relative;}
@keyframes lp-blink{0%,100%{opacity:1;box-shadow:0 0 0 0 rgba(34,201,138,.55);}50%{opacity:.65;box-shadow:0 0 0 6px rgba(34,201,138,0);}}
.lp-dot{width:8px;height:8px;border-radius:50%;background:#22c98a;animation:lp-blink 2.6s ease-in-out infinite;}
.lp-hero h1{font-family:var(--font-display),sans-serif;font-size:clamp(48px,7.6vw,88px);line-height:1.03;font-weight:800;letter-spacing:-.035em;margin:34px 0 0;position:relative;}
.lp-hero h1 .grad{background:linear-gradient(90deg,#7c3aed,#c026d3 52%,#ec4899);-webkit-background-clip:text;background-clip:text;color:transparent;}
.lp-sub{max-width:680px;margin:28px auto 0;font-size:19px;line-height:1.65;color:#b3a4d1;position:relative;}
.lp-ctas{display:flex;gap:16px;justify-content:center;flex-wrap:wrap;margin-top:46px;position:relative;}
.lp-btn{display:inline-flex;align-items:center;justify-content:center;gap:11px;flex:0 1 304px;padding:18px 24px;border-radius:14px;border:1px solid rgba(196,181,253,.34);background:rgba(27,17,49,.55);color:#e9e0fb;font-size:16px;font-weight:700;cursor:default;pointer-events:auto;transition:transform .2s ease,border-color .2s,background .2s,box-shadow .2s;}
.lp-btn:hover{transform:translateY(-2px);border-color:rgba(217,70,239,.85);background:rgba(56,33,98,.78);box-shadow:0 14px 36px rgba(192,38,211,.30),0 0 0 1px rgba(217,70,239,.25);}
.lp-btn:hover svg{stroke:#f0abfc;}
.lp-btn:hover .lp-soon{border-color:rgba(240,171,252,.9);color:#fff;}
.lp-btn svg{width:19px;height:19px;transition:stroke .2s;stroke:#c4b5fd;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0;}
.lp-soon{font-family:var(--font-mono),monospace;font-size:10px;letter-spacing:.14em;color:#f0abfc;border:1px solid rgba(217,70,239,.45);border-radius:999px;padding:3px 8px;transition:border-color .2s,color .2s;}
.lp-sec{padding:104px 0 8px;text-align:center;scroll-margin-top:24px;}
.lp-sec h2{font-family:var(--font-display),sans-serif;font-size:clamp(34px,5vw,50px);font-weight:800;letter-spacing:-.03em;margin:0;}
.lp-sec h2 .grad{background:linear-gradient(90deg,#a855f7,#ec4899);-webkit-background-clip:text;background-clip:text;color:transparent;}
.lp-sec-sub{color:#b3a4d1;font-size:16px;margin:14px auto 0;max-width:560px;line-height:1.6;}
.lp-cards{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:54px;text-align:left;}
.lp-card{border:1px solid rgba(196,181,253,.16);border-radius:22px;background:linear-gradient(180deg,rgba(35,21,64,.62),rgba(18,11,36,.72));padding:34px 32px 30px;position:relative;overflow:hidden;transition:transform .25s,border-color .25s,box-shadow .25s;}
.lp-card::before{content:"";position:absolute;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,#7c3aed,#c026d3,#ec4899);pointer-events:none;}
.lp-card:hover{transform:translateY(-6px);border-color:rgba(217,70,239,.70);box-shadow:0 28px 64px rgba(124,58,237,.34),0 0 0 1px rgba(217,70,239,.22);}
.lp-card:hover .lp-card-ico{background:rgba(192,38,211,.28);border-color:rgba(240,171,252,.65);}
.lp-card-ico{width:52px;height:52px;border-radius:15px;border:1px solid rgba(196,181,253,.22);background:rgba(124,58,237,.16);display:flex;align-items:center;justify-content:center;transition:background .25s,border-color .25s;}
.lp-card-ico svg{width:25px;height:25px;stroke:#d8b4fe;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;}
.lp-card h3{font-family:var(--font-display),sans-serif;font-size:27px;font-weight:800;letter-spacing:-.02em;margin:22px 0 0;display:flex;align-items:center;gap:11px;flex-wrap:wrap;}
.lp-card-addr{font-family:var(--font-mono),monospace;font-size:13px;color:#a78bda;margin-top:7px;}
.lp-card p{color:#b3a4d1;font-size:15px;line-height:1.65;margin:16px 0 0;}
.lp-feats{list-style:none;margin:22px 0 0;padding:0;display:grid;gap:13px;}
.lp-feats li{display:flex;gap:11px;font-size:14.5px;line-height:1.55;color:#b3a4d1;}
.lp-feats b{color:#f3edff;font-weight:700;}
.lp-check{color:#22c98a;font-weight:800;flex-shrink:0;}
.lp-card-btn{margin-top:28px;width:100%;padding:15px 20px;border-radius:13px;border:1px solid rgba(196,181,253,.24);background:rgba(27,17,49,.6);color:#cdbcf2;font-size:14.5px;font-weight:700;text-align:center;cursor:default;transition:border-color .2s,color .2s,background .2s;}
.lp-card:hover .lp-card-btn{border-color:rgba(217,70,239,.75);color:#fff;background:rgba(56,33,98,.72);}
.lp-tabs{display:inline-flex;gap:4px;border:1px solid rgba(196,181,253,.20);border-radius:14px;padding:4px;margin-top:36px;background:rgba(18,11,36,.6);}
.lp-tab{border:0;background:transparent;color:#b3a4d1;font-family:var(--font-inter),sans-serif;font-size:15px;font-weight:700;padding:12px 30px;border-radius:10px;cursor:pointer;transition:color .18s,background .18s;}
.lp-tab:not(.on):hover{color:#fff;background:rgba(124,58,237,.18);}
.lp-tab.on{background:linear-gradient(90deg,#7c3aed,#c026d3,#ec4899);color:#fff;box-shadow:0 10px 28px rgba(192,38,211,.32);}
.lp-steps{display:grid;grid-template-columns:repeat(3,1fr);gap:22px;margin-top:40px;text-align:left;}
.lp-step{border:1px solid rgba(196,181,253,.15);border-radius:20px;background:rgba(24,15,46,.58);padding:30px 28px;transition:transform .25s,border-color .25s,box-shadow .25s;}
.lp-step:hover{transform:translateY(-4px);border-color:rgba(217,70,239,.62);box-shadow:0 20px 48px rgba(124,58,237,.26);}
.lp-num{width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,#7c3aed,#ec4899);display:flex;align-items:center;justify-content:center;font-family:var(--font-display),sans-serif;font-weight:800;font-size:17px;box-shadow:0 10px 26px rgba(192,38,211,.35);}
.lp-step h3{font-family:var(--font-display),sans-serif;font-size:20px;font-weight:800;margin:20px 0 0;letter-spacing:-.015em;}
.lp-step p{color:#b3a4d1;font-size:14.5px;line-height:1.65;margin:11px 0 0;}
.lp-step code{font-family:var(--font-mono),monospace;font-size:13px;color:#d8b4fe;}
.lp-foot{margin-top:96px;border-top:1px solid rgba(196,181,253,.12);background:rgba(10,6,22,.66);position:relative;z-index:2;}
.lp-foot-in{max-width:1080px;margin:0 auto;padding:34px 24px 14px;display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap;}
.lp-foot-links{display:flex;gap:26px;flex-wrap:wrap;align-items:center;}
.lp-foot-links a{font-size:14px;font-weight:600;color:#cdbcf2;transition:color .18s;}
.lp-foot-links a:hover{color:#fff;text-decoration:underline;text-decoration-color:rgba(236,72,153,.8);text-underline-offset:5px;}
.lp-foot-soon{font-size:14px;font-weight:600;color:#75648f;cursor:default;display:inline-flex;gap:7px;align-items:center;}
.lp-copy{max-width:1080px;margin:0 auto;padding:0 24px 32px;font-size:13px;color:#75648f;}
.lp-reveal{transition:transform .7s cubic-bezier(.2,.7,.2,1),opacity .7s;}
.lp-reveal.pre{opacity:0;transform:translateY(22px);}
@media(max-width:860px){.lp-cards,.lp-steps{grid-template-columns:1fr;}.lp-menu{display:none;}.lp-nav{grid-template-columns:1fr;}.lp-hero{padding:80px 0 76px;}.lp-sec{padding:76px 0 8px;}.lp-btn{flex-basis:100%;max-width:380px;}}
@media(prefers-reduced-motion:reduce){.lp-glow,.lp-pulse path,.lp-dot{animation:none!important;}.lp-reveal{transition:none;}.lp-card,.lp-step{transition:none;}}
`

function CountUp({ to, suffix = '' }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [val, setVal] = useState(to)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return
        io.disconnect()
        const start = performance.now()
        const dur = 1100
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / dur)
          setVal(Math.round(to * (1 - Math.pow(1 - t, 3))))
          if (t < 1) raf = requestAnimationFrame(tick)
        }
        setVal(0)
        raf = requestAnimationFrame(tick)
      },
      { threshold: 0.4 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [to])
  return (
    <span ref={ref}>
      {val}
      {suffix}
    </span>
  )
}

const STEPS = {
  launchpad: [
    {
      title: 'Create your token',
      body: (
        <>
          Name it, set the ticker, add artwork. Supply is fixed at <code>1B</code> and trading opens on the bonding
          curve — no presale, no team allocation.
        </>
      ),
    },
    {
      title: 'Trade the curve',
      body: (
        <>
          Anyone can buy and sell against the curve with a <code>1%</code> fee. Anti-snipe protection and the{' '}
          <code>2%</code> wallet cap keep the open fair.
        </>
      ),
    },
    {
      title: 'Graduate to PulseX',
      body: (
        <>
          Fill the curve and liquidity migrates to PulseX automatically. The LP is burned, so the market can never be
          rugged from inside.
        </>
      ),
    },
  ],
  bot: [
    {
      title: 'Start the bot',
      body: (
        <>
          Open <code>@Port369Bot</code> in Telegram and fund your bot wallet with PLS. Your keys are encrypted and
          exportable anytime.
        </>
      ),
    },
    {
      title: 'Paste & trade',
      body: (
        <>
          Drop in a contract address, tap buy. Preset amounts, slippage control, and one-tap sells — including{' '}
          <code>Sell 50%</code> exits.
        </>
      ),
    },
    {
      title: 'Automate the rest',
      body: (
        <>
          Set limit orders, snipe new launches, or copy-trade wallets you follow. The bot watches the chain so you
          don&rsquo;t have to.
        </>
      ),
    },
  ],
} as const

export default function Landing() {
  const [tab, setTab] = useState<'launchpad' | 'bot'>('launchpad')
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const els = Array.from(root.querySelectorAll('.lp-reveal'))
    els.forEach((el) => el.classList.add('pre'))
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.remove('pre')
            io.unobserve(e.target)
          }
        })
      },
      { threshold: 0.12 },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <div className="lp" ref={rootRef}>
      <style>{CSS}</style>
      <div className="lp-glow" aria-hidden="true" />

      <nav className="lp-nav">
        <a href="/" className="lp-brand" aria-label="Port369 home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="Port369 logo" width={42} height={42} />
          <span className="lp-brand-name">
            PORT<b>369</b>
          </span>
        </a>
        <div className="lp-menu">
          <a href="#products">Products</a>
          <a href="#how">How it works</a>
          <a href="/docs">Docs</a>
        </div>
        <span aria-hidden="true" />
      </nav>

      <main className="lp-wrap">
        <section className="lp-hero">
          <svg className="lp-pulse" viewBox="0 0 920 160" aria-hidden="true">
            <defs>
              <linearGradient id="lp-grad" x1="0" x2="1">
                <stop offset="0%" stopColor="#7c3aed" />
                <stop offset="52%" stopColor="#c026d3" />
                <stop offset="100%" stopColor="#ec4899" />
              </linearGradient>
            </defs>
            <path d="M0 84 H300 L338 84 L362 44 L398 124 L434 20 L472 140 L502 84 H920" />
          </svg>
          <span className="lp-badge">
            <span className="lp-dot" />
            PULSECHAIN · CHAIN ID <CountUp to={369} />
          </span>
          <h1>
            Launch it. Trade it.
            <br />
            All from <span className="grad">Port369.</span>
          </h1>
          <p className="lp-sub">
            A fair-launch pad and a Telegram trading bot for PulseChain. Launch a token in minutes, trade it from your
            chat — no presale, no insider allocation.
          </p>
          <div className="lp-ctas">
            <span className="lp-btn" aria-disabled="true">
              <svg viewBox="0 0 24 24">
                <path d="M5 15c-1.5 1.2-2 5-2 5s3.8-.5 5-2M14 4c3-2 7-2 7-2s0 4-2 7l-7 7-5-5 7-7z" />
                <circle cx="15" cy="9" r="2" />
              </svg>
              Launchpad
              <span className="lp-soon">SOON</span>
            </span>
            <span className="lp-btn" aria-disabled="true">
              <svg viewBox="0 0 24 24">
                <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z" />
              </svg>
              Trade on Telegram
              <span className="lp-soon">SOON</span>
            </span>
          </div>
        </section>

        <section className="lp-sec lp-reveal" id="products">
          <h2>
            Two products, <span className="grad">one port</span>
          </h2>
          <p className="lp-sec-sub">Launch on the pad, trade from Telegram. Same chain, same tokens, same fair rules.</p>

          <div className="lp-cards">
            <article className="lp-card">
              <div className="lp-card-ico">
                <svg viewBox="0 0 24 24">
                  <path d="M5 15c-1.5 1.2-2 5-2 5s3.8-.5 5-2M14 4c3-2 7-2 7-2s0 4-2 7l-7 7-5-5 7-7z" />
                  <circle cx="15" cy="9" r="2" />
                </svg>
              </div>
              <h3>
                Launchpad <span className="lp-soon">SOON</span>
              </h3>
              <div className="lp-card-addr">app.port369.com · launching soon</div>
              <p>Create a token and open trading on a bonding curve in minutes. Everyone buys at the same curve — including the creator.</p>
              <ul className="lp-feats">
                <li>
                  <span className="lp-check">✓</span>
                  <span>
                    <b>Bonding curve</b> — price discovery from the first buy, <CountUp to={1} suffix="B" /> supply,{' '}
                    <CountUp to={1} suffix="%" /> fee.
                  </span>
                </li>
                <li>
                  <span className="lp-check">✓</span>
                  <span>
                    <b>Anti-snipe <CountUp to={30} suffix="s" /></b> — launch protection window so bots can&rsquo;t
                    front-run the open.
                  </span>
                </li>
                <li>
                  <span className="lp-check">✓</span>
                  <span>
                    <b>
                      <CountUp to={2} suffix="%" /> wallet cap
                    </b>{' '}
                    — no single wallet can corner the supply early.
                  </span>
                </li>
                <li>
                  <span className="lp-check">✓</span>
                  <span>
                    <b>Graduates to PulseX</b> — liquidity migrates and the LP is burned, permanently.
                  </span>
                </li>
              </ul>
              <div className="lp-card-btn" aria-disabled="true">
                Opening soon — follow on X for the drop
              </div>
            </article>

            <article className="lp-card">
              <div className="lp-card-ico">
                <svg viewBox="0 0 24 24">
                  <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z" />
                </svg>
              </div>
              <h3>
                Telegram Bot <span className="lp-soon">SOON</span>
              </h3>
              <div className="lp-card-addr">@Port369Bot · launching soon</div>
              <p>Trade Port369 and PulseX tokens without leaving Telegram. Paste a contract, tap buy, done — built for speed on launch day.</p>
              <ul className="lp-feats">
                <li>
                  <span className="lp-check">✓</span>
                  <span>
                    <b>Fast buy / sell</b> — one-tap trades with preset PLS amounts and slippage.
                  </span>
                </li>
                <li>
                  <span className="lp-check">✓</span>
                  <span>
                    <b>Sniper</b> — catch new Port369 launches the moment trading opens.
                  </span>
                </li>
                <li>
                  <span className="lp-check">✓</span>
                  <span>
                    <b>Limit orders</b> — set your entry and exit, the bot watches the curve for you.
                  </span>
                </li>
                <li>
                  <span className="lp-check">✓</span>
                  <span>
                    <b>Copy trade</b> — mirror wallets you trust, with your own size limits.
                  </span>
                </li>
              </ul>
              <div className="lp-card-btn" aria-disabled="true">
                Launching soon — follow on X for the drop
              </div>
            </article>
          </div>
        </section>

        <section className="lp-sec lp-reveal" id="how" style={{ paddingBottom: 40 }}>
          <h2>
            How it <span className="grad">works</span>
          </h2>
          <p className="lp-sec-sub">Three steps either way. Pick your side:</p>
          <div className="lp-tabs" role="tablist" aria-label="How it works">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'launchpad'}
              className={`lp-tab${tab === 'launchpad' ? ' on' : ''}`}
              onClick={() => setTab('launchpad')}
            >
              Launchpad
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'bot'}
              className={`lp-tab${tab === 'bot' ? ' on' : ''}`}
              onClick={() => setTab('bot')}
            >
              Telegram Bot
            </button>
          </div>
          <div className="lp-steps" key={tab}>
            {STEPS[tab].map((s, i) => (
              <article className="lp-step" key={s.title}>
                <div className="lp-num">{i + 1}</div>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="lp-foot">
        <div className="lp-foot-in">
          <a href="/" className="lp-brand" aria-label="Port369 home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="Port369 logo" width={42} height={42} />
            <span className="lp-brand-name">
              PORT<b>369</b>
            </span>
          </a>
          <nav className="lp-foot-links" aria-label="Footer">
            <span className="lp-foot-soon" aria-disabled="true">
              Launchpad <span className="lp-soon">SOON</span>
            </span>
            <a href="https://x.com/PORT369PLS" target="_blank" rel="noreferrer">
              X @PORT369PLS
            </a>
            <a href="/docs">Docs</a>
            <a href="/terms">Terms</a>
            <a href="/privacy">Privacy</a>
          </nav>
        </div>
        <div className="lp-copy">© 2026 Port369 · Built on PulseChain (369)</div>
      </footer>
    </div>
  )
}
