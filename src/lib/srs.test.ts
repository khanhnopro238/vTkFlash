import { describe, expect, it } from 'vitest'
import { formatInterval, migrateCardState, previewGrades, retrievability, review, statusOf } from './srs'

describe('srs (ts-fsrs)', () => {
  const t0 = new Date('2026-06-01T08:00:00Z').getTime()

  it('schedules a new card via FSRS and produces monotonically increasing intervals from Again to Easy', () => {
    const previews = previewGrades(undefined, t0)
    expect(previews[0].due).toBeLessThan(previews[1].due)
    expect(previews[1].due).toBeLessThanOrEqual(previews[2].due)
    expect(previews[2].due).toBeLessThan(previews[3].due)
    expect(previews[3].scheduled_days).toBeGreaterThanOrEqual(1)
  })

  it('graduates a learning card into review and computes decreasing retrievability over time', () => {
    const s1 = review(undefined, 2, t0) // Good -> +10m learning step
    expect(statusOf(s1)).toBe('learning')
    expect(formatInterval(s1, t0)).toContain('phút')

    const s2 = review(s1, 2, s1.due) // Good again -> graduates to Review
    expect(s2.state).toBe(2)
    expect(s2.scheduled_days).toBeGreaterThanOrEqual(1)

    const rNow = retrievability(s2, s2.last)
    const rLater = retrievability(s2, s2.last + 10 * 86_400_000)
    expect(rNow).toBeGreaterThan(0.95)
    expect(rLater).toBeLessThan(rNow)
  })

  it('migrates legacy SM-2 card state cleanly without losing reps or maturity', () => {
    const legacy = {
      reps: 5,
      interval: 30,
      ease: 2.5,
      due: t0 + 30 * 86_400_000,
      lapses: 1,
      last: t0,
    }
    const migrated = migrateCardState(legacy)
    expect(migrated).toBeDefined()
    expect(migrated?.stability).toBe(30)
    expect(migrated?.scheduled_days).toBe(30)
    expect(migrated?.state).toBe(2)
    expect(statusOf(migrated)).toBe('mastered')

    // Reviewing a migrated card works smoothly
    const next = review(migrated, 2, t0 + 30 * 86_400_000)
    expect(next.reps).toBe(6)
    expect(next.scheduled_days).toBeGreaterThan(30)
  })
})
