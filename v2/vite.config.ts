import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const base = '/Harp-coach/v2/'

function serviceWorker(): Plugin {
  return {
    name: 'harpcoach-service-worker',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const hash = createHash('sha256')
      for (const file of Object.values(bundle)) {
        hash.update(file.fileName)
        hash.update(file.type === 'chunk' ? file.code : String(file.source))
      }
      const version = hash.digest('hex').slice(0, 12)
      const files = Object.values(bundle).map(file => `${base}${file.fileName}`)
      const precache = [...new Set([
        base,
        `${base}index.html`,
        `${base}manifest.webmanifest`,
        `${base}favicon.svg`,
        `${base}icon-192.png`,
        `${base}icon-512.png`,
        `${base}apple-touch-icon.png`,
        ...files
      ])]
      const template = readFileSync(new URL('./scripts/sw-template.js', import.meta.url), 'utf8')
      const source = template
        .replaceAll('__CACHE_VERSION__', version)
        .replace('__PRECACHE__', JSON.stringify(precache))
      this.emitFile({ type: 'asset', fileName: 'sw.js', source })
    }
  }
}

export default defineConfig({
  base,
  plugins: [react(), serviceWorker()]
})
