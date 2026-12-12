import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { builtinDecks } from './data'
import { dayKey, review, type Grade } from './lib/srs'
import type { Card, DayLog, Deck, DeckMeta, Profile, Progress, Track } from './types'

/*
 * Toàn bộ dữ liệu được lưu trong localStorage của trình duyệt (khoá bắt đầu bằng "wta.").
 * Không cần server hay tài khoản. Dùng Cài đặt → Sao lưu để chuyển sang máy khác.
 */
const KEY_PROFILES = 'wta.profiles'
const KEY_ACTIVE = 'wta.active'
const KEY_CUSTOM = 'wta.custom'
const progressKey = (id: string) => `wta.progress.${id}`
const logKey = (id: string) => `wta.log.${id}`

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Bộ nhớ trình duyệt đầy hoặc bị chặn: bỏ qua
  }
}

const BASE_PROFILE: Omit<Profile, 'id' | 'name' | 'track'> = {
  accent: 'en-US',
  rate: 0.9,
  newPerDay: 15,
  direction: 'en-vi',
  autoSpeak: true,
}

export const DEFAULT_PROFILES: Profile[] = [
  { ...BASE_PROFILE, id: 'me', name: 'Tôi', track: 'ielts', accent: 'en-GB', rate: 0.95, newPerDay: 20 },
  { ...BASE_PROFILE, id: 'student', name: 'Học sinh', track: 'basic', accent: 'en-US', rate: 0.8, newPerDay: 10 },
]

export const CUSTOM_DECKS: Record<Track, DeckMeta> = {
  ielts: {
    id: 'custom-ielts',
    title: 'Từ của tôi · IELTS',
    description: 'Từ bạn tự lưu khi luyện đề Reading / Listening',
    icon: '⭐',
  },
  basic: {
    id: 'custom-basic',
    title: 'Từ tự thêm · Giao tiếp',
    description: 'Từ bạn tự thêm cho buổi dạy',
    icon: '⭐',
  },
}

interface ProfileData {
  id: string
  progress: Progress
  log: DayLog
}

function loadProfileData(id: string): ProfileData {
  return { id, progress: load<Progress>(progressKey(id), {}), log: load<DayLog>(logKey(id), {}) }
}

interface Store {
  profiles: Profile[]
  profile: Profile
  progress: Progress
  log: DayLog
  decks: Deck[]
  cardsById: Map<string, Card>
  customCards: Card[]
  switchProfile: (id: string) => void
  updateProfile: (patch: Partial<Profile>) => void
  addProfile: (name: string, track: Track) => void
  removeProfile: (id: string) => void
  grade: (cardId: string, g: Grade) => void
  addCustomCards: (cards: Card[]) => void
  removeCustomCard: (id: string) => void
  exportData: () => string
  importData: (json: string) => void
  resetProgress: () => void
}

