import { describe, expect, it } from 'vitest'
import { scorePronunciation } from './speechCheck'

describe('scorePronunciation', () => {
  it('scores 100 on exact match ignoring case and punctuation', () => {
    const r = scorePronunciation("What's your name?", 'whats your name')
    expect(r.score).toBe(100)
    expect(r.passed).toBe(true)
    expect(r.tokens.every(t => t.ok)).toBe(true)
  })

  it('allows minor 1-character ASR variation on longer words', () => {
    const r = scorePronunciation('analyse', 'analyze')
    expect(r.score).toBe(100)
    expect(r.passed).toBe(true)
  })

  it('flags missed tokens on partial spoken phrases', () => {
    const r = scorePronunciation('take a shower every morning', 'take a shower')
    expect(r.score).toBe(60)
    expect(r.passed).toBe(false)
    expect(r.tokens.map(t => t.ok)).toEqual([true, true, true, false, false])
  })
})
