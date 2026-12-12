import type { Card, CustomDeckMeta, DayLog, Profile, Progress } from '../types'
import { dayKey, migrateCardState } from './srs'

/*
 * Mọi dữ liệu nằm trong localStorage, khoá bắt đầu bằng "wta.".
 * Hỗ trợ tương thích ngược dữ liệu V1 (SM-2) và nâng cấp lên Snapshot V2 (FSRS + customDecks + notes).
 */
export const KEY = {
  profiles: 'wta.profiles',
  active: 'wta.active',
  custom: 'wta.custom',
  customDecks: 'wta.customDecks',
  notes: 'wta.notes',
  settingsAt: 'wta.settingsAt',
  resets: 'wta.resets',
  syncUser: 'wta.syncUser',
} as const

export const progressKey = (id: string) => `wta.progress.${id}`
export const logKey = (id: string) => `wta.log.${id}`
const PROGRESS_PREFIX = 'wta.progress.'
const LOG_PREFIX = 'wta.log.'

/** Các khoá chỉ thuộc về máy này, không đồng bộ. */
const LOCAL_ONLY = new Set<string>([KEY.active, KEY.syncUser])

type Listener = () => void
const listeners = new Set<Listener>()

export function onStorageChange(fn: Listener) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

export function load<T>(key: string, fallback: T): T {
  try {
    if (typeof localStorage === 'undefined') return fallback
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function save(key: string, value: unknown) {
  try {
    if (typeof localStorage === 'undefined') return
    const json = JSON.stringify(value)
    if (localStorage.getItem(key) === json) return
    localStorage.setItem(key, json)
  } catch {
    return
  }
  if (!LOCAL_ONLY.has(key)) listeners.forEach(fn => fn())
}

export const BASE_PROFILE: Omit<Profile, 'id' | 'name' | 'track'> = {
  accent: 'en-US',
  rate: 0.9,
  newPerDay: 15,
  direction: 'en-vi',
  autoSpeak: true,
  theme: 'light',
  soundFx: true,
  retention: 0.9,
}

export const DEFAULT_PROFILES: Profile[] = [
  { ...BASE_PROFILE, id: 'me', name: 'Tôi', track: 'ielts', accent: 'en-GB', rate: 0.95, newPerDay: 20 },
  { ...BASE_PROFILE, id: 'student', name: 'Học sinh', track: 'basic', accent: 'en-US', rate: 0.85, newPerDay: 12 },
]

export function loadProfiles(): Profile[] {
  const saved = load<Profile[]>(KEY.profiles, [])
  return saved.length ? saved.map(p => ({ ...BASE_PROFILE, ...p })) : DEFAULT_PROFILES
}

/** Toàn bộ dữ liệu cần đồng bộ của một tài khoản (V2). */
export interface Snapshot {
  v: 2
  settingsAt: number
  profiles: Profile[]
  customDecks: CustomDeckMeta[]
  custom: Card[]
  notes: Record<string, string>
  resets: Record<string, number>
  progress: Record<string, Progress>
  log: Record<string, DayLog>
}

export interface RawSnapshotLike {
  v?: number
  settingsAt?: number
  profiles?: Profile[]
  customDecks?: CustomDeckMeta[]
  custom?: Card[]
  notes?: Record<string, string>
  resets?: Record<string, number>
  progress?: Record<string, Progress>
  log?: Record<string, DayLog>
}

function migrateProgressMap(raw: Progress): Progress {
  const out: Progress = {}
  for (const [cardId, state] of Object.entries(raw)) {
    const m = migrateCardState(state)
    if (m) out[cardId] = m
  }
  return out
}

export function normalizeSnapshot(s: RawSnapshotLike): Snapshot {
  const profiles = s.profiles?.length ? s.profiles.map(p => ({ ...BASE_PROFILE, ...p })) : DEFAULT_PROFILES
  const ids = new Set(profiles.map(p => p.id))
  const progress: Record<string, Progress> = {}
  const log: Record<string, DayLog> = {}
  for (const [id, p] of Object.entries(s.progress ?? {})) {
    if (ids.has(id) && p && Object.keys(p).length) {
      const migrated = migrateProgressMap(p)
      if (Object.keys(migrated).length) progress[id] = migrated
    }
  }
  for (const [id, l] of Object.entries(s.log ?? {})) {
    if (ids.has(id) && l && Object.keys(l).length) log[id] = l
  }
  const notes: Record<string, string> = {}
  for (const [cardId, txt] of Object.entries(s.notes ?? {})) {
    if (typeof txt === 'string' && txt.trim()) notes[cardId] = txt
  }
  return {
    v: 2,
    settingsAt: s.settingsAt || 0,
    profiles,
    customDecks: Array.isArray(s.customDecks) ? s.customDecks : [],
    custom: Array.isArray(s.custom) ? s.custom : [],
    notes,
    resets: s.resets ?? {},
    progress,
    log,
  }
}

export function readSnapshot(): Snapshot {
  const progress: Record<string, Progress> = {}
  const log: Record<string, DayLog> = {}
  if (typeof localStorage !== 'undefined') {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (!k) continue
      if (k.startsWith(PROGRESS_PREFIX)) progress[k.slice(PROGRESS_PREFIX.length)] = load<Progress>(k, {})
      else if (k.startsWith(LOG_PREFIX)) log[k.slice(LOG_PREFIX.length)] = load<DayLog>(k, {})
    }
  }
  return normalizeSnapshot({
    settingsAt: load<number>(KEY.settingsAt, 0),
    profiles: load<Profile[]>(KEY.profiles, []),
    customDecks: load<CustomDeckMeta[]>(KEY.customDecks, []),
    custom: load<Card[]>(KEY.custom, []),
    notes: load<Record<string, string>>(KEY.notes, {}),
    resets: load<Record<string, number>>(KEY.resets, {}),
    progress,
    log,
  })
}

export function writeSnapshot(snapshot: RawSnapshotLike) {
  const s = normalizeSnapshot(snapshot)
  if (typeof localStorage !== 'undefined') {
    for (const k of Object.keys(localStorage)) {
      if (k.startsWith(PROGRESS_PREFIX) && !(k.slice(PROGRESS_PREFIX.length) in s.progress)) localStorage.removeItem(k)
      if (k.startsWith(LOG_PREFIX) && !(k.slice(LOG_PREFIX.length) in s.log)) localStorage.removeItem(k)
    }
  }
  save(KEY.profiles, s.profiles)
  save(KEY.customDecks, s.customDecks)
  save(KEY.custom, s.custom)
  save(KEY.notes, s.notes)
  save(KEY.settingsAt, s.settingsAt)
  save(KEY.resets, s.resets)
  for (const [id, p] of Object.entries(s.progress)) save(progressKey(id), p)
  for (const [id, l] of Object.entries(s.log)) save(logKey(id), l)
}

/**
 * Gộp hai bản dữ liệu (ưu tiên `a` khi hoà):
 * - hồ sơ, bộ tự tạo, ghi chú & từ tự thêm: lấy bản có settingsAt mới hơn
 * - tiến độ từng thẻ: chuyển đổi sang FSRS và lấy lần ôn mới nhất
 * - nhật ký ngày: lấy số lớn hơn
 */
export function mergeSnapshots(rawA: RawSnapshotLike, rawB: RawSnapshotLike): Snapshot {
  const a = normalizeSnapshot(rawA)
  const b = normalizeSnapshot(rawB)
  const newer = a.settingsAt >= b.settingsAt ? a : b
  const older = a.settingsAt >= b.settingsAt ? b : a
  const resets: Record<string, number> = { ...a.resets }
  for (const [id, t] of Object.entries(b.resets)) resets[id] = Math.max(resets[id] ?? 0, t)

  const notes: Record<string, string> = { ...older.notes, ...newer.notes }
  const progress: Record<string, Progress> = {}
  const log: Record<string, DayLog> = {}

  for (const { id } of newer.profiles) {
    const resetAt = resets[id] ?? 0
    const resetDay = resetAt ? dayKey(resetAt) : ''
    const p: Progress = {}
    for (const src of [a.progress[id] ?? {}, b.progress[id] ?? {}]) {
      for (const [cardId, st] of Object.entries(src)) {
        if (st.last < resetAt) continue
        if (!p[cardId] || st.last > p[cardId].last) p[cardId] = st
      }
    }
    const l: DayLog = {}
    for (const src of [a.log[id] ?? {}, b.log[id] ?? {}]) {
      for (const [day, st] of Object.entries(src)) {
        if (day < resetDay) continue
        const cur = l[day]
        l[day] = cur ? { reviews: Math.max(cur.reviews, st.reviews), learned: Math.max(cur.learned, st.learned) } : st
      }
    }
    progress[id] = p
    log[id] = l
  }

  return normalizeSnapshot({
    v: 2,
    settingsAt: newer.settingsAt,
    profiles: newer.profiles,
    customDecks: newer.customDecks,
    custom: newer.custom,
    notes,
    resets,
    progress,
    log,
  })
}

/** Máy mới chưa học gì và chưa đổi cài đặt. */
export const isPristine = (s: Snapshot) =>
  s.settingsAt === 0 &&
  s.custom.length === 0 &&
  s.customDecks.length === 0 &&
  Object.keys(s.notes).length === 0 &&
  Object.keys(s.progress).length === 0

/** Xoá dữ liệu đồng bộ trên máy này (giữ lại người học đang chọn). */
export function clearSyncedData() {
  if (typeof localStorage === 'undefined') return
  for (const k of Object.keys(localStorage)) if (k.startsWith('wta.') && k !== KEY.active) localStorage.removeItem(k)
}

/** JSON với khoá được sắp xếp, để so sánh hai bản dữ liệu. */
export function stableStringify(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stableStringify).join(',')}]`
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>
    return `{${Object.keys(o)
      .filter(k => o[k] !== undefined)
      .sort()
      .map(k => `${JSON.stringify(k)}:${stableStringify(o[k])}`)
      .join(',')}}`
  }
  return JSON.stringify(v) ?? 'null'
}
