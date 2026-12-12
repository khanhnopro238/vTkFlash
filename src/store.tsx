import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { builtinDecks } from './data'
import { dayKey, review, type Grade } from './lib/srs'
import { BASE_PROFILE, DEFAULT_PROFILES, KEY, load, loadProfiles, logKey, progressKey, save } from './lib/storage'
import type { Card, DayLog, Deck, DeckMeta, Profile, Progress, Track } from './types'

/*
 * Trạng thái của app. Dữ liệu được lưu trong localStorage (xem lib/storage.ts),
 * và đồng bộ lên Supabase khi người dùng đăng nhập (xem sync.tsx).
 */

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

/** Đánh dấu hồ sơ / từ tự thêm vừa đổi (dùng khi gộp dữ liệu giữa các máy). */
const touchSettings = () => save(KEY.settingsAt, Date.now())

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
  /** Đọc lại toàn bộ dữ liệu từ localStorage (sau khi đồng bộ hoặc đăng xuất). */
  reload: () => void
}

const StoreContext = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [profiles, setProfiles] = useState<Profile[]>(loadProfiles)
  const [activeId, setActiveId] = useState(() => load<string>(KEY.active, DEFAULT_PROFILES[0].id))
  const profile = profiles.find(p => p.id === activeId) ?? profiles[0]
  const [data, setData] = useState<ProfileData>(() => loadProfileData(profile.id))
  const [customCards, setCustomCards] = useState<Card[]>(() => load<Card[]>(KEY.custom, []))
  const activeRef = useRef(profile.id)
  activeRef.current = profile.id

  useEffect(() => save(KEY.profiles, profiles), [profiles])
  useEffect(() => save(KEY.active, profile.id), [profile.id])
  useEffect(() => save(KEY.custom, customCards), [customCards])
  useEffect(() => {
    save(progressKey(data.id), data.progress)
    save(logKey(data.id), data.log)
  }, [data])

  const switchProfile = useCallback((id: string) => {
    setActiveId(id)
    setData(loadProfileData(id))
  }, [])

  const updateProfile = useCallback(
    (patch: Partial<Profile>) => {
      touchSettings()
      setProfiles(ps => ps.map(p => (p.id === profile.id ? { ...p, ...patch } : p)))
    },
    [profile.id],
  )

  const addProfile = useCallback(
    (name: string, track: Track) => {
      const id = 'p' + Date.now().toString(36)
      touchSettings()
      setProfiles(ps => [...ps, { ...BASE_PROFILE, id, name, track, accent: track === 'ielts' ? 'en-GB' : 'en-US' }])
      switchProfile(id)
    },
    [switchProfile],
  )

  const removeProfile = useCallback(
    (id: string) => {
      if (profiles.length <= 1) return
      const rest = profiles.filter(p => p.id !== id)
      touchSettings()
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
    touchSettings()
    setCustomCards(prev => {
      const map = new Map(prev.map(c => [c.id, c]))
      for (const c of cards) map.set(c.id, c)
      return [...map.values()]
    })
  }, [])

  const removeCustomCard = useCallback((id: string) => {
    touchSettings()
    setCustomCards(prev => prev.filter(c => c.id !== id))
  }, [])

  const exportData = useCallback(() => {
    const out: Record<string, unknown> = {}
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k?.startsWith('wta.') && k !== KEY.syncUser) out[k] = load(k, null)
    }
    return JSON.stringify({ app: 'web-tieng-anh', version: 1, exportedAt: new Date().toISOString(), data: out }, null, 2)
  }, [])

  const importData = useCallback((json: string) => {
    const parsed = JSON.parse(json) as { app?: string; data?: Record<string, unknown> }
    if (parsed.app !== 'web-tieng-anh' || !parsed.data) throw new Error('File sao lưu không hợp lệ.')
    const syncUser = localStorage.getItem(KEY.syncUser)
    for (const k of Object.keys(localStorage)) if (k.startsWith('wta.')) localStorage.removeItem(k)
    for (const [k, v] of Object.entries(parsed.data)) {
      if (k.startsWith('wta.') && k !== KEY.syncUser) localStorage.setItem(k, JSON.stringify(v))
    }
    if (syncUser) localStorage.setItem(KEY.syncUser, syncUser)
    localStorage.setItem(KEY.settingsAt, JSON.stringify(Date.now()))
    window.location.reload()
  }, [])

  const resetProgress = useCallback(() => {
    save(KEY.resets, { ...load<Record<string, number>>(KEY.resets, {}), [profile.id]: Date.now() })
    setData(d => ({ id: d.id, progress: {}, log: {} }))
  }, [profile.id])

  const reload = useCallback(() => {
    const list = loadProfiles()
    const id = list.some(p => p.id === activeRef.current) ? activeRef.current : list[0].id
    setProfiles(list)
    setActiveId(id)
    setCustomCards(load<Card[]>(KEY.custom, []))
    setData(loadProfileData(id))
  }, [])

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
    reload,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const s = useContext(StoreContext)
  if (!s) throw new Error('useStore phải được dùng bên trong StoreProvider')
  return s
}
