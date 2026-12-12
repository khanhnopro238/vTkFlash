import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { builtinDecks } from './data'
import { getOxfordLevelLoaded, loadOxfordLevel, OXFORD_DECK_STUBS } from './data/oxford'
import { slug } from './data/parse'
import { setSfxEnabled } from './lib/sfx'
import { dayKey, migrateCardState, review, type Grade } from './lib/srs'
import {
  BASE_PROFILE,
  DEFAULT_PROFILES,
  KEY,
  load,
  loadProfiles,
  logKey,
  progressKey,
  save,
} from './lib/storage'
import type {
  Card,
  CefrLevel,
  CustomDeckMeta,
  DayLog,
  Deck,
  DeckMeta,
  Profile,
  Progress,
  SharedDeckRecord,
  Track,
} from './types'

export const CUSTOM_DECKS: Record<Track, DeckMeta> = {
  ielts: {
    id: 'custom-ielts',
    title: 'Từ của tôi · IELTS',
    description: 'Từ bạn tự lưu khi luyện đề Reading / Listening',
    icon: 'star',
    level: 'C1',
  },
  basic: {
    id: 'custom-basic',
    title: 'Từ tự thêm · Giao tiếp',
    description: 'Từ bạn tự thêm cho buổi dạy & luyện nói',
    icon: 'star',
    level: 'A2',
  },
}

const SHARED_CACHE_KEY = 'wta.sharedCache'

interface ProfileData {
  id: string
  progress: Progress
  log: DayLog
}

function loadProfileData(id: string): ProfileData {
  const rawProgress = load<Progress>(progressKey(id), {})
  const progress: Progress = {}
  for (const [k, v] of Object.entries(rawProgress)) {
    const m = migrateCardState(v)
    if (m) progress[k] = m
  }
  return { id, progress, log: load<DayLog>(logKey(id), {}) }
}

const touchSettings = () => save(KEY.settingsAt, Date.now())

interface Store {
  profiles: Profile[]
  profile: Profile
  progress: Progress
  log: DayLog
  decks: Deck[]
  customDecks: CustomDeckMeta[]
  customCards: Card[]
  sharedDecks: SharedDeckRecord[]
  notes: Record<string, string>
  cardsById: Map<string, Card>
  oxfordLoaded: Record<string, boolean>
  ensureOxfordDeck: (level: CefrLevel) => Promise<Card[]>
  setSharedDecks: (records: SharedDeckRecord[]) => void
  switchProfile: (id: string) => void
  updateProfile: (patch: Partial<Profile>) => void
  addProfile: (name: string, track: Track) => void
  removeProfile: (id: string) => void
  grade: (cardId: string, g: Grade) => void
  createCustomDeck: (meta: { title: string; description: string; track: Track; level?: CefrLevel; icon?: string }) => CustomDeckMeta
  deleteCustomDeck: (deckId: string) => void
  addCustomCards: (cards: Card[]) => void
  removeCustomCard: (id: string) => void
  setCardNote: (cardId: string, note: string) => void
  exportData: () => string
  importData: (json: string) => void
  resetProgress: () => void
  reload: () => void
}

