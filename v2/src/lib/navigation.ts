export const VIEWS = ['home', 'exercises', 'songs', 'tools', 'settings'] as const
export type View = typeof VIEWS[number]

export function viewFromHash(hash: string): View {
  const candidate = hash.replace(/^#\/?/, '').split('/')[0] as View
  return VIEWS.includes(candidate) ? candidate : 'home'
}

export function hashForView(view: View): string {
  return view === 'home' ? '#/' : `#/${view}`
}
