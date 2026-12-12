import type { Card, CefrLevel, Deck, DeckMeta, Track } from '../types'

export function slug(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/**
 * Mỗi dòng một thẻ, các trường cách nhau bởi dấu |
 *   từ | phiên âm | loại từ | nghĩa | ví dụ | trường phụ | collocations (tuỳ chọn)
 * Trường phụ: bộ IELTS = từ đồng nghĩa (cách nhau dấu phẩy), bộ giao tiếp = emoji (tuỳ chọn) hoặc đồng nghĩa.
 */
export function makeDeck(track: Track, meta: DeckMeta, raw: string, defaultLevel?: CefrLevel): Deck {
  const cards: Card[] = []
  const seen = new Set<string>()
  const level = meta.level ?? defaultLevel

  for (const line of raw.split('\n')) {
    const t = line.trim()
    if (!t || t.startsWith('#')) continue
    const [word = '', ipa = '', pos = '', meaning = '', example = '', extra = '', collRaw = ''] = t
      .split('|')
      .map(s => s.trim())
    let id = `${meta.id}:${slug(word)}`
    while (seen.has(id)) id += '_'
    seen.add(id)

    const isEmojiExtra = track === 'basic' && extra && !/[a-zA-Z]/.test(extra)
    const synonyms =
      !isEmojiExtra && extra
        ? extra
            .split(',')
            .map(s => s.trim())
            .filter(Boolean)
        : []
    const collocations = collRaw
      ? collRaw
          .split(',')
          .map(s => s.trim())
          .filter(Boolean)
      : []

    cards.push({
      id,
      deckId: meta.id,
      word,
      ipa,
      ...(track === 'basic' && ipa ? { ipaUs: ipa } : {}),
      ...(track === 'ielts' && ipa ? { ipaUk: ipa } : {}),
      pos,
      meaning,
      example,
      synonyms,
      ...(collocations.length ? { collocations } : {}),
      ...(level ? { level } : {}),
      emoji: isEmojiExtra ? extra : undefined,
    })
  }
  return { ...meta, level, track, cards }
}
