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

const LANDING_HOSTS = new Set(['port369.com', 'www.port369.com'])
const APP_HOST = 'app.port369.com'
const LANDING_ORIGIN = 'https://port369.com'

// Launchpad-only routes: on the landing domain they redirect to the app.
const APP_ONLY = ['/create', '/token', '/profile', '/admin']

function isAppOnly(pathname: string) {
  return APP_ONLY.some((p) => pathname === p || pathname.startsWith(`${p}/`))
}

export function proxy(request: NextRequest) {
  const host = (request.headers.get('host') ?? '').split(':')[0].toLowerCase()
  const { pathname, searchParams } = request.nextUrl

  if (host === APP_HOST) {
    // The landing lives on the main domain only.
    if (pathname === '/landing') {
      return NextResponse.redirect(new URL('/', LANDING_ORIGIN))
    }
    return NextResponse.next()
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
    // /landing, /docs, /terms, /privacy, /api/* and assets pass through.
    return NextResponse.next()
  }

  // Local development and Vercel preview deployments: both surfaces
  // reachable on the same host.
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
