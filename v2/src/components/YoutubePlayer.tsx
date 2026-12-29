import { safeYoutubeUrl, youtubeEmbedUrl } from '../lib/youtube'

interface YoutubePlayerProps {
  videoUrl: string
  title: string
  searchHint?: string
}

export function YoutubePlayer({ videoUrl, title, searchHint = 'Ce lien est une recherche YouTube, pas une vidéo intégrable. Ouvre la recherche, choisis une vidéo, puis ajoute son lien direct dans Outils → Jam.' }: YoutubePlayerProps) {
  const embedUrl = youtubeEmbedUrl(videoUrl)
  const externalUrl = safeYoutubeUrl(videoUrl)
  if (!embedUrl) {
    const isSearch = externalUrl?.includes('/results?') ?? false
    return (
      <div className="youtube-fallback">
        <p>{isSearch
          ? searchHint
          : 'Ce lien YouTube ne permet pas d’ouvrir un lecteur intégré.'}</p>
        {externalUrl && <a className="text-link" href={externalUrl} target="_blank" rel="noreferrer">{isSearch ? 'Ouvrir la recherche YouTube' : 'Ouvrir sur YouTube'} <span aria-hidden="true">↗</span></a>}
      </div>
    )
  }

  return (
    <div className="youtube-player">
      <div className="youtube-frame">
        <iframe
          src={embedUrl}
          title={`Lecteur YouTube : ${title}`}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
      <p>Le lecteur reste dans l’application. Utilise le bouton Play de YouTube. Si la vidéo ne démarre pas, <a href={externalUrl ?? embedUrl} target="_blank" rel="noreferrer">ouvre-la sur YouTube</a> : certains auteurs désactivent l’intégration.</p>
    </div>
  )
}
