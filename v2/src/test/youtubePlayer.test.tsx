import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { YoutubePlayer } from '../components/YoutubePlayer'
import { youtubeSearchUrl } from '../lib/youtube'

describe('lecteur YouTube intégré', () => {
  it('affiche une vidéo directe dans une iframe privacy-enhanced avec un lien de secours', () => {
    const url = 'https://www.youtube.com/watch?v=utYggSK_vps'
    const html = renderToString(<YoutubePlayer videoUrl={url} title="Blues en Sol" />)
    expect(html).toContain('<iframe')
    expect(html).toContain('src="https://www.youtube-nocookie.com/embed/utYggSK_vps"')
    expect(html).toContain('title="Lecteur YouTube : Blues en Sol"')
    expect(html).toContain('allowFullScreen')
    expect(html).toContain('ouvre-la sur YouTube')
    expect(html).toContain('href="https://www.youtube.com/watch?v=utYggSK_vps"')
  })

  it('explique qu’une recherche ne peut pas être intégrée et propose le lien externe', () => {
    const url = youtubeSearchUrl('blues en Sol')
    const html = renderToString(<YoutubePlayer videoUrl={url} title="Recherche blues" />)
    expect(html).not.toContain('<iframe')
    expect(html).toContain('recherche YouTube')
    expect(html).toContain('Ouvrir la recherche YouTube')
    expect(html).toContain('Outils → Jam')
  })
})
