/** Hiệu ứng âm thanh xúc giác nhẹ bằng Web Audio API (không cần file mp3 bên ngoài). */
let ctx: AudioContext | null = null
let enabled = true

export function setSfxEnabled(on: boolean) {
  enabled = on
}

function getCtx(): AudioContext | null {
  if (!enabled || typeof window === 'undefined') return null
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  if (!ctx) ctx = new Ctor()
  if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
  return ctx
}

function tone(freq: number, duration: number, type: OscillatorType, gainVal: number, delay = 0) {
  const c = getCtx()
  if (!c) return
  const now = c.currentTime + delay
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, now)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
  osc.connect(gain)
  gain.connect(c.destination)
  osc.start(now)
  osc.stop(now + duration + 0.02)
}

export function playTap() {
  tone(480, 0.04, 'triangle', 0.05)
}

export function playFlip() {
  tone(340, 0.05, 'sine', 0.04)
  tone(520, 0.06, 'sine', 0.04, 0.035)
}

export function playCorrect() {
  tone(523.25, 0.09, 'sine', 0.07)
  tone(659.25, 0.13, 'sine', 0.07, 0.07)
}

export function playWrong() {
  tone(220, 0.12, 'triangle', 0.06)
  tone(175, 0.16, 'triangle', 0.06, 0.09)
}

export function playComplete() {
  tone(523.25, 0.1, 'sine', 0.07, 0)
  tone(659.25, 0.1, 'sine', 0.07, 0.08)
  tone(783.99, 0.18, 'sine', 0.08, 0.16)
}
