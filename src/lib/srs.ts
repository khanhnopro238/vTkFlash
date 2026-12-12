import { createEmptyCard, fsrs, Rating, State, type Card as FsrsCard, type Grade as FsrsGrade } from 'ts-fsrs'
import type { CardState } from '../types'

/** 0 = Quên, 1 = Khó, 2 = Nhớ, 3 = Dễ */
export type Grade = 0 | 1 | 2 | 3

const MINUTE = 60_000
const DAY = 86_400_000

const GRADE_TO_RATING: Record<Grade, FsrsGrade> = {
  0: Rating.Again,
  1: Rating.Hard,
  2: Rating.Good,
  3: Rating.Easy,
}

const schedulerCache = new Map<number, ReturnType<typeof fsrs>>()

function getScheduler(retention = 0.9) {
  const r = Math.min(0.97, Math.max(0.75, Math.round(retention * 100) / 100))
  let inst = schedulerCache.get(r)
  if (!inst) {
    inst = fsrs({
      request_retention: r,
      enable_fuzz: false,
      enable_short_term: true,
    })
    schedulerCache.set(r, inst)
  }
  return inst
}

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

/** Chuyển đổi dữ liệu SM-2 cũ (reps, interval, ease) sang trạng thái FSRS hợp lệ. */
export function migrateCardState(raw: unknown): CardState | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  const r = raw as Record<string, unknown>
  if (typeof r.due !== 'number') return undefined

  // Đã là định dạng FSRS
  if (typeof r.stability === 'number' && typeof r.difficulty === 'number' && typeof r.state === 'number') {
    const st = r.state
    const state: 0 | 1 | 2 | 3 = st === 0 || st === 1 || st === 2 || st === 3 ? st : 2
    return {
      due: r.due,
      stability: Math.max(0.1, r.stability),
      difficulty: Math.min(10, Math.max(1, r.difficulty)),
      elapsed_days: typeof r.elapsed_days === 'number' ? r.elapsed_days : 0,
      scheduled_days: typeof r.scheduled_days === 'number' ? r.scheduled_days : 0,
      learning_steps: typeof r.learning_steps === 'number' ? r.learning_steps : 0,
      reps: typeof r.reps === 'number' ? r.reps : 0,
      lapses: typeof r.lapses === 'number' ? r.lapses : 0,
      state,
      last: typeof r.last === 'number' ? r.last : r.due,
    }
  }

  // Chuyển đổi từ SM-2 cũ
  const reps = typeof r.reps === 'number' ? r.reps : 0
  const interval = typeof r.interval === 'number' ? r.interval : 0
  const ease = typeof r.ease === 'number' ? r.ease : 2.5
  const lapses = typeof r.lapses === 'number' ? r.lapses : 0
  const last = typeof r.last === 'number' ? r.last : r.due
  const stability = Math.max(0.5, interval > 0 ? interval : 0.5)
  const difficulty = Math.min(10, Math.max(1, Number((5 + (2.5 - ease) * 3).toFixed(2))))
  const state: 0 | 1 | 2 | 3 = reps === 0 || interval < 1 ? 1 : 2

  return {
    due: r.due,
    stability,
    difficulty,
    elapsed_days: 0,
    scheduled_days: Math.max(0, Math.round(interval)),
    learning_steps: 0,
    reps,
    lapses,
    state,
    last,
  }
}

function toFsrsCard(prev: CardState | undefined, now: number): FsrsCard {
  const s = migrateCardState(prev)
  if (!s) return createEmptyCard(new Date(now))
  return {
    due: new Date(s.due),
    stability: s.stability,
    difficulty: s.difficulty,
    scheduled_days: s.scheduled_days,
    learning_steps: s.learning_steps ?? 0,
    reps: s.reps,
    lapses: s.lapses,
    state: s.state as State,
    last_review: s.last ? new Date(s.last) : undefined,
  }
}

function fromFsrsCard(card: FsrsCard, prevLast: number | undefined, now: number): CardState {
  const elapsed_days = prevLast ? Math.max(0, Math.floor((now - prevLast) / DAY)) : 0
  return {
    due: card.due.getTime(),
    stability: Number(card.stability.toFixed(4)),
    difficulty: Number(card.difficulty.toFixed(4)),
    elapsed_days,
    scheduled_days: card.scheduled_days,
    learning_steps: card.learning_steps ?? 0,
    reps: card.reps,
    lapses: card.lapses,
    state: card.state as 0 | 1 | 2 | 3,
    last: card.last_review ? card.last_review.getTime() : now,
  }
}

/** Tính trạng thái FSRS mới sau khi chấm thẻ ở mức 0..3. */
export function review(prev: CardState | undefined, g: Grade, now: number = Date.now(), retention = 0.9): CardState {
  const f = getScheduler(retention)
  const fsrsCard = toFsrsCard(prev, now)
  const result = f.repeat(fsrsCard, new Date(now))[GRADE_TO_RATING[g]]
  return fromFsrsCard(result.card, prev?.last, now)
}

/** Xem trước lịch ôn cho cả 4 nút (Quên / Khó / Nhớ / Dễ). */
export function previewGrades(
  prev: CardState | undefined,
  now: number = Date.now(),
  retention = 0.9,
): Record<Grade, CardState> {
  const f = getScheduler(retention)
  const fsrsCard = toFsrsCard(prev, now)
  const rec = f.repeat(fsrsCard, new Date(now))
  return {
    0: fromFsrsCard(rec[Rating.Again].card, prev?.last, now),
    1: fromFsrsCard(rec[Rating.Hard].card, prev?.last, now),
    2: fromFsrsCard(rec[Rating.Good].card, prev?.last, now),
    3: fromFsrsCard(rec[Rating.Easy].card, prev?.last, now),
  }
}

/** Ước lượng xác suất còn nhớ (0..1) tại thời điểm `now`. */
export function retrievability(state: CardState | undefined, now: number = Date.now(), retention = 0.9): number {
  const s = migrateCardState(state)
  if (!s || s.state === State.New) return 0
  const f = getScheduler(retention)
  const r = f.retrievability(toFsrsCard(s, now), new Date(now))
  if (!Number.isFinite(r)) return 0
  return Math.min(1, Math.max(0, r))
}

export function formatInterval(s: CardState, now: number = Date.now()): string {
  const days = s.scheduled_days
  if (days >= 1) {
    if (days < 30) return `${days} ngày`
    if (days < 365) return `${Math.round(days / 30)} tháng`
    return `${(days / 365).toFixed(1)} năm`
  }
  const diffMs = Math.max(MINUTE, s.due - (s.last || now))
  const mins = Math.max(1, Math.round(diffMs / MINUTE))
  if (mins < 60) return `${mins} phút`
  const hrs = Math.round(mins / 60)
  return `${hrs} giờ`
}

export type Status = 'new' | 'learning' | 'young' | 'mastered'

export function statusOf(raw?: CardState): Status {
  const s = migrateCardState(raw)
  if (!s || (s.reps === 0 && s.state === 0)) return 'new'
  if (s.state === State.Learning || s.state === State.Relearning || s.scheduled_days < 3) return 'learning'
  if (s.scheduled_days >= 21 || s.stability >= 21) return 'mastered'
  return 'young'
}
