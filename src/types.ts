export type Track = 'ielts' | 'basic'
export type Accent = 'en-US' | 'en-GB'
export type Direction = 'en-vi' | 'vi-en'

/** Một thẻ từ vựng (từ, cụm từ hoặc mẫu câu). */
export interface Card {
  id: string
  deckId: string
  word: string
  ipa: string
  pos: string
  meaning: string
  example: string
  synonyms: string[]
  emoji: string
}

export interface DeckMeta {
  id: string
  title: string
  description: string
  icon: string
}

export interface Deck extends DeckMeta {
  track: Track
  cards: Card[]
  custom?: boolean
}

/** Trạng thái lặp lại ngắt quãng của một thẻ với một người học. */
export interface CardState {
  reps: number
  interval: number
  ease: number
  due: number
  lapses: number
  last: number
}

export interface Profile {
  id: string
  name: string
  track: Track
  accent: Accent
  rate: number
  newPerDay: number
  direction: Direction
  autoSpeak: boolean
  lastDeck?: string
}

export type Progress = Record<string, CardState>
export interface DayStat {
  reviews: number
  learned: number
}
export type DayLog = Record<string, DayStat>

export const TRACK_LABEL: Record<Track, string> = { ielts: 'IELTS', basic: 'Giao tiếp' }
