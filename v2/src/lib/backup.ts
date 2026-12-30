import type { AppData, JamLink, ProgressEntry, Song } from '../types'
import { safeYoutubeUrl } from './youtube'

const bundleKeys = ['progress', 'customSongs', 'customLicks', 'customRiffs', 'songOverrides', 'jamLinks', 'settings']

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function optionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined
}

function normalizeProgress(value: unknown): Record<string, ProgressEntry> {
  if (!isRecord(value)) return {}
  return Object.fromEntries(
    Object.entries(value)
      .filter((entry): entry is [string, Record<string, unknown>] => isRecord(entry[1]))
      .map(([id, entry]) => {
        const status = typeof entry.status === 'number' && Number.isFinite(entry.status)
          ? Math.min(4, Math.max(0, Math.round(entry.status)))
          : 0
        return [id, { ...entry, status }] as [string, ProgressEntry]
      })
  )
}

function normalizeSongs(value: unknown): Song[] {
  return Array.isArray(value) ? value as Song[] : []
}

function normalizeJamLinks(value: unknown): JamLink[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  return value.flatMap((item, index) => {
    if (!isRecord(item)) return []
    const title = optionalString(item.title)
    const url = safeYoutubeUrl(item.url)
    if (!title || !url) return []
    const id = optionalString(item.id) ?? `jam-import-${index + 1}`
    if (seen.has(id)) return []
    seen.add(id)
    const description = optionalString(item.description)
    const category = optionalString(item.category)
    const key = optionalString(item.key)
    const position = optionalString(item.position)
    const bpm = typeof item.bpm === 'number' && Number.isFinite(item.bpm)
      ? Math.min(240, Math.max(30, Math.round(item.bpm)))
      : null
    return [{
      id,
      title,
      url,
      ...(description ? { description } : {}),
      ...(category ? { category } : {}),
      ...(key ? { key } : {}),
      ...(position ? { position } : {}),
      ...(bpm !== null ? { bpm } : {})
    }]
  })
}

export function createEmptyData(now = new Date().toISOString()): AppData {
  return {
    version: 2,
    updatedAt: now,
    progress: {},
    customSongs: [],
    customLicks: [],
    customRiffs: [],
    songOverrides: {},
    jamLinks: [],
    settings: { name: '', wakeLock: true, metronomeBpm: 80 }
  }
}

export function normalizeBackup(input: unknown, now = new Date().toISOString()): AppData {
  if (!isRecord(input)) throw new Error('La sauvegarde doit contenir un objet JSON.')
  const source = bundleKeys.some(key => key in input) ? input : { progress: input }
  const empty = createEmptyData(now)
  const overrides = isRecord(source.songOverrides) ? source.songOverrides : {}
  const settings = isRecord(source.settings) ? source.settings : {}

  return {
    version: 2,
    updatedAt: typeof source.updatedAt === 'string' ? source.updatedAt : now,
    progress: normalizeProgress(source.progress),
    customSongs: normalizeSongs(source.customSongs),
    customLicks: normalizeSongs(source.customLicks),
    customRiffs: normalizeSongs(source.customRiffs),
    songOverrides: overrides as AppData['songOverrides'],
    jamLinks: normalizeJamLinks(source.jamLinks),
    settings: {
      name: typeof settings.name === 'string' ? settings.name : empty.settings.name,
      wakeLock: typeof settings.wakeLock === 'boolean' ? settings.wakeLock : empty.settings.wakeLock,
      metronomeBpm: typeof settings.metronomeBpm === 'number' && Number.isFinite(settings.metronomeBpm)
        ? Math.min(240, Math.max(30, Math.round(settings.metronomeBpm)))
        : empty.settings.metronomeBpm
    }
  }
}

export function serializeBackup(data: AppData): string {
  return `${JSON.stringify({
    version: 2,
    updatedAt: data.updatedAt,
    progress: data.progress,
    customSongs: data.customSongs,
    customLicks: data.customLicks,
    customRiffs: data.customRiffs,
    songOverrides: data.songOverrides,
    jamLinks: data.jamLinks,
    settings: data.settings
  }, null, 2)}\n`
}

export function parseBackup(text: string): AppData {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new Error('Ce fichier ne contient pas un JSON valide.')
  }
  return normalizeBackup(parsed)
}
