import type { Card, Deck, DeckMeta, Track } from '../types'

export function slug(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/**
 * Mỗi dòng một thẻ, các trường cách nhau bởi dấu |
 *   từ | phiên âm | loại từ | nghĩa | ví dụ | trường phụ
 * Trường phụ: bộ IELTS = từ đồng nghĩa (cách nhau dấu phẩy), bộ giao tiếp = emoji.
 * Dòng trống hoặc bắt đầu bằng # sẽ bị bỏ qua.
 */
export function makeDeck(track: Track, meta: DeckMeta, raw: string): Deck {
  const cards: Card[] = []
  const seen = new Set<string>()
  for (const line of raw.split('\n')) {
    const t = line.trim()
    if (!t || t.startsWith('#')) continue
    const [word = '', ipa = '', pos = '', meaning = '', example = '', extra = ''] = t
      .split('|')
      .map(s => s.trim())
    let id = `${meta.id}:${slug(word)}`
    while (seen.has(id)) id += '_'
    seen.add(id)
    cards.push({
      id,
      deckId: meta.id,
      word,
      ipa,
      pos,
      meaning,
      example,
      synonyms:
        track === 'ielts' && extra
          ? extra
              .split(',')
              .map(s => s.trim())
              .filter(Boolean)
          : [],
      emoji: track === 'basic' ? extra : '',
    })
  }
  return { ...meta, track, cards }
}
