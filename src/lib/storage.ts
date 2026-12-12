import type { Card, DayLog, Profile, Progress } from '../types'
import { dayKey } from './srs'

/*
 * Mọi dữ liệu nằm trong localStorage, khoá bắt đầu bằng "wta.".
 * Khi đăng nhập Supabase, toàn bộ dữ liệu (trừ người học đang chọn trên máy này) được đồng bộ lên mạng.
 */
export const KEY = {
  profiles: 'wta.profiles',
  active: 'wta.active',
  custom: 'wta.custom',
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

/** Đăng ký nhận thông báo khi dữ liệu cần đồng bộ thay đổi. */
export function onStorageChange(fn: Listener) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function save(key: string, value: unknown) {
  try {
    const json = JSON.stringify(value)
    if (localStorage.getItem(key) === json) return
    localStorage.setItem(key, json)
  } catch {
    return // bộ nhớ đầy hoặc bị chặn
  }
  if (!LOCAL_ONLY.has(key)) listeners.forEach(fn => fn())
}

export const BASE_PROFILE: Omit<Profile, 'id' | 'name' | 'track'> = {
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

export function loadProfiles(): Profile[] {
  const saved = load<Profile[]>(KEY.profiles, [])
  return saved.length ? saved.map(p => ({ ...BASE_PROFILE, ...p })) : DEFAULT_PROFILES
}

/** Toàn bộ dữ liệu cần đồng bộ của một tài khoản. */
export interface Snapshot {
  v: 1
  /** Lần cuối đổi hồ sơ người học hoặc từ tự thêm (bên nào mới hơn thì thắng). */
  settingsAt: number
  profiles: Profile[]
  custom: Card[]
  /** Thời điểm "Xoá tiến độ" của từng người học, để tiến độ cũ không quay lại khi gộp. */
  resets: Record<string, number>
  progress: Record<string, Progress>
  log: Record<string, DayLog>
}

function normalize(s: Partial<Snapshot>): Snapshot {
  const profiles = s.profiles?.length ? s.profiles : DEFAULT_PROFILES
  const ids = new Set(profiles.map(p => p.id))
  const progress: Record<string, Progress> = {}
  const log: Record<string, DayLog> = {}
  for (const [id, p] of Object.entries(s.progress ?? {})) if (ids.has(id) && Object.keys(p).length) progress[id] = p
  for (const [id, l] of Object.entries(s.log ?? {})) if (ids.has(id) && Object.keys(l).length) log[id] = l
  return { v: 1, settingsAt: s.settingsAt || 0, profiles, custom: s.custom ?? [], resets: s.resets ?? {}, progress, log }
}

export function readSnapshot(): Snapshot {
  const progress: Record<string, Progress> = {}
  const log: Record<string, DayLog> = {}
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (!k) continue
    if (k.startsWith(PROGRESS_PREFIX)) progress[k.slice(PROGRESS_PREFIX.length)] = load<Progress>(k, {})
    else if (k.startsWith(LOG_PREFIX)) log[k.slice(LOG_PREFIX.length)] = load<DayLog>(k, {})
  }
  return normalize({
    settingsAt: load<number>(KEY.settingsAt, 0),
    profiles: load<Profile[]>(KEY.profiles, []),
    custom: load<Card[]>(KEY.custom, []),
    resets: load<Record<string, number>>(KEY.resets, {}),
    progress,
    log,
  })
}

export function writeSnapshot(snapshot: Snapshot) {
  const s = normalize(snapshot)
  for (const k of Object.keys(localStorage)) {
    if (k.startsWith(PROGRESS_PREFIX) && !(k.slice(PROGRESS_PREFIX.length) in s.progress)) localStorage.removeItem(k)
    if (k.startsWith(LOG_PREFIX) && !(k.slice(LOG_PREFIX.length) in s.log)) localStorage.removeItem(k)
  }
  save(KEY.profiles, s.profiles)
  save(KEY.custom, s.custom)
  save(KEY.settingsAt, s.settingsAt)
  save(KEY.resets, s.resets)
  for (const [id, p] of Object.entries(s.progress)) save(progressKey(id), p)
  for (const [id, l] of Object.entries(s.log)) save(logKey(id), l)
}

/**
 * Gộp hai bản dữ liệu (ưu tiên `a` khi hoà):
 * - hồ sơ & từ tự thêm: lấy bản có settingsAt mới hơn
 * - tiến độ từng thẻ: lấy lần ôn mới nhất
 * - nhật ký ngày: lấy số lớn hơn
 */
export function mergeSnapshots(rawA: Snapshot, rawB: Snapshot): Snapshot {
  const a = normalize(rawA)
  const b = normalize(rawB)
  const newer = a.settingsAt >= b.settingsAt ? a : b
  const resets: Record<string, number> = { ...a.resets }
  for (const [id, t] of Object.entries(b.resets)) resets[id] = Math.max(resets[id] ?? 0, t)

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
  return normalize({ settingsAt: newer.settingsAt, profiles: newer.profiles, custom: newer.custom, resets, progress, log })
}

/** Máy mới chưa học gì và chưa đổi cài đặt. */
export const isPristine = (s: Snapshot) =>
  s.settingsAt === 0 && s.custom.length === 0 && Object.keys(s.progress).length === 0

/** Xoá dữ liệu đồng bộ trên máy này (giữ lại người học đang chọn). */
export function clearSyncedData() {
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
