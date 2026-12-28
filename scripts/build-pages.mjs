import { cpSync, existsSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const source = join(root, 'public')
const v2Build = join(root, 'v2', 'dist')
const output = join(root, '.pages')

if (!existsSync(join(v2Build, 'index.html'))) {
  throw new Error('Le build V2 est introuvable. Exécute npm --prefix v2 run build avant ce script.')
}

rmSync(output, { recursive: true, force: true })
cpSync(source, output, { recursive: true })
cpSync(v2Build, join(output, 'v2'), { recursive: true })

function filesUnder(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name)
    return entry.isDirectory() ? filesUnder(path) : [path]
  })
}

for (const path of filesUnder(source)) {
  const target = join(output, relative(source, path))
  if (!readFileSync(path).equals(readFileSync(target))) {
    throw new Error(`La copie V1 diffère de la source : ${relative(root, path)}`)
  }
}

if (!existsSync(join(output, 'v2', 'manifest.webmanifest'))) {
  throw new Error('Le manifeste PWA V2 est absent du site généré.')
}

if (!existsSync(join(output, 'v2', 'sw.js'))) {
  throw new Error('Le service worker V2 est absent du site généré.')
}

console.log(`Site Pages prêt : V1 identique dans ${relative(root, output)} et V2 dans ${join(relative(root, output), 'v2')}`)
