export function normalizeYoutubeUrl(value: string): string {
  const input = value.trim()
  if (!input) return ''
  let url: URL
  try {
    url = new URL(input)
  } catch {
    throw new Error('Le lien YouTube n’est pas une URL valide.')
  }
  const hostname = url.hostname.toLowerCase()
  const allowed = hostname === 'youtu.be' || hostname.endsWith('.youtu.be') ||
    hostname === 'youtube.com' || hostname.endsWith('.youtube.com') ||
    hostname === 'youtube-nocookie.com' || hostname.endsWith('.youtube-nocookie.com')
  if (url.protocol !== 'https:' || !allowed) {
    throw new Error('Utilise un lien YouTube valide commençant par https://.')
  }
  return url.toString()
}

export function youtubeSearchUrl(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query.trim())}`
}

export function safeYoutubeUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null
  try {
    return normalizeYoutubeUrl(value)
  } catch {
    return null
  }
}

export function youtubeVideoId(value: unknown): string | null {
  const normalized = safeYoutubeUrl(value)
  if (!normalized) return null
  const url = new URL(normalized)
  const hostname = url.hostname.toLowerCase()
  let candidate = ''
  if (hostname === 'youtu.be' || hostname.endsWith('.youtu.be')) {
    candidate = url.pathname.split('/')[1] ?? ''
  } else if (url.pathname === '/watch') {
    candidate = url.searchParams.get('v') ?? ''
  } else {
    candidate = url.pathname.match(/^\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{11})(?:\/|$)/)?.[1] ?? ''
  }
  return /^[A-Za-z0-9_-]{11}$/.test(candidate) ? candidate : null
}

export function youtubeEmbedUrl(value: unknown): string | null {
  const id = youtubeVideoId(value)
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : null
}
