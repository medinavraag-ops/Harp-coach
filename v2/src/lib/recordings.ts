export interface StoredRecording {
  id: string
  exerciseId: string
  createdAt: string
  duration: number
  mimeType: string
  blob: Blob
}

const DATABASE_NAME = 'harpcoach-v2-recordings'
const STORE_NAME = 'recordings'

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB indisponible'))
      return
    }
    const request = indexedDB.open(DATABASE_NAME, 1)
    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        const store = database.createObjectStore(STORE_NAME, { keyPath: 'id' })
        store.createIndex('exerciseId', 'exerciseId', { unique: false })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Impossible d’ouvrir le stockage audio'))
  })
}

export async function listRecordings(exerciseId: string): Promise<StoredRecording[]> {
  const database = await openDatabase()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readonly')
    const request = transaction.objectStore(STORE_NAME).index('exerciseId').getAll(exerciseId)
    request.onsuccess = () => {
      const recordings = (request.result as StoredRecording[]).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      database.close()
      resolve(recordings)
    }
    request.onerror = () => {
      database.close()
      reject(request.error ?? new Error('Impossible de lire les enregistrements'))
    }
  })
}

export async function saveRecording(recording: StoredRecording): Promise<void> {
  const database = await openDatabase()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).put(recording)
    transaction.oncomplete = () => {
      database.close()
      resolve()
    }
    transaction.onerror = () => {
      database.close()
      reject(transaction.error ?? new Error('Impossible de sauvegarder l’enregistrement'))
    }
    transaction.onabort = () => {
      database.close()
      reject(transaction.error ?? new Error('Sauvegarde audio annulée'))
    }
  })
}

export async function deleteRecording(id: string): Promise<void> {
  const database = await openDatabase()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).delete(id)
    transaction.oncomplete = () => {
      database.close()
      resolve()
    }
    transaction.onerror = () => {
      database.close()
      reject(transaction.error ?? new Error('Impossible de supprimer l’enregistrement'))
    }
    transaction.onabort = () => {
      database.close()
      reject(transaction.error ?? new Error('Suppression audio annulée'))
    }
  })
}

export async function clearRecordings(): Promise<void> {
  const database = await openDatabase()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).clear()
    transaction.oncomplete = () => {
      database.close()
      resolve()
    }
    transaction.onerror = () => {
      database.close()
      reject(transaction.error ?? new Error('Impossible d’effacer les enregistrements'))
    }
    transaction.onabort = () => {
      database.close()
      reject(transaction.error ?? new Error('Effacement audio annulé'))
    }
  })
}

export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds))
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

export function recordingExtension(mimeType: string): string {
  const type = mimeType.toLowerCase().split(';')[0]
  const extensions: Record<string, string> = {
    'audio/webm': 'webm',
    'audio/mp4': 'm4a',
    'audio/ogg': 'ogg',
    'audio/wav': 'wav',
    'audio/aac': 'aac'
  }
  return extensions[type] ?? 'bin'
}

export function recordingFilename(recording: Pick<StoredRecording, 'exerciseId' | 'createdAt' | 'mimeType'>): string {
  const exerciseId = recording.exerciseId.replace(/[^a-zA-Z0-9_-]+/g, '-')
  const date = recording.createdAt.slice(0, 10)
  return `harpcoach-${exerciseId}-${date}.${recordingExtension(recording.mimeType)}`
}
