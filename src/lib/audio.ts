import type { Accent } from '../types'
import { getCachedLookup, lookupWord } from './dictionary'

const synth: SpeechSynthesis | undefined =
  typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : undefined

let voices: SpeechSynthesisVoice[] = []
let activeAudio: HTMLAudioElement | null = null

function refresh() {
  if (synth) voices = synth.getVoices()
}

if (synth) {
  refresh()
  synth.onvoiceschanged = refresh
}

export const speechSupported = !!synth

/** Ưu tiên giọng "Natural"/"Online" (Edge) hoặc Google (Chrome). */
export function pickVoice(lang: Accent): SpeechSynthesisVoice | undefined {
  if (!voices.length) refresh()
  const target = lang.toLowerCase()
  const same = voices.filter(v => v.lang.replace('_', '-').toLowerCase() === target)
  return (
    same.find(v => /natural/i.test(v.name)) ??
    same.find(v => /online|google/i.test(v.name)) ??
    same[0] ??
    voices.find(v => v.lang.toLowerCase().startsWith('en'))
  )
}

export function stopAudio() {
  if (activeAudio) {
    try {
      activeAudio.pause()
      activeAudio.currentTime = 0
    } catch {
      // ignore
    }
    activeAudio = null
  }
  if (synth) {
    try {
      synth.cancel()
    } catch {
      // ignore
    }
  }
}

export function speak(text: string, lang: Accent, rate = 1): Promise<void> {
  return new Promise(resolve => {
    if (!synth || !text.trim()) {
      resolve()
      return
    }
    synth.cancel()
    const u = new SpeechSynthesisUtterance(text.replace(/^—\s*/, ''))
    u.lang = lang
    u.rate = rate
    const v = pickVoice(lang)
    if (v) u.voice = v
    u.onend = () => resolve()
    u.onerror = () => resolve()
    synth.speak(u)
  })
}

function playAudioUrl(url: string, rate: number): Promise<boolean> {
  return new Promise(resolve => {
    if (typeof Audio === 'undefined' || !url) {
      resolve(false)
      return
    }
    const audio = new Audio(url)
    activeAudio = audio
    audio.playbackRate = Math.min(2, Math.max(0.5, rate))
    let done = false
    const finish = (ok: boolean) => {
      if (done) return
      done = true
      if (activeAudio === audio) activeAudio = null
      resolve(ok)
    }
    audio.onended = () => finish(true)
    audio.onerror = () => finish(false)
    audio.play().catch(() => finish(false))
  })
}

function pickAudioUrl(accent: Accent, audioUs?: string, audioUk?: string): string {
  if (accent === 'en-GB') return audioUk || audioUs || ''
  return audioUs || audioUk || ''
}

/**
 * Phát âm 3 tầng miễn phí:
 * 1) Phát file .mp3 bản xứ (từ thẻ hoặc dictionary cache) với tốc độ tùy chỉnh (0.65× chậm vẫn rất rõ).
 * 2) Nếu là từ đơn chưa có mp3, thử tra nhanh trong 550ms để lấy .mp3 bản xứ.
 * 3) Fallback sang Web Speech API (Natural / Google voice) cho câu dài hoặc khi offline.
 */
export async function playWord(
  text: string,
  opts: { accent: Accent; rate?: number; audioUs?: string; audioUk?: string },
): Promise<void> {
  const clean = text.replace(/^—\s*/, '').trim()
  if (!clean) return
  stopAudio()

  const rate = opts.rate ?? 1
  let url = pickAudioUrl(opts.accent, opts.audioUs, opts.audioUk)

  const isSingleWord = !/[?.!,]/.test(clean) && clean.split(/\s+/).length <= 2
  if (!url && isSingleWord) {
    const cached = getCachedLookup(clean)
    if (cached) {
      url = pickAudioUrl(opts.accent, cached.audioUs, cached.audioUk)
    } else if (!clean.includes(' ')) {
      const quick = await Promise.race([
        lookupWord(clean),
        new Promise<null>(r => setTimeout(() => r(null), 550)),
      ])
      if (quick) url = pickAudioUrl(opts.accent, quick.audioUs, quick.audioUk)
    }
  }

  if (url) {
    const ok = await playAudioUrl(url, rate)
    if (ok) return
  }

  await speak(clean, opts.accent, rate)
}
