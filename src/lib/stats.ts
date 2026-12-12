import type { Card, CefrLevel, DayLog, Profile, Progress, StudentSummary, WeakWordStat } from '../types'
import { CEFR_ORDER } from '../types'
import { dayKey, retrievability, startOfDay, statusOf } from './srs'

const DAY = 86_400_000

export const dueCards = (cards: Card[], progress: Progress, now: number = Date.now()) =>
  cards.filter(c => {
    const s = progress[c.id]
    return !!s && s.due <= now
  })

export const unseenCards = (cards: Card[], progress: Progress) => cards.filter(c => !progress[c.id])

export const newLeftToday = (profile: Profile, log: DayLog) =>
  Math.max(0, profile.newPerDay - (log[dayKey()]?.learned ?? 0))

/** Số ngày học liên tục (tính cả hôm nay nếu đã học). */
export function streak(log: DayLog, now: number = Date.now()) {
  const d = new Date(now)
  if (!log[dayKey(d)]?.reviews) d.setDate(d.getDate() - 1)
  let n = 0
  while (log[dayKey(d)]?.reviews) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

export function lastDays(log: DayLog, count: number, now: number = Date.now()) {
  const out: { key: string; label: string; reviews: number }[] = []
  const d = new Date(now)
  d.setDate(d.getDate() - (count - 1))
  for (let i = 0; i < count; i++) {
    const key = dayKey(d)
    out.push({ key, label: `${d.getDate()}/${d.getMonth() + 1}`, reviews: log[key]?.reviews ?? 0 })
    d.setDate(d.getDate() + 1)
  }
  return out
}

export interface HeatmapCell {
  key: string
  label: string
  reviews: number
  learned: number
  level: 0 | 1 | 2 | 3 | 4
}

/** Lưới hoạt động `weeks` tuần gần nhất (căn theo Thứ 2 → Chủ nhật). */
export function heatmapDays(log: DayLog, weeks = 12, now: number = Date.now()): HeatmapCell[] {
  const totalDays = weeks * 7
  const today = new Date(startOfDay(now))
  const dayOfWeek = (today.getDay() + 6) % 7 // Mon=0 .. Sun=6
  const endSunday = new Date(today)
  endSunday.setDate(today.getDate() + (6 - dayOfWeek))

  const startMonday = new Date(endSunday)
  startMonday.setDate(endSunday.getDate() - (totalDays - 1))

  const out: HeatmapCell[] = []
  const cursor = new Date(startMonday)
  for (let i = 0; i < totalDays; i++) {
    const key = dayKey(cursor)
    const stat = log[key] ?? { reviews: 0, learned: 0 }
    const r = stat.reviews
    const level: 0 | 1 | 2 | 3 | 4 = r === 0 ? 0 : r < 10 ? 1 : r < 25 ? 2 : r < 50 ? 3 : 4
    out.push({
      key,
      label: `${cursor.getDate()}/${cursor.getMonth() + 1}`,
      reviews: r,
      learned: stat.learned,
      level,
    })
    cursor.setDate(cursor.getDate() + 1)
  }
  return out
}

export interface ForecastDay {
  key: string
  label: string
  due: number
}

/** Dự báo số thẻ đến hạn ôn trong `days` ngày tới (tính từ hôm nay). */
export function dueForecast(cards: Card[], progress: Progress, days = 7, now: number = Date.now()): ForecastDay[] {
  const todayStart = startOfDay(now)
  const out: ForecastDay[] = []
  const weekday = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']

  for (let i = 0; i < days; i++) {
    const d = new Date(todayStart + i * DAY)
    const from = i === 0 ? -Infinity : d.getTime()
    const to = d.getTime() + DAY
    let count = 0
    for (const c of cards) {
      const s = progress[c.id]
      if (!s) continue
      if (s.due >= from && s.due < to) count++
    }
    out.push({
      key: dayKey(d),
      label: i === 0 ? 'Hôm nay' : i === 1 ? 'Ngày mai' : weekday[d.getDay()],
      due: count,
    })
  }
  return out
}

export interface CefrProgress {
  level: CefrLevel
  total: number
  learned: number
  mastered: number
}

export function cefrBreakdown(cards: Card[], progress: Progress): CefrProgress[] {
  const map = new Map<CefrLevel, CefrProgress>(
    CEFR_ORDER.map(level => [level, { level, total: 0, learned: 0, mastered: 0 }]),
  )
  for (const c of cards) {
    if (!c.level) continue
    const row = map.get(c.level)
    if (!row) continue
    row.total++
    const st = progress[c.id]
    if (st) {
      row.learned++
      if (statusOf(st) === 'mastered') row.mastered++
    }
  }
  return CEFR_ORDER.map(l => map.get(l)!).filter(r => r.total > 0)
}

/** Trung bình xác suất còn nhớ (%) của các thẻ đã học. */
export function averageRetrievability(cards: Card[], progress: Progress, now: number = Date.now(), retention = 0.9): number {
  let sum = 0
  let count = 0
  for (const c of cards) {
    const s = progress[c.id]
    if (!s) continue
    sum += retrievability(s, now, retention)
    count++
  }
  return count ? Math.round((sum / count) * 100) : 100
}

/** Tổng hợp dữ liệu tóm tắt để hiển thị ở Dashboard Giáo viên. */
export function computeStudentSummary(
  cards: Card[],
  progress: Progress,
  log: DayLog,
  now: number = Date.now(),
): StudentSummary {
  const today = log[dayKey(now)] ?? { reviews: 0, learned: 0 }
  const weekReviews = lastDays(log, 7, now).reduce((sum, d) => sum + d.reviews, 0)

  let totalKnown = 0
  let mastered = 0
  let dueCount = 0
  let lastActiveAt = 0
  const weakList: WeakWordStat[] = []

  for (const c of cards) {
    const s = progress[c.id]
    if (!s) continue
    totalKnown++
    if (s.last > lastActiveAt) lastActiveAt = s.last
    if (s.due <= now) dueCount++
    if (statusOf(s) === 'mastered') mastered++
    if (s.lapses > 0) weakList.push({ word: c.word, meaning: c.meaning, lapses: s.lapses })
  }

  weakList.sort((a, b) => b.lapses - a.lapses)

  return {
    streak: streak(log, now),
    todayReviews: today.reviews,
    todayLearned: today.learned,
    weekReviews,
    totalKnown,
    mastered,
    dueCount,
    weakWords: weakList.slice(0, 6),
    lastActiveAt,
  }
}
