import type { Accent } from '../types'
import { normalize } from './utils'

interface SpeechRecognitionAlt {
  transcript: string
  confidence: number
}
interface SpeechRecognitionResultLike {
  readonly length: number
  item(index: number): SpeechRecognitionAlt
  [index: number]: SpeechRecognitionAlt
}
interface SpeechRecognitionResultListLike {
  readonly length: number
  [index: number]: SpeechRecognitionResultLike
}
interface SpeechRecognitionEventLike extends Event {
  results: SpeechRecognitionResultListLike
}
interface SpeechRecognitionErrorEventLike extends Event {
  error: string
}
interface SpeechRecognitionInstance extends EventTarget {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  continuous: boolean
  onresult: ((e: SpeechRecognitionEventLike) => void) | null
  onerror: ((e: SpeechRecognitionErrorEventLike) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}
type SpeechRecognitionCtor = new () => SpeechRecognitionInstance

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor
    webkitSpeechRecognition?: SpeechRecognitionCtor
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export const speechRecognitionSupported = !!getRecognitionCtor()

function levenshtein(a: string, b: string): number {
  const m = a.length
  const n = b.length
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0))
  for (let i = 0; i <= m; i++) dp[i][0] = i
  for (let j = 0; j <= n; j++) dp[0][j] = j
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost)
    }
  }
  return dp[m][n]
}

function tokenMatches(expected: string, spokenTokens: string[]): boolean {
  if (spokenTokens.includes(expected)) return true
  if (expected.length >= 4) {
    return spokenTokens.some(t => levenshtein(expected, t) <= 1)
  }
  return false
}

export interface PronunciationToken {
  word: string
  ok: boolean
}

export interface PronunciationScore {
  score: number
  passed: boolean
  tokens: PronunciationToken[]
}

/** Chấm điểm phát âm theo từng từ (cho phép sai số ASR 1 ký tự với từ >= 4 chữ). */
export function scorePronunciation(expected: string, spoken: string): PronunciationScore {
  const rawTokens = expected.trim().split(/\s+/).filter(Boolean)
  const spokenNormTokens = normalize(spoken).split(' ').filter(Boolean)
  if (!rawTokens.length) return { score: 0, passed: false, tokens: [] }

  const tokens: PronunciationToken[] = rawTokens.map(raw => {
    const clean = normalize(raw)
    if (!clean) return { word: raw, ok: true }
    const parts = clean.split(' ').filter(Boolean)
    const ok = parts.every(p => tokenMatches(p, spokenNormTokens))
    return { word: raw, ok }
  })

  const okCount = tokens.filter(t => t.ok).length
  const score = Math.round((okCount / tokens.length) * 100)
  return { score, passed: score >= 75, tokens }
}

/** Nghe 1 lượt từ microphone bằng Web Speech Recognition API (miễn phí trên trình duyệt). */
export function listenOnce(accent: Accent): { promise: Promise<string>; stop: () => void } {
  const Ctor = getRecognitionCtor()
  if (!Ctor) {
    return {
      promise: Promise.reject(new Error('Trình duyệt không hỗ trợ nhận diện giọng nói.')),
      stop: () => {},
    }
  }

  const rec = new Ctor()
  rec.lang = accent
  rec.interimResults = false
  rec.maxAlternatives = 3
  rec.continuous = false

  let settled = false
  const promise = new Promise<string>((resolve, reject) => {
    rec.onresult = e => {
      if (settled) return
      settled = true
      const first = e.results[0]
      const transcript = first?.[0]?.transcript ?? ''
      resolve(transcript.trim())
    }
    rec.onerror = e => {
      if (settled) return
      settled = true
      if (e.error === 'not-allowed') reject(new Error('Bạn chưa cấp quyền microphone cho trình duyệt.'))
      else if (e.error === 'no-speech') reject(new Error('Chưa nghe thấy giọng nói, hãy thử nói rõ hơn.'))
      else reject(new Error(`Lỗi micro: ${e.error}`))
    }
    rec.onend = () => {
      if (!settled) {
        settled = true
        reject(new Error('Không nhận được câu nói nào.'))
      }
    }
    try {
      rec.start()
    } catch (err) {
      settled = true
      reject(err instanceof Error ? err : new Error('Không khởi động được microphone.'))
    }
  })

  return {
    promise,
    stop: () => {
      try {
        rec.stop()
      } catch {
        // ignore stop errors
      }
    },
  }
}
