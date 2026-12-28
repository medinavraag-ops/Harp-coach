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
  extract('const LEXIQUE =', '// --- DATA EXERCICES'),
  extract('const PHASES =', 'const SONGS ='),
  extract('const SONGS =', 'const STATUS ='),
  extract('const STATUS =', '// ============================================================'),
  extract('const HARMONICA_BLOW_MIDI', 'function midiForNote')
].join('\n')

const context = vm.createContext({})
vm.runInContext(`${source}\nthis.legacy = { LEXIQUE, PHASES, SONGS, STATUS, HARMONICA_BLOW_MIDI, HARMONICA_DRAW_MIDI, MAX_BEND_SEMITONES, BLUES_12_BARS }`, context)
const legacy = JSON.parse(JSON.stringify(context.legacy))
const output = {
  lexicon: legacy.LEXIQUE,
  phases: legacy.PHASES,
  songs: legacy.SONGS,
  statuses: legacy.STATUS,
  blues: legacy.BLUES_12_BARS,
  harmonica: {
    blowMidi: legacy.HARMONICA_BLOW_MIDI,
    drawMidi: legacy.HARMONICA_DRAW_MIDI,
    maxBendSemitones: legacy.MAX_BEND_SEMITONES
  }
}

mkdirSync(new URL('../src/data/', import.meta.url), { recursive: true })
writeFileSync(new URL('../src/data/legacy.json', import.meta.url), `${JSON.stringify(output, null, 2)}\n`)
console.log(`${output.phases.length} phases, ${output.songs.length} chansons, ${output.lexicon.length} catégories de lexique et ${output.blues.length} mesures importées`)
