import type { CardState } from '../types'

/** 0 = Quên, 1 = Khó, 2 = Nhớ, 3 = Dễ */
export type Grade = 0 | 1 | 2 | 3

const MINUTE = 60_000
const DAY = 86_400_000

export function startOfDay(t: number = Date.now()) {
  const d = new Date(t)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

const pad = (n: number) => String(n).padStart(2, '0')

export function dayKey(t: Date | number = Date.now()) {
  const d = new Date(t)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/**
 * Thuật toán SM-2 rút gọn (giống Anki):
 * - Quên: học lại sau 10 phút, giảm hệ số dễ.
 * - Khó / Nhớ / Dễ: khoảng cách ôn tăng dần theo hệ số dễ (ease).
 */
export function review(prev: CardState | undefined, g: Grade, now: number = Date.now()): CardState {
  const reps = prev?.reps ?? 0
  let interval = prev?.interval ?? 0
  let ease = prev?.ease ?? 2.5
  let lapses = prev?.lapses ?? 0

  if (g === 0) {
    if (reps > 0) lapses++
    return { reps: 0, interval: 0, ease: Math.max(1.3, ease - 0.2), lapses, last: now, due: now + 10 * MINUTE }
  }

  if (g === 1) {
    interval = reps === 0 ? 1 : Math.max(interval + 1, Math.round(interval * 1.2))
    ease = Math.max(1.3, ease - 0.15)
  } else if (g === 2) {
    interval = reps === 0 ? 1 : reps === 1 ? Math.max(3, interval + 1) : Math.max(interval + 1, Math.round(interval * ease))
  } else {
    interval = reps === 0 ? 4 : Math.max(interval + 2, Math.round(Math.max(interval, 1) * ease * 1.3))
    ease = ease + 0.15
  }

  return { reps: reps + 1, interval, ease, lapses, last: now, due: startOfDay(now) + interval * DAY }
}

export function formatInterval(s: CardState) {
  const d = s.interval
  if (d === 0) return '10 phút'
  if (d < 30) return `${d} ngày`
  if (d < 365) return `${Math.round(d / 30)} tháng`
  return `${(d / 365).toFixed(1)} năm`
}

export type Status = 'new' | 'learning' | 'young' | 'mastered'

export function statusOf(s?: CardState): Status {
  if (!s) return 'new'
  if (s.reps === 0 || s.interval < 3) return 'learning'
  if (s.interval >= 21) return 'mastered'
  return 'young'
}
