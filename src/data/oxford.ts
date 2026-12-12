import type { Card, CefrLevel, Deck } from '../types'

interface OxfordManifestLevel {
  deckId: string
  file: string
  count: number
  sizeKb: number
  samples: string[]
}

const OXFORD_META: { level: CefrLevel; title: string; desc: string; count: number; icon: string }[] = [
  { level: 'A1', title: 'Oxford 3000 · A1 (Khởi đầu)', desc: '489 từ nền tảng thiết yếu nhất, có nghĩa Việt & định nghĩa EN', count: 489, icon: 'seedling' },
  { level: 'A2', title: 'Oxford 3000 · A2 (Sơ cấp)', desc: '521 từ giao tiếp hằng ngày mở rộng', count: 521, icon: 'compass' },
  { level: 'B1', title: 'Oxford 3000 · B1 (Trung cấp)', desc: '465 từ diễn đạt trọn vẹn công việc & đời sống', count: 465, icon: 'message-circle' },
  { level: 'B2', title: 'Oxford 5000 · B2 (Trên trung cấp)', desc: '882 từ học thuật & đọc hiểu IELTS 6.5+', count: 882, icon: 'book-open' },
  { level: 'C1', title: 'Oxford 5000 · C1 (Nâng cao)', desc: '1.000 từ học thuật sắc bén cho mục tiêu IELTS 7.5–8.0+', count: 1000, icon: 'graduation-cap' },
]

export const OXFORD_DECK_STUBS: Deck[] = OXFORD_META.map(m => ({
  id: `oxford-${m.level.toLowerCase()}`,
  title: m.title,
  description: m.desc,
  icon: m.icon,
  level: m.level,
  track: m.level === 'B2' || m.level === 'C1' ? 'ielts' : 'basic',
  lazyOxfordLevel: m.level,
  wordCount: m.count,
  cards: [],
}))

const cache = new Map<CefrLevel, Card[]>()
const inflight = new Map<CefrLevel, Promise<Card[]>>()

function baseUrl() {
  const b = import.meta.env.BASE_URL || './'
  return b.endsWith('/') ? b : `${b}/`
}

export async function loadOxfordLevel(level: CefrLevel): Promise<Card[]> {
  const existing = cache.get(level)
  if (existing) return existing
  const pending = inflight.get(level)
  if (pending) return pending

  const p = (async () => {
    try {
      const url = `${baseUrl()}data/oxford/oxford-${level.toLowerCase()}.json`
      const res = await fetch(url)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const cards = (await res.json()) as Card[]
      cache.set(level, cards)
      return cards
    } finally {
      inflight.delete(level)
    }
  })()

  inflight.set(level, p)
  return p
}

export function getLoadedOxfordCards(): Card[] {
  const all: Card[] = []
  for (const cards of cache.values()) all.push(...cards)
  return all
}

export function getOxfordLevelLoaded(level: CefrLevel): Card[] | null {
  return cache.get(level) ?? null
}

export async function loadAllOxfordLevels(): Promise<Card[]> {
  const levels: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1']
  const res = await Promise.all(levels.map(l => loadOxfordLevel(l).catch(() => [] as Card[])))
  return res.flat()
}

export type { OxfordManifestLevel }
