import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Hostname routing for the two Port369 surfaces, one codebase:
//   port369.com / www.port369.com -> landing page (rewritten from /landing)
//   app.port369.com               -> launchpad app (existing routes)
//   anything else (localhost, *.vercel.app previews)
//                                 -> launchpad at /, landing at /landing
//                                    (or /?landing=1), so both can be
//                                    previewed before the app subdomain
//                                    DNS is live.
//
// Pre-launch gate: while the launchpad is not public, app.port369.com
// (and the public *.vercel.app deployment URL) show a Coming soon page
// to everyone except the owner. The owner opens the app once with
// ?akses=<code>, where <code> is the APP_GATE_CODE server env var; that
// sets an httpOnly cookie and redirects to the clean URL. ?keluar=1
// clears the cookie again. If APP_GATE_CODE is not set, nobody can
// pass the gate. Remove this gate when the launchpad goes public.

const LANDING_HOSTS = new Set(['port369.com', 'www.port369.com'])
const APP_HOST = 'app.port369.com'
const LANDING_ORIGIN = 'https://port369.com'

// Launchpad-only routes: on the landing domain they redirect to the app.
const APP_ONLY = ['/create', '/token', '/profile', '/admin']

// Public info pages stay reachable even behind the gate.
const GATE_PUBLIC = ['/docs', '/terms', '/privacy', '/coming-soon']

const GATE_COOKIE = 'port369_gate'
const GATE_COOKIE_MAX_AGE = 60 * 60 * 24 * 30 // 30 days

function isAppOnly(pathname: string) {
  return APP_ONLY.some((p) => pathname === p || pathname.startsWith(`${p}/`))
}

function isGatePublic(pathname: string) {
  return GATE_PUBLIC.some((p) => pathname === p || pathname.startsWith(`${p}/`))
}

// The cookie never holds the code itself, only its hash, so a leaked
// cookie value does not reveal the code. Rotating APP_GATE_CODE
// invalidates every previously issued cookie.
async function gateToken(code: string) {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(`port369-gate:${code}`),
  )
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

function timingSafeEqual(a: string, b: string) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

async function appGate(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl
  const code = process.env.APP_GATE_CODE

  // Owner sign-out: drop the cookie and land on the clean URL.
  if (searchParams.get('keluar') === '1') {
    const url = request.nextUrl.clone()
    url.searchParams.delete('keluar')
    const response = NextResponse.redirect(url)
    response.cookies.set(GATE_COOKIE, '', { path: '/', maxAge: 0 })
    return response
  }

  // Owner sign-in attempt.
  const attempt = searchParams.get('akses')
  if (attempt !== null) {
    const url = request.nextUrl.clone()
    url.searchParams.delete('akses')
    if (code && timingSafeEqual(attempt, code)) {
      const response = NextResponse.redirect(url)
      response.cookies.set(GATE_COOKIE, await gateToken(code), {
        httpOnly: true,
        secure: request.nextUrl.protocol === 'https:',
        sameSite: 'lax',
        path: '/',
        maxAge: GATE_COOKIE_MAX_AGE,
      })
      return response
    }
    // Wrong code (or gate code not configured): strip the parameter so
    // it does not linger in the address bar, stay on Coming soon.
    return NextResponse.redirect(url)
  }

  if (isGatePublic(pathname)) {
    return NextResponse.next()
  }

  const cookie = request.cookies.get(GATE_COOKIE)?.value
  if (code && cookie && timingSafeEqual(cookie, await gateToken(code))) {
    return NextResponse.next()
  }

  // Closed to the public: API routes get a plain 403, pages get the
  // Coming soon screen at the URL they asked for.
  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'Coming soon' }, { status: 403 })
  }
  const url = request.nextUrl.clone()
  url.pathname = '/coming-soon'
  url.search = ''
  return NextResponse.rewrite(url)
}

export async function proxy(request: NextRequest) {
  const host = (request.headers.get('host') ?? '').split(':')[0].toLowerCase()
  const { pathname, searchParams } = request.nextUrl

  if (host === APP_HOST) {
    // The landing lives on the main domain only.
    if (pathname === '/landing') {
      return NextResponse.redirect(new URL('/', LANDING_ORIGIN))
    }
    return appGate(request)
  }

  if (LANDING_HOSTS.has(host)) {
    if (pathname === '/') {
      const url = request.nextUrl.clone()
      url.pathname = '/landing'
      return NextResponse.rewrite(url)
    }
    if (isAppOnly(pathname)) {
      const url = new URL(pathname, `https://${APP_HOST}`)
      url.search = request.nextUrl.search
      return NextResponse.redirect(url)
    }
    if (pathname === '/coming-soon') {
      return NextResponse.redirect(new URL('/', LANDING_ORIGIN))
    }
    // Launchpad API routes (e.g. Pinata upload) belong to the app
    // surface; never serve them from the landing domain.
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Coming soon' }, { status: 403 })
    }
    // /landing, /docs, /terms, /privacy and assets pass through.
    return NextResponse.next()
  }

  // The public Vercel deployment URL serves the same launchpad, so it
  // sits behind the same gate. Localhost stays open for development.
  if (host.endsWith('.vercel.app')) {
    if (pathname === '/landing' || (pathname === '/' && searchParams.get('landing') === '1')) {
      return NextResponse.redirect(new URL('/', LANDING_ORIGIN))
    }
    return appGate(request)
  }

  // Local development: both surfaces reachable on the same host.
  if (pathname === '/' && searchParams.get('landing') === '1') {
    const url = request.nextUrl.clone()
    url.pathname = '/landing'
    url.search = ''
    return NextResponse.rewrite(url)
  }
  return NextResponse.next()
}

export const config = {
  // Run on pages only; skip Next internals and static files with an
  // extension (logo.png, wallets/*, favicon, ...).
  matcher: ['/((?!_next/|.*\\..*).*)'],
}
