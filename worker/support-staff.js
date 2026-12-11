import { notFound, privateResponse } from './private-response.js'

const canonicalHost = 'support.edgetools.app'
const routePrefix = '/staff'

// Keyhole (vendored, see vendor/keyhole/SOURCE.md) talks to Bitcoin backends from the
// browser. Allow only Edge's own BTC Blockbook servers plus the two public Esplora APIs
// shown in its settings; every other host stays blocked so an xpub's addresses can't be
// sent anywhere else. Its UI libraries inject styles at runtime, so inline styles are
// allowed on this route only. Scripts stay 'self'.
const keyholePrefix = '/keyhole/'
export const keyholeCsp = [
  "default-src 'self'",
  "connect-src 'self' wss://btc-eu1.edge.app wss://btc-wusa1.edge.app https://mempool.space https://blockstream.info",
  "img-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'"
].join('; ')

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.hostname !== canonicalHost) return notFound()

    if (url.pathname === routePrefix) {
      return privateResponse(Response.redirect(`${url.origin}${routePrefix}/`, 308))
    }

    if (!url.pathname.startsWith(`${routePrefix}/`)) return notFound()

    url.pathname = url.pathname.slice(routePrefix.length) || '/'
    const assetRequest = new Request(url, request)
    const overrides = url.pathname.startsWith(keyholePrefix) || url.pathname === '/keyhole'
      ? { 'Content-Security-Policy': keyholeCsp }
      : {}
    return privateResponse(await env.ASSETS.fetch(assetRequest), overrides)
  }
}
