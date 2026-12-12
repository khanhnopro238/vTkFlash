export type Track = 'ielts' | 'basic'
export type Accent = 'en-US' | 'en-GB'
export type Direction = 'en-vi' | 'vi-en'
export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'
export type UserRole = 'teacher' | 'student'
export type ThemeMode = 'light' | 'dark' | 'system'

/** Một thẻ từ vựng (từ, cụm từ hoặc mẫu câu). */
export interface Card {
  id: string
  deckId: string
  word: string
  ipa: string
  ipaUs?: string
  ipaUk?: string
  pos: string
  meaning: string
  enDef?: string
  example: string
  synonyms: string[]
  collocations?: string[]
  level?: CefrLevel
  audioUs?: string
  audioUk?: string
  image?: string
  emoji?: string
}

export interface DeckMeta {
  id: string
  title: string
  description: string
  icon: string
  level?: CefrLevel
}

export interface Deck extends DeckMeta {
  track: Track
  cards: Card[]
  custom?: boolean
  shared?: boolean
  lazyOxfordLevel?: CefrLevel
  wordCount?: number
  ownerId?: string
  assignedUserIds?: string[]
}

export interface CustomDeckMeta extends DeckMeta {
  track: Track
  createdAt: number
}

/** Trạng thái lặp lại ngắt quãng FSRS của một thẻ với một người học. */
export interface CardState {
  due: number
  stability: number
  difficulty: number
  elapsed_days: number
  scheduled_days: number
  learning_steps?: number
  reps: number
  lapses: number
  state: 0 | 1 | 2 | 3
  last: number
  /** Legacy SM-2 fields (chỉ giữ để đọc/chuyển đổi dữ liệu cũ). */
  interval?: number
  ease?: number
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
  theme?: ThemeMode
  soundFx?: boolean
  retention?: number
  lastDeck?: string
}

export type Progress = Record<string, CardState>

export interface DayStat {
  reviews: number
  learned: number
}

export type DayLog = Record<string, DayStat>

export interface WeakWordStat {
  word: string
  meaning: string
  lapses: number
}

export interface StudentSummary {
  streak: number
  todayReviews: number
  todayLearned: number
  weekReviews: number
  totalKnown: number
  mastered: number
  dueCount: number
  weakWords: WeakWordStat[]
  lastActiveAt: number
}

export interface UserProfileRecord {
  user_id: string
  email: string
  display_name: string
  role: UserRole
  track: Track
  summary: StudentSummary
  updated_at: string
}

export interface SharedDeckRecord {
  id: string
  owner_id: string
  title: string
  description: string
  track: Track
  level?: CefrLevel
  icon: string
  cards: Card[]
  assigned_user_ids: string[]
  updated_at: string
}

export const TRACK_LABEL: Record<Track, string> = {
  ielts: 'IELTS 7.0–8.0',
  basic: 'Giao tiếp Mỹ',
}

export const CEFR_ORDER: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
