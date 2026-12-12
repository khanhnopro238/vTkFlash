import { useEffect, useState } from 'react'

/** Router đơn giản dựa trên hash (#/decks, #/study?deck=...) để chạy được trên mọi hosting tĩnh. */
export interface Route {
  path: string
  parts: string[]
  query: URLSearchParams
}

function parse(): Route {
  const h = window.location.hash.replace(/^#/, '') || '/'
  const [path, qs = ''] = h.split('?')
  return { path, parts: path.split('/').filter(Boolean), query: new URLSearchParams(qs) }
}

export function useRoute() {
  const [route, setRoute] = useState<Route>(parse)
  useEffect(() => {
    const onChange = () => {
      setRoute(parse())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}