const StoreContext = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [profiles, setProfiles] = useState<Profile[]>(() => {
    const saved = load<Profile[]>(KEY_PROFILES, [])
    return saved.length ? saved.map(p => ({ ...BASE_PROFILE, ...p })) : DEFAULT_PROFILES
  })
  const [activeId, setActiveId] = useState(() => load<string>(KEY_ACTIVE, DEFAULT_PROFILES[0].id))
  const profile = profiles.find(p => p.id === activeId) ?? profiles[0]
  const [data, setData] = useState<ProfileData>(() => loadProfileData(profile.id))
  const [customCards, setCustomCards] = useState<Card[]>(() => load<Card[]>(KEY_CUSTOM, []))

  useEffect(() => save(KEY_PROFILES, profiles), [profiles])
  useEffect(() => save(KEY_ACTIVE, profile.id), [profile.id])
  useEffect(() => save(KEY_CUSTOM, customCards), [customCards])
  useEffect(() => {
    save(progressKey(data.id), data.progress)
    save(logKey(data.id), data.log)
  }, [data])

  const switchProfile = useCallback((id: string) => {
    setActiveId(id)
    setData(loadProfileData(id))
  }, [])

  const updateProfile = useCallback(
    (patch: Partial<Profile>) => setProfiles(ps => ps.map(p => (p.id === profile.id ? { ...p, ...patch } : p))),
    [profile.id],
  )

  const addProfile = useCallback(
    (name: string, track: Track) => {
      const id = 'p' + Date.now().toString(36)
      setProfiles(ps => [
        ...ps,
        { ...BASE_PROFILE, id, name, track, accent: track === 'ielts' ? 'en-GB' : 'en-US' },
      ])
      switchProfile(id)
    },
    [switchProfile],
  )

  const removeProfile = useCallback(
    (id: string) => {
      if (profiles.length <= 1) return
      const rest = profiles.filter(p => p.id !== id)
      setProfiles(rest)
      localStorage.removeItem(progressKey(id))
      localStorage.removeItem(logKey(id))
      if (id === profile.id) switchProfile(rest[0].id)
    },
    [profiles, profile.id, switchProfile],
  )

  const grade = useCallback((cardId: string, g: Grade) => {
    setData(d => {
      const prev = d.progress[cardId]
      const k = dayKey()
      const day = d.log[k] ?? { reviews: 0, learned: 0 }
      return {
        ...d,
        progress: { ...d.progress, [cardId]: review(prev, g) },
        log: { ...d.log, [k]: { reviews: day.reviews + 1, learned: day.learned + (prev ? 0 : 1) } },
      }
    })
  }, [])

  const addCustomCards = useCallback((cards: Card[]) => {
    setCustomCards(prev => {
      const map = new Map(prev.map(c => [c.id, c]))
      for (const c of cards) map.set(c.id, c)
      return [...map.values()]
    })
  }, [])

  const removeCustomCard = useCallback((id: string) => setCustomCards(prev => prev.filter(c => c.id !== id)), [])

  const exportData = useCallback(() => {
    const out: Record<string, unknown> = {}
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k?.startsWith('wta.')) out[k] = load(k, null)
    }
    return JSON.stringify({ app: 'web-tieng-anh', version: 1, exportedAt: new Date().toISOString(), data: out }, null, 2)
  }, [])

  const importData = useCallback((json: string) => {
    const parsed = JSON.parse(json) as { app?: string; data?: Record<string, unknown> }
    if (parsed.app !== 'web-tieng-anh' || !parsed.data) throw new Error('File sao lưu không hợp lệ.')
    for (const k of Object.keys(localStorage)) if (k.startsWith('wta.')) localStorage.removeItem(k)
    for (const [k, v] of Object.entries(parsed.data)) if (k.startsWith('wta.')) localStorage.setItem(k, JSON.stringify(v))
    window.location.reload()
  }, [])

  const resetProgress = useCallback(() => setData(d => ({ id: d.id, progress: {}, log: {} })), [])

  const decks = useMemo(() => {
    const custom: Deck[] = (['ielts', 'basic'] as Track[])
      .map(t => ({
        ...CUSTOM_DECKS[t],
        track: t,
        custom: true,
        cards: customCards.filter(c => c.deckId === CUSTOM_DECKS[t].id),
      }))
      .filter(d => d.cards.length > 0)
    return [...custom, ...builtinDecks]
  }, [customCards])

  const cardsById = useMemo(() => new Map(decks.flatMap(d => d.cards.map(c => [c.id, c] as const))), [decks])

  const value: Store = {
    profiles,
    profile,
    progress: data.progress,
    log: data.log,
    decks,
    cardsById,
    customCards,
    switchProfile,
    updateProfile,
    addProfile,
    removeProfile,
    grade,
    addCustomCards,
    removeCustomCard,
    exportData,
    importData,
    resetProgress,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const s = useContext(StoreContext)
  if (!s) throw new Error('useStore phải được dùng bên trong StoreProvider')
  return s
}
