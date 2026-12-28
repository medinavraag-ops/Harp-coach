import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { resolve, extname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../.pages/', import.meta.url))
const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png'
}

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://127.0.0.1')
    let pathname = decodeURIComponent(url.pathname)
    if (pathname.startsWith('/Harp-coach/')) pathname = pathname.slice('/Harp-coach'.length)
    if (pathname.endsWith('/')) pathname += 'index.html'
    const path = resolve(root, `.${pathname}`)
    if (!path.startsWith(root)) throw new Error('Chemin refusé')
    const body = await readFile(path)
    response.writeHead(200, { 'content-type': contentTypes[extname(path)] ?? 'application/octet-stream' })
    response.end(body)
  } catch {
    response.writeHead(404)
    response.end('Not found')
  }
})

await new Promise(resolveListen => server.listen(0, '127.0.0.1', resolveListen))
const address = server.address()
const origin = `http://127.0.0.1:${address.port}`

function check(condition, message) {
  if (!condition) throw new Error(message)
}

try {
  const v1Response = await fetch(`${origin}/Harp-coach/`)
  const v1 = await v1Response.text()
  check(v1Response.ok && v1.includes('<title>Harmonica - Mon carnet</title>'), 'La V1 ne répond pas correctement')

  const v2Response = await fetch(`${origin}/Harp-coach/v2/`)
  const v2 = await v2Response.text()
  check(v2Response.ok && v2.includes('<title>HarpCoach V2 Vibe</title>'), 'La V2 ne répond pas correctement')

  const assets = [...v2.matchAll(/(?:src|href)="(\/Harp-coach\/v2\/assets\/[^"]+)"/g)].map(match => match[1])
  check(assets.length >= 2, 'Les assets V2 sont absents')
  for (const asset of assets) {
    const response = await fetch(`${origin}${asset}`)
    check(response.ok, `Asset indisponible : ${asset}`)
  }

  const manifestResponse = await fetch(`${origin}/Harp-coach/v2/manifest.webmanifest`)
  const manifest = await manifestResponse.json()
  check(manifest.name === 'HarpCoach V2 Vibe' && manifest.icons.length === 2, 'Manifeste PWA invalide')

  const workerResponse = await fetch(`${origin}/Harp-coach/v2/sw.js`)
  const worker = await workerResponse.text()
  check(workerResponse.ok && worker.includes('/Harp-coach/v2/assets/'), 'Service worker incomplet')

  console.log('SMOKE_LOCAL_OK V1=/Harp-coach/ V2=/Harp-coach/v2/ assets=OK manifest=OK service-worker=OK')
} finally {
  await new Promise(resolveClose => server.close(resolveClose))
}
