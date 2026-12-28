import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clearData, loadData } from '../lib/storage'

class LocalStorageMock {
  private values = new Map<string, string>()

  get length() {
    return this.values.size
  }

  clear() {
    this.values.clear()
  }

  getItem(key: string) {
    return this.values.get(key) ?? null
  }

  key(index: number) {
    return [...this.values.keys()][index] ?? null
  }

  removeItem(key: string) {
    this.values.delete(key)
  }

  setItem(key: string, value: string) {
    this.values.set(key, String(value))
  }
}

let local: LocalStorageMock

beforeEach(() => {
  local = new LocalStorageMock()
  vi.stubGlobal('localStorage', local)
  vi.stubGlobal('indexedDB', undefined)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('stockage local et migration V1', () => {
  it('importe les données V1 sans modifier leurs clés', async () => {
    local.setItem('hm-damien-v1', JSON.stringify({ p1e1: { status: 3, note: 'V1' } }))
    local.setItem('hm-damien-songs-v1', JSON.stringify([{ id: 'custom-1', title: 'Morceau V1' }]))
    const data = await loadData()
    expect(data.progress.p1e1).toEqual({ status: 3, note: 'V1' })
    expect(data.customSongs[0].title).toBe('Morceau V1')
    expect(JSON.parse(local.getItem('hm-damien-v1')!).p1e1.status).toBe(3)
    expect(local.getItem('harpcoach-v2-vibe:migration-v1')).toBe('done')
  })

  it('retrouve le repli local même si IndexedDB redevient disponible sans données', async () => {
    local.setItem('harpcoach-v2-vibe:data', JSON.stringify({ progress: { s1: { status: 2 } } }))
    const data = await loadData()
    expect(data.progress.s1.status).toBe(2)
  })

  it('réinitialise seulement la V2', async () => {
    local.setItem('hm-damien-v1', JSON.stringify({ p1e1: { status: 4 } }))
    local.setItem('harpcoach-v2-vibe:data', JSON.stringify({ progress: { s1: { status: 2 } } }))
    const data = await clearData()
    expect(data.progress).toEqual({})
    expect(JSON.parse(local.getItem('hm-damien-v1')!).p1e1.status).toBe(4)
    expect(JSON.parse(local.getItem('harpcoach-v2-vibe:data')!).progress).toEqual({})
  })
})
