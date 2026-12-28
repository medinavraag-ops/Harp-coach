import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import vm from 'node:vm'

const html = readFileSync(new URL('../../public/index.html', import.meta.url), 'utf8')
const inlineScript = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
  .map(match => match[1])
  .find(script => script.includes('const PHASES'))

if (!inlineScript) throw new Error('Données V1 introuvables')

function extract(start, end) {
  const startIndex = inlineScript.indexOf(start)
  if (startIndex < 0) throw new Error(`Repère introuvable : ${start}`)
  const endIndex = inlineScript.indexOf(end, startIndex + start.length)
  if (endIndex < 0) throw new Error(`Repère introuvable : ${end}`)
  return inlineScript.slice(startIndex, endIndex)
}

const source = [
  extract('const PHASES =', 'const SONGS ='),
  extract('const SONGS =', 'const STATUS ='),
  extract('const STATUS =', '// ============================================================'),
  extract('const BLUES_12_BARS =', 'function midiForNote')
].join('\n')

const context = vm.createContext({})
vm.runInContext(`${source}\nthis.legacy = { PHASES, SONGS, STATUS, BLUES_12_BARS }`, context)
const legacy = JSON.parse(JSON.stringify(context.legacy))
const output = {
  phases: legacy.PHASES,
  songs: legacy.SONGS,
  statuses: legacy.STATUS,
  blues: legacy.BLUES_12_BARS
}

mkdirSync(new URL('../src/data/', import.meta.url), { recursive: true })
writeFileSync(new URL('../src/data/legacy.json', import.meta.url), `${JSON.stringify(output, null, 2)}\n`)
console.log(`${output.phases.length} phases, ${output.songs.length} chansons et ${output.blues.length} mesures importées`)
