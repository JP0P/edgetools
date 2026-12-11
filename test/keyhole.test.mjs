import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import { join, relative, resolve } from 'node:path'
import test from 'node:test'

import supportStaffWorker from '../worker/support-staff.js'

const repositoryRoot = resolve(import.meta.dirname, '..')
const keyholeRoot = resolve(repositoryRoot, 'apps', 'keyhole')

async function listFiles(dir) {
  const out = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...await listFiles(path))
    else out.push(path)
  }
  return out.sort()
}

const assets = { async fetch(request) { return new Response('asset', { headers: { 'X-Asset-Path': new URL(request.url).pathname } }) } }

test('vendored Keyhole matches the checksums recorded in SOURCE.md', async () => {
  const source = await readFile(resolve(repositoryRoot, 'vendor', 'keyhole', 'SOURCE.md'), 'utf8')
  const files = await listFiles(keyholeRoot)
  assert.ok(files.length > 0)
  for (const file of files) {
    const sum = createHash('sha256').update(await readFile(file)).digest('hex')
    assert.ok(source.includes(`${sum}  ${relative(keyholeRoot, file)}`), `unrecorded or changed file: ${file}`)
  }
})

test('vendored Keyhole has no inline scripts and defaults to Edge Blockbook', async () => {
  const html = await readFile(resolve(keyholeRoot, 'index.html'), 'utf8')
  for (const tag of html.match(/<script\b[^>]*>/g) ?? []) assert.match(tag, /\ssrc="\/staff\/keyhole\//, tag)
  const bundle = (await Promise.all((await listFiles(keyholeRoot)).filter(f => f.endsWith('.js')).map(f => readFile(f, 'utf8')))).join('\n')
  assert.ok(bundle.includes('https://btc-eu1.edge.app'), 'Edge EU Blockbook preset missing')
  assert.ok(bundle.includes('https://btc-wusa1.edge.app'), 'Edge US West Blockbook preset missing')
  assert.ok(!/url:`https:\/\/btc[12]\.trezor\.io`/.test(bundle), 'mainnet Trezor preset still present')
  assert.ok(bundle.includes("backend:`blockbook`"), 'Blockbook is not the default backend')
})

test('Keyhole route gets a narrow connect-src; other Support routes keep the default CSP', async () => {
  const keyhole = await supportStaffWorker.fetch(new Request('https://support.edgetools.app/staff/keyhole/'), { ASSETS: assets })
  assert.equal(keyhole.headers.get('X-Asset-Path'), '/keyhole/')
  assert.equal(keyhole.headers.get('Cache-Control'), 'private, no-store')
  const csp = keyhole.headers.get('Content-Security-Policy')
  const connect = csp.split(';').map(s => s.trim()).find(s => s.startsWith('connect-src')).split(/\s+/).slice(1)
  assert.deepEqual(connect.sort(), ["'self'", 'https://blockstream.info', 'https://mempool.space', 'wss://btc-eu1.edge.app', 'wss://btc-wusa1.edge.app'].sort())
  assert.match(csp, /script-src 'self'(;|$)/)
  assert.match(csp, /frame-ancestors 'none'/)

  const home = await supportStaffWorker.fetch(new Request('https://support.edgetools.app/staff/'), { ASSETS: assets })
  assert.doesNotMatch(home.headers.get('Content-Security-Policy'), /connect-src|unsafe-inline/)
})

test('Keyhole is copied only into the protected Support Staff output and linked from it', async () => {
  // Static check on purpose: calling build() here would race site-contract.test.mjs, which also
  // rebuilds dist/ in a parallel test process. check-links.mjs verifies the built link target in CI.
  const buildScript = await readFile(resolve(repositoryRoot, 'scripts', 'build.mjs'), 'utf8')
  const copies = buildScript.match(/resolve\(repositoryRoot, 'apps', 'keyhole'\)[^\n]*/g) ?? []
  assert.equal(copies.length, 1)
  assert.match(copies[0], /resolve\(supportStaffOutput, 'keyhole'\)/)
  const home = await readFile(resolve(repositoryRoot, 'apps', 'support-staff', 'index.html'), 'utf8')
  assert.match(home, /href="https:\/\/support\.edgetools\.app\/staff\/keyhole\/"/)
  for (const page of ['apps/hub/index.html', 'apps/support/index.html', 'apps/staff/index.html']) {
    assert.doesNotMatch(await readFile(resolve(repositoryRoot, page), 'utf8'), /keyhole/i, page)
  }
})
