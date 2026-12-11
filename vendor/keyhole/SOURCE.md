# Keyhole (vendored)

Bitcoin address reuse and exposed-public-key scanner, served to Support staff at
`https://support.edgetools.app/staff/keyhole/` behind the Support Staff Access gate.

- Upstream: https://github.com/callebtc/keyhole (MIT)
- Upstream commit: `f5c49dd9` (Merge pull request #1, Blockbook backend)
- Edge patch: `keyhole-edge.patch` in this folder (4 files, 12 lines):
  - mainnet Blockbook presets point at Edge's own servers (`btc-eu1.edge.app`,
    `btc-wusa1.edge.app`) instead of Trezor, and Blockbook is the default backend,
    so customer addresses are looked up on Edge infrastructure only;
  - the mainnet explorer link points at Edge's Blockbook explorer;
  - the inline theme script moved to `theme-init.js` so the page runs with
    `script-src 'self'`.
- Runtime limits: the Support Staff Worker sends a route-specific CSP for
  `/staff/keyhole/` whose `connect-src` allows only the two Edge Blockbook
  WebSockets, `mempool.space` and `blockstream.info`. Any other server entered in
  Keyhole's settings is blocked by the browser. Electrum needs a local TCP bridge and
  is not available on this static deployment.

## Security review (2026-12-11)

Reviewed the full upstream source at the commit above (about 10k lines). No backdoor
or exfiltration found:

- The xpub or descriptor is parsed and derived in the browser only. Network calls send
  derived addresses or script hashes to the selected backend, nothing else; there is no
  analytics, telemetry, remote script, `eval` or dynamic import.
- Private keys, WIF, xprv and seed phrases are detected and refused before any lookup.
- `localStorage` holds only theme, settings and a dismissed hint, never keys or results.
- The npm lockfile resolves only from `registry.npmjs.org`; `npm audit` reports
  0 production vulnerabilities; the only install script is the optional `fsevents`
  dev dependency (macOS).
- The dev-only Electrum WebSocket bridge (`server/electrumBridge.ts`) is not part of
  this static bundle.

## Rebuild and verify

```bash
git clone https://github.com/callebtc/keyhole && cd keyhole
git checkout f5c49dd9 && git am /path/to/edgetools/vendor/keyhole/keyhole-edge.patch
npm ci --ignore-scripts
BASE_PATH=/staff/keyhole/ VITE_ELECTRUM_BRIDGE=off npm run build
rm dist/og.png
diff -r dist /path/to/edgetools/apps/keyhole   # must print nothing
```

The build is reproducible. Expected SHA-256 of `apps/keyhole/`:

```text
a3058aeb3d10d3b505bdb6877135e671a66001eee7c8f1ed7675313121792e3d  assets/index-B9g-kgfe.css
4aad31991f0e2d5aab5d9a5f0c96ec1578e99410e0b41af62388495c978aca50  assets/index-CGYVj_4-.js
7ae4cae72e25ff35dd81c5e6880d39f4998eea3655ac38ecb9f307e6ddf42684  index.html
53d96a4fd1a42adfe6e8be5224996daba53e5f1b2adac938d077cc57be51f625  theme-init.js
```
