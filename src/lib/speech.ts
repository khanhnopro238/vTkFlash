import type { Accent } from '../types'

const synth: SpeechSynthesis | undefined =
  typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : undefined

let voices: SpeechSynthesisVoice[] = []

function refresh() {
  if (synth) voices = synth.getVoices()
}

if (synth) {
  refresh()
  synth.onvoiceschanged = refresh
}

export const speechSupported = !!synth

/** Ưu tiên giọng "Natural"/"Online" (Edge) hoặc Google (Chrome) vì nghe tự nhiên hơn. */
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

export function speak(text: string, lang: Accent, rate = 1) {
  if (!synth || !text.trim()) return
  synth.cancel()
  const u = new SpeechSynthesisUtterance(text.replace(/^—\s*/, ''))
  u.lang = lang
  u.rate = rate
  const v = pickVoice(lang)
  if (v) u.voice = v
  synth.speak(u)
}
