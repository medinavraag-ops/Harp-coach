import type { AppData } from '../types'
import { createEmptyData, normalizeBackup } from './backup'

const DATABASE_NAME = 'harpcoach-v2-vibe'
const STORE_NAME = 'state'
const DATA_KEY = 'app-data'
const LOCAL_KEY = 'harpcoach-v2-vibe:data'
const MIGRATION_KEY = 'harpcoach-v2-vibe:migration-v1'
const legacyKeys = {
  progress: 'hm-damien-v1',
  customSongs: 'hm-damien-songs-v1',
  customLicks: 'hm-damien-licks-v1',
  customRiffs: 'hm-damien-riffs-v1',
  songOverrides: 'hm-damien-overrides-v1'
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB indisponible'))
      return
    }
    const request = indexedDB.open(DATABASE_NAME, 1)
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME)
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function readIndexedData(): Promise<unknown> {
  const database = await openDatabase()
  return new Promise((resolve, reject) => {
    const request = database.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(DATA_KEY)
    request.onsuccess = () => {
      database.close()
      resolve(request.result)
    }
    request.onerror = () => {
      database.close()
      reject(request.error)
    }
  })
}

async function writeIndexedData(data: AppData): Promise<void> {
  const database = await openDatabase()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).put(data, DATA_KEY)
    transaction.oncomplete = () => {
      database.close()
      resolve()
    }
    transaction.onerror = () => {
      database.close()
      reject(transaction.error)
    }
  })
}

async function deleteIndexedData(): Promise<void> {
  const database = await openDatabase()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).delete(DATA_KEY)
    transaction.oncomplete = () => {
      database.close()
      resolve()
    }
    transaction.onerror = () => {
      database.close()
      reject(transaction.error)
    }
  })
}

function parseLocalValue(key: string): unknown {
  const value = localStorage.getItem(key)
  if (!value) return undefined
  try {
    return JSON.parse(value)
  } catch {
    return undefined
  }
}

export function readLegacyData(): AppData | null {
  try {
    const legacy = Object.fromEntries(
      Object.entries(legacyKeys).map(([key, storageKey]) => [key, parseLocalValue(storageKey)])
    )
    if (!Object.values(legacy).some(value => value !== undefined)) return null
    return normalizeBackup(legacy)
  } catch {
    return null
  }
}

export async function loadData(): Promise<AppData> {
  try {
    const stored = await readIndexedData()
    if (stored) return normalizeBackup(stored)
  } catch {}

  try {
    const local = localStorage.getItem(LOCAL_KEY)
    if (local) {
      try {
        const restored = normalizeBackup(JSON.parse(local))
        try {
          await writeIndexedData(restored)
        } catch {}
        return restored
      } catch {
        localStorage.removeItem(LOCAL_KEY)
      }
    }
  } catch {}

  let initial = createEmptyData()
  let markMigration = false
  try {
    if (!localStorage.getItem(MIGRATION_KEY)) {
      initial = readLegacyData() ?? initial
      markMigration = true
    }
  } catch {
    initial = readLegacyData() ?? initial
  }
  await saveData(initial)
  if (markMigration) {
    try {
      localStorage.setItem(MIGRATION_KEY, 'done')
    } catch {}
  }
  return initial
}

export async function saveData(data: AppData): Promise<void> {
  try {
    await writeIndexedData(data)
  } catch {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(data))
  }
}

export async function clearData(): Promise<AppData> {
  const empty = createEmptyData()
  try {
    await deleteIndexedData()
  } catch {}
  try {
    localStorage.removeItem(LOCAL_KEY)
    localStorage.setItem(MIGRATION_KEY, 'done')
  } catch {}
  await saveData(empty)
  return empty
}
