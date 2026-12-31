import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { SONGS } from '../data'
import { SONG_COURSES, withCourseDefault } from '../data/courses'
import { youtubeEmbedUrl, youtubeSearchUrl, youtubeVideoId } from '../lib/youtube'
import { YoutubePlayer } from '../components/YoutubePlayer'

describe('cours YouTube des chansons', () => {
  it('associe un cours direct unique et intégrable à chacune des 13 chansons historiques', () => {
    const coursedSongs = SONGS.filter(song => SONG_COURSES[song.id])
    expect(coursedSongs).toHaveLength(13)
    expect(Object.keys(SONG_COURSES).sort()).toEqual(coursedSongs.map(song => song.id).sort())
    expect(new Set(coursedSongs.map(song => youtubeVideoId(SONG_COURSES[song.id].url))).size).toBe(13)
    for (const song of coursedSongs) {
      const course = SONG_COURSES[song.id]
      expect(course.title.length).toBeGreaterThan(0)
      expect(course.creator.length).toBeGreaterThan(0)
      expect(youtubeEmbedUrl(course.url)).toBe(`https://www.youtube-nocookie.com/embed/${youtubeVideoId(course.url)}`)
    }
  })

  it('laisse les nouvelles comptines avec une recherche externe sans inventer de cours direct', () => {
    for (const id of ['s14', 's15', 's16', 's17', 's18']) {
      const song = SONGS.find(item => item.id === id)!
      expect(SONG_COURSES[id]).toBeUndefined()
      expect(withCourseDefault(song).youtubeUrl).toBeUndefined()
      const searchTerm = typeof song.yt === 'string' ? song.yt : ''
      expect(searchTerm).toBeTruthy()
      expect(youtubeEmbedUrl(youtubeSearchUrl(searchTerm))).toBeNull()
    }
  })

  it('applique le cours par défaut tout en laissant gagner les modifications, y compris un lien vide', () => {
    const song = SONGS[0]
    const defaultUrl = SONG_COURSES[song.id].url
    const customUrl = 'https://youtu.be/utYggSK_vps'
    expect(withCourseDefault(song).youtubeUrl).toBe(defaultUrl)
    expect(withCourseDefault(song, { suggestedBpm: 96 }).youtubeUrl).toBe(defaultUrl)
    expect(withCourseDefault(song, { youtubeUrl: customUrl }).youtubeUrl).toBe(customUrl)
    expect(withCourseDefault(song, { youtubeUrl: '' }).youtubeUrl).toBe('')
  })

  it('intègre une vidéo directe et conserve un message de recherche adapté au contexte', () => {
    const course = SONG_COURSES.s1
    const player = renderToString(<YoutubePlayer videoUrl={course.url} title={course.title} />)
    expect(player).toContain(`src="${youtubeEmbedUrl(course.url)}"`)
    expect(player).toContain('youtube-nocookie.com')
    expect(player).toContain('allowFullScreen')

    const searchUrl = youtubeSearchUrl('Mannish Boy harmonica tutorial')
    const customHint = renderToString(
      <YoutubePlayer videoUrl={searchUrl} title="Cours" searchHint="Choisis un cours puis ajoute son lien direct dans la chanson." />
    )
    expect(customHint).toContain('Choisis un cours puis ajoute son lien direct dans la chanson.')
    expect(customHint).not.toContain('Outils → Jam')
    expect(customHint).not.toContain('<iframe')

    const defaultHint = renderToString(<YoutubePlayer videoUrl={searchUrl} title="Jam" />)
    expect(defaultHint).toContain('Outils → Jam')
  })
})
