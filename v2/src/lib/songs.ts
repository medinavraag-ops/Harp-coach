import type { AppData, Song } from '../types'

export function updateSongInData(data: AppData, id: string, updates: Partial<Song>): AppData {
  let found = false
  const updateItems = (items: Song[]) => {
    if (!items.some(song => song.id === id)) return items
    found = true
    return items.map(song => song.id === id ? { ...song, ...updates } : song)
  }

  const customSongs = updateItems(data.customSongs)
  const customLicks = updateItems(data.customLicks)
  const customRiffs = updateItems(data.customRiffs)
  if (found) return { ...data, customSongs, customLicks, customRiffs }

  return {
    ...data,
    songOverrides: {
      ...data.songOverrides,
      [id]: { ...data.songOverrides[id], ...updates }
    }
  }
}
