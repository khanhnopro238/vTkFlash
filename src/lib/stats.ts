import type { Card, DayLog, Profile, Progress } from '../types'
import { dayKey } from './srs'

export const dueCards = (cards: Card[], progress: Progress, now: number = Date.now()) =>
  cards.filter(c => {
    const s = progress[c.id]
    return !!s && s.due <= now
  })

export const unseenCards = (cards: Card[], progress: Progress) => cards.filter(c => !progress[c.id])

export const newLeftToday = (profile: Profile, log: DayLog) =>
  Math.max(0, profile.newPerDay - (log[dayKey()]?.learned ?? 0))

/** Số ngày học liên tục (tính cả hôm nay nếu đã học). */
export function streak(log: DayLog) {
  const d = new Date()
  if (!log[dayKey(d)]?.reviews) d.setDate(d.getDate() - 1)
  let n = 0
  while (log[dayKey(d)]?.reviews) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

export function lastDays(log: DayLog, count: number) {
  const out: { key: string; label: string; reviews: number }[] = []
  const d = new Date()
  d.setDate(d.getDate() - (count - 1))
  for (let i = 0; i < count; i++) {
    const key = dayKey(d)
    out.push({ key, label: `${d.getDate()}/${d.getMonth() + 1}`, reviews: log[key]?.reviews ?? 0 })
    d.setDate(d.getDate() + 1)
  }
  return out
}