const StoreContext = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [profiles, setProfiles] = useState<Profile[]>(loadProfiles)
  const [activeId, setActiveId] = useState(() => load<string>(KEY.active, DEFAULT_PROFILES[0].id))
  const profile = profiles.find(p => p.id === activeId) ?? profiles[0]
  const [data, setData] = useState<ProfileData>(() => loadProfileData(profile.id))
  const [customDecks, setCustomDecks] = useState<CustomDeckMeta[]>(() => load<CustomDeckMeta[]>(KEY.customDecks, []))
  const [customCards, setCustomCards] = useState<Card[]>(() => load<Card[]>(KEY.custom, []))
  const [notes, setNotes] = useState<Record<string, string>>(() => load<Record<string, string>>(KEY.notes, {}))
  const [sharedDecks, setSharedDecksState] = useState<SharedDeckRecord[]>(() => {
    try {
      const raw = localStorage.getItem(SHARED_CACHE_KEY)
      return raw ? (JSON.parse(raw) as SharedDeckRecord[]) : []
    } catch {
      return []
    }
  })
  const [oxfordVersion, setOxfordVersion] = useState(0)

  const activeRef = useRef(profile.id)
  activeRef.current = profile.id

  useEffect(() => save(KEY.profiles, profiles), [profiles])
  useEffect(() => save(KEY.active, profile.id), [profile.id])
  useEffect(() => save(KEY.customDecks, customDecks), [customDecks])
  useEffect(() => save(KEY.custom, customCards), [customCards])
  useEffect(() => save(KEY.notes, notes), [notes])
  useEffect(() => {
    save(progressKey(data.id), data.progress)
    save(logKey(data.id), data.log)
  }, [data])

  // Sync SFX setting & Theme attribute on <html>
  useEffect(() => {
    setSfxEnabled(profile.soundFx !== false)
  }, [profile.soundFx])

  useEffect(() => {
    const mode = profile.theme ?? 'light'
    const apply = () => {
      const dark =
        mode === 'dark' || (mode === 'system' && window.matchMedia?.('(prefers-color-scheme: dark)').matches)
      document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    }
    apply()
    if (mode !== 'system' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [profile.theme])

  const setSharedDecks = useCallback((records: SharedDeckRecord[]) => {
    setSharedDecksState(records)
    try {
      localStorage.setItem(SHARED_CACHE_KEY, JSON.stringify(records))
    } catch {
      // ignore
    }
  }, [])

  const ensureOxfordDeck = useCallback(async (level: CefrLevel) => {
    const already = getOxfordLevelLoaded(level)
    if (already) return already
    const cards = await loadOxfordLevel(level)
    setOxfordVersion(v => v + 1)
    return cards
  }, [])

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

  const grade = useCallback(
    (cardId: string, g: Grade) => {
      const retention = profile.retention ?? 0.9
      setData(d => {
        const prev = d.progress[cardId]
        const k = dayKey()
        const day = d.log[k] ?? { reviews: 0, learned: 0 }
        return {
          ...d,
          progress: { ...d.progress, [cardId]: review(prev, g, Date.now(), retention) },
          log: { ...d.log, [k]: { reviews: day.reviews + 1, learned: day.learned + (prev ? 0 : 1) } },
        }
      })
    },
    [profile.retention],
  )

  const createCustomDeck = useCallback(
    (meta: { title: string; description: string; track: Track; level?: CefrLevel; icon?: string }): CustomDeckMeta => {
      const baseSlug = slug(meta.title) || 'bo-tu'
      const id = `cdeck-${baseSlug}-${Date.now().toString(36)}`
      const deck: CustomDeckMeta = {
        id,
        title: meta.title.trim(),
        description: meta.description.trim() || 'Bộ từ tự tạo',
        track: meta.track,
        level: meta.level,
        icon: meta.icon || 'folder-heart',
        createdAt: Date.now(),
      }
      touchSettings()
      setCustomDecks(prev => [deck, ...prev])
      return deck
    },
    [],
  )

  const deleteCustomDeck = useCallback((deckId: string) => {
    touchSettings()
    setCustomDecks(prev => prev.filter(d => d.id !== deckId))
    setCustomCards(prev => prev.filter(c => c.deckId !== deckId))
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

  const setCardNote = useCallback((cardId: string, note: string) => {
    touchSettings()
    setNotes(prev => {
      const next = { ...prev }
      if (!note.trim()) delete next[cardId]
      else next[cardId] = note
      return next
    })
  }, [])

  const exportData = useCallback(() => {
    const out: Record<string, unknown> = {}
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k?.startsWith('wta.') && k !== KEY.syncUser && k !== 'wta.dictCache.v1') out[k] = load(k, null)
    }
    return JSON.stringify({ app: 'web-tieng-anh', version: 2, exportedAt: new Date().toISOString(), data: out }, null, 2)
  }, [])

  const importData = useCallback((json: string) => {
    const parsed = JSON.parse(json) as { app?: string; data?: Record<string, unknown> }
    if (parsed.app !== 'web-tieng-anh' || !parsed.data) throw new Error('File sao lưu không hợp lệ.')
    const syncUser = localStorage.getItem(KEY.syncUser)
    for (const k of Object.keys(localStorage)) if (k.startsWith('wta.') && k !== 'wta.dictCache.v1') localStorage.removeItem(k)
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
    setCustomDecks(load<CustomDeckMeta[]>(KEY.customDecks, []))
    setCustomCards(load<Card[]>(KEY.custom, []))
    setNotes(load<Record<string, string>>(KEY.notes, {}))
    setData(loadProfileData(id))
  }, [])

  const oxfordLoaded = useMemo(() => {
    const map: Record<string, boolean> = {}
    for (const stub of OXFORD_DECK_STUBS) {
      if (stub.lazyOxfordLevel) map[stub.lazyOxfordLevel] = !!getOxfordLevelLoaded(stub.lazyOxfordLevel)
    }
    return map
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [oxfordVersion])

  const decks = useMemo(() => {
    const shared: Deck[] = sharedDecks.map(sd => ({
      id: sd.id,
      title: sd.title,
      description: sd.description,
      icon: sd.icon || 'graduation-cap',
      level: sd.level,
      track: sd.track,
      cards: sd.cards ?? [],
      shared: true,
      ownerId: sd.owner_id,
      assignedUserIds: sd.assigned_user_ids,
    }))

    const userCreated: Deck[] = customDecks.map(meta => ({
      ...meta,
      custom: true,
      cards: customCards.filter(c => c.deckId === meta.id),
    }))

    const defaultCustom: Deck[] = (['ielts', 'basic'] as Track[])
      .map(t => ({
        ...CUSTOM_DECKS[t],
        track: t,
        custom: true,
        cards: customCards.filter(c => c.deckId === CUSTOM_DECKS[t].id),
      }))
      .filter(d => d.cards.length > 0)

    const oxfordDecks: Deck[] = OXFORD_DECK_STUBS.map(stub => {
      const loaded = stub.lazyOxfordLevel ? getOxfordLevelLoaded(stub.lazyOxfordLevel) : null
      return loaded ? { ...stub, cards: loaded, wordCount: loaded.length } : stub
    })

    return [...shared, ...userCreated, ...defaultCustom, ...builtinDecks, ...oxfordDecks]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sharedDecks, customDecks, customCards, oxfordVersion])

  const cardsById = useMemo(() => new Map(decks.flatMap(d => d.cards.map(c => [c.id, c] as const))), [decks])

  const value: Store = {
    profiles,
    profile,
    progress: data.progress,
    log: data.log,
    decks,
    customDecks,
    customCards,
    sharedDecks,
    notes,
    cardsById,
    oxfordLoaded,
    ensureOxfordDeck,
    setSharedDecks,
    switchProfile,
    updateProfile,
    addProfile,
    removeProfile,
    grade,
    createCustomDeck,
    deleteCustomDeck,
    addCustomCards,
    removeCustomCard,
    setCardNote,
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
