import type { ReactNode } from 'react'
import Navbar from './Navbar'
import Footer from './Footer'

const CSS = `
.doc-wrap{max-width:860px;margin:0 auto;padding:36px 20px 64px;font-family:var(--font-inter),Inter,sans-serif;color:var(--text-primary);}
.doc-kicker{font-family:var(--font-mono),monospace;font-size:10.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--accent);margin-bottom:10px;}
.doc-title{font-family:var(--font-display),var(--font-inter),sans-serif;font-size:34px;font-weight:750;letter-spacing:-.04em;line-height:1.1;margin-bottom:8px;}
.doc-sub{font-size:13.5px;color:var(--text-muted);line-height:1.65;max-width:640px;}
.doc-updated{font-size:11.5px;color:var(--text-faint);margin-top:10px;}
.doc-toc{display:flex;flex-wrap:wrap;gap:6px;margin:22px 0 6px;}
.doc-toc a{font-size:11.5px;font-weight:650;color:var(--text-muted);text-decoration:none;border:1px solid var(--border);background:var(--bg-card);border-radius:999px;padding:5px 11px;backdrop-filter:blur(12px);}
.doc-toc a:hover{color:var(--text-primary);border-color:var(--border-hover);}
.doc-card{background:var(--bg-card);border:1px solid var(--border);box-shadow:var(--glass-shadow);backdrop-filter:blur(16px) saturate(1.25);border-radius:14px;padding:26px 28px;margin-top:18px;}
.doc-content h2{font-family:var(--font-display),var(--font-inter),sans-serif;font-size:19px;font-weight:750;letter-spacing:-.03em;margin:30px 0 10px;scroll-margin-top:70px;}
.doc-content h2:first-child{margin-top:2px;}
.doc-content h3{font-size:14px;font-weight:750;margin:20px 0 7px;}
.doc-content p{font-size:13.5px;line-height:1.75;color:var(--text-secondary);margin-bottom:11px;}
.doc-content ul,.doc-content ol{margin:0 0 12px 18px;}
.doc-content li{font-size:13.5px;line-height:1.75;color:var(--text-secondary);margin-bottom:5px;}
.doc-content strong{color:var(--text-primary);}
.doc-content a{color:var(--accent);text-decoration:none;font-weight:650;}
.doc-content a:hover{text-decoration:underline;}
.doc-content code{font-family:var(--font-mono),monospace;font-size:12px;background:var(--bg-subtle);border:1px solid var(--border);border-radius:5px;padding:1px 6px;color:var(--text-secondary);word-break:break-all;}
.doc-table{width:100%;border-collapse:collapse;margin:8px 0 14px;font-size:13px;}
.doc-table th{text-align:left;font-size:10.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--text-faint);padding:8px 10px;border-bottom:1px solid var(--border-strong);}
.doc-table td{padding:9px 10px;border-bottom:1px solid var(--border-subtle);color:var(--text-secondary);vertical-align:top;}
.doc-table td:first-child{color:var(--text-primary);font-weight:650;white-space:nowrap;}
.doc-note{border:1px solid var(--accent-border);background:var(--accent-gradient-soft);border-radius:10px;padding:13px 15px;font-size:12.5px;line-height:1.7;color:var(--text-secondary);margin:14px 0;}
.doc-warn{border:1px solid rgba(251,77,109,.35);background:var(--danger-bg);border-radius:10px;padding:13px 15px;font-size:12.5px;line-height:1.7;color:var(--text-secondary);margin:14px 0;}
@media(max-width:640px){.doc-card{padding:20px 17px;}.doc-title{font-size:27px;}.doc-table td:first-child{white-space:normal;}}
`

export interface DocSection {
  id: string
  label: string
}

export default function DocShell({
  kicker,
  title,
  sub,
  updated,
  sections,
  children,
}: {
  kicker: string
  title: string
  sub: string
  updated?: string
  sections: DocSection[]
  children: ReactNode
}) {
  return (
    <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <style>{CSS}</style>
      <Navbar />
      <div className="doc-wrap" style={{ flex: 1, width: '100%' }}>
        <div className="doc-kicker">{kicker}</div>
        <h1 className="doc-title">{title}</h1>
        <p className="doc-sub">{sub}</p>
        {updated && <div className="doc-updated">{updated}</div>}
        <nav className="doc-toc" aria-label="On this page">
          {sections.map((s) => (
            <a key={s.id} href={`#${s.id}`}>{s.label}</a>
          ))}
        </nav>
        <div className="doc-card doc-content">{children}</div>
      </div>
      <Footer />
    </main>
  )
}
