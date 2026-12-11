import { useEffect, useState } from 'react'

export type Route =
  | { name: 'home' }
  | { name: 'log'; editId?: number }
  | { name: 'goals' }
  | { name: 'history' }
  | { name: 'settings' }

export function parseHash(hash: string): Route {
  const h = hash.replace(/^#\/?/, '')
  const [seg, arg] = h.split('/')
  switch (seg) {
    case 'seance':
      return arg && /^\d+$/.test(arg) ? { name: 'log', editId: Number(arg) } : { name: 'log' }
    case 'objectifs':
      return { name: 'goals' }
    case 'historique':
      return { name: 'history' }
    case 'reglages':
      return { name: 'settings' }
    default:
      return { name: 'home' }
  }
}

export const hrefs = {
  home: '#/',
  log: '#/seance',
  edit: (id: number) => `#/seance/${id}`,
  goals: '#/objectifs',
  history: '#/historique',
  settings: '#/reglages',
}

export function navigate(href: string) {
  if (location.hash !== href) location.hash = href
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(location.hash))
  useEffect(() => {
    const on = () => {
      setRoute(parseHash(location.hash))
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}
