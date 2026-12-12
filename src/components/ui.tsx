import type { ReactNode } from 'react'
import { useStore } from '../store'
import { speak } from '../lib/speech'
import { statusOf, type Status } from '../lib/srs'
import type { CardState } from '../types'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

const btnBase =
  'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition active:scale-[.98] disabled:pointer-events-none disabled:opacity-40'

export const btn = {
  primary: `${btnBase} bg-indigo-600 text-white shadow-sm hover:bg-indigo-500`,
  secondary: `${btnBase} bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50`,
  ghost: `${btnBase} text-slate-600 hover:bg-slate-100`,
  danger: `${btnBase} bg-white text-rose-600 ring-1 ring-rose-200 hover:bg-rose-50`,
}

export const panel = 'rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200'
export const field =
  'w-full rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-slate-300 outline-none transition placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500'
export const fieldLabel = 'mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500'

export const isSentence = (w: string) => /[?.!]$/.test(w.trim())

/** Phím tắt bỏ qua khi người dùng đang gõ hoặc đang chọn trong ô nhập liệu. */
export const isFormTarget = (t: EventTarget | null) =>
  t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement

export function SpeakerIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M11 5 6 9H2v6h4l5 4V5z" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  )
}

export function SpeakButton({
  text,
  size = 'md',
  rate,
  className,
}: {
  text: string
  size?: 'sm' | 'md' | 'lg'
  rate?: number
  className?: string
}) {
  const { profile } = useStore()
  const dims = { sm: 'h-8 w-8', md: 'h-10 w-10', lg: 'h-14 w-14' }[size]
  const icon = { sm: 'h-4 w-4', md: 'h-5 w-5', lg: 'h-7 w-7' }[size]
  return (
    <button
      type="button"
      title="Nghe phát âm"
      aria-label={`Nghe phát âm: ${text}`}
      onClick={e => {
        e.stopPropagation()
        speak(text, profile.accent, rate ?? profile.rate)
      }}
      className={cx(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 transition hover:bg-indigo-100 active:scale-95',
        dims,
        className,
      )}
    >
      <SpeakerIcon className={icon} />
    </button>
  )
}

export const STATUS_LABEL: Record<Status, string> = {
  new: 'Mới',
  learning: 'Đang học',
  young: 'Đã nhớ',
  mastered: 'Thuộc',
}

const STATUS_STYLE: Record<Status, string> = {
  new: 'bg-slate-100 text-slate-500',
  learning: 'bg-amber-100 text-amber-700',
  young: 'bg-sky-100 text-sky-700',
  mastered: 'bg-emerald-100 text-emerald-700',
}

export function StatusBadge({ state }: { state?: CardState }) {
  const s = statusOf(state)
  return (
    <span className={cx('shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold', STATUS_STYLE[s])}>
      {STATUS_LABEL[s]}
    </span>
  )
}

export function ProgressBar({ value, max, className }: { value: number; max: number; className?: string }) {
  const pct = max ? Math.min(100, Math.round((value / max) * 100)) : 0
  return (
    <div className={cx('h-2 w-full overflow-hidden rounded-full bg-slate-100', className)}>
      <div className="h-full rounded-full bg-indigo-500 transition-all duration-300" style={{ width: `${pct}%` }} />
    </div>
  )
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Tô sáng từ đang học trong câu ví dụ (kể cả dạng chia: analyse → analysed). */
export function Highlight({ text, word }: { text: string; word: string }) {
  const w = word.trim()
  if (!w || isSentence(w)) return <>{text}</>
  const stem = w.length > 5 ? w.slice(0, w.length - 2) : w
  const parts = text.split(new RegExp(`\\b(${escapeRe(stem)}[a-z]*)`, 'gi'))
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="rounded bg-amber-100 px-0.5 text-inherit">
            {p}
          </mark>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  )
}

export function PageTitle({ children, sub, back }: { children: ReactNode; sub?: ReactNode; back?: string }) {
  return (
    <div className="mb-5">
      {back && (
        <a href={back} className="mb-2 inline-block text-sm text-slate-500 hover:text-slate-800">
          ← Quay lại
        </a>
      )}
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">{children}</h1>
      {sub && <p className="mt-1 text-sm text-slate-500">{sub}</p>}
    </div>
  )
}

export function dictionaryUrl(word: string, track: 'ielts' | 'basic') {
  const dict = track === 'basic' ? 'english-vietnamese' : 'english'
  return `https://dictionary.cambridge.org/dictionary/${dict}/${encodeURIComponent(word.toLowerCase())}`
}
