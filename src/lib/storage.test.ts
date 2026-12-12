import { describe, expect, it } from 'vitest'
import { computeStudentSummary, dueForecast, heatmapDays } from './stats'
import { mergeSnapshots, normalizeSnapshot } from './storage'
import type { Card, DayLog, Progress } from '../types'

describe('storage & stats', () => {
  const t0 = new Date('2026-06-10T09:00:00Z').getTime()

  it('migrates a V1 SM-2 snapshot to V2 FSRS snapshot and merges newer reviews cleanly', () => {
    const v1Remote = {
      v: 1,
      settingsAt: 1000,
      profiles: [{ id: 'me', name: 'Tôi', track: 'ielts', accent: 'en-GB', rate: 0.95, newPerDay: 20, direction: 'en-vi', autoSpeak: true }],
      custom: [],
      resets: {},
      progress: {
        me: {
          'ielts-verbs:analyse': { reps: 3, interval: 10, ease: 2.5, due: t0 + 10 * 86_400_000, lapses: 0, last: 500 },
        },
      },
      log: { me: { '2026-06-10': { reviews: 12, learned: 4 } } },
    } as const

    const v2Local = normalizeSnapshot({
      settingsAt: 2000,
      profiles: v1Remote.profiles as never,
      customDecks: [{ id: 'deck-1', title: 'Reading Cam 18', description: '', icon: 'book-open', track: 'ielts', createdAt: 2000 }],
      notes: { 'ielts-verbs:analyse': 'Nhớ ana + lyse' },
      progress: {
        me: {
          'ielts-verbs:assess': {
            due: t0 + 86_400_000,
            stability: 4,
            difficulty: 5,
            elapsed_days: 0,
            scheduled_days: 1,
            reps: 1,
            lapses: 0,
            state: 2,
            last: 1500,
          },
        },
      },
      log: { me: { '2026-06-10': { reviews: 18, learned: 5 } } },
    })

    const merged = mergeSnapshots(v1Remote as never, v2Local)
    expect(merged.v).toBe(2)
    expect(merged.customDecks).toHaveLength(1)
    expect(merged.notes['ielts-verbs:analyse']).toBe('Nhớ ana + lyse')
    expect(merged.progress.me['ielts-verbs:analyse'].stability).toBe(10)
    expect(merged.progress.me['ielts-verbs:assess'].stability).toBe(4)
    expect(merged.log.me['2026-06-10'].reviews).toBe(18)
  })

  it('computes heatmap, 7-day forecast, and student summary with weak words', () => {
    const cards: Card[] = [
      { id: 'c1', deckId: 'd1', word: 'hello', ipa: '', pos: 'interj', meaning: 'xin chào', example: '', synonyms: [] },
      { id: 'c2', deckId: 'd1', word: 'mitigate', ipa: '', pos: 'v', meaning: 'giảm nhẹ', example: '', synonyms: [] },
    ]
    const progress: Progress = {
      c1: { due: t0 - 1000, stability: 25, difficulty: 4, elapsed_days: 5, scheduled_days: 25, reps: 4, lapses: 0, state: 2, last: t0 - 86_400_000 },
      c2: { due: t0 + 2 * 86_400_000, stability: 1.5, difficulty: 7, elapsed_days: 0, scheduled_days: 2, reps: 2, lapses: 3, state: 1, last: t0 },
    }
    const log: DayLog = {
      '2026-06-10': { reviews: 15, learned: 2 },
    }

    const heat = heatmapDays(log, 4, t0)
    expect(heat).toHaveLength(28)
    expect(heat.some(h => h.reviews === 15 && h.level === 2)).toBe(true)

    const forecast = dueForecast(cards, progress, 7, t0)
    expect(forecast).toHaveLength(7)
    expect(forecast[0].due).toBe(1) // c1 overdue

    const summary = computeStudentSummary(cards, progress, log, t0)
    expect(summary.totalKnown).toBe(2)
    expect(summary.mastered).toBe(1)
    expect(summary.dueCount).toBe(1)
    expect(summary.weakWords[0]).toEqual({ word: 'mitigate', meaning: 'giảm nhẹ', lapses: 3 })
  })
})
