import { ArrowLeft, Volume2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { playWord } from '../lib/audio'
import { statusOf, type Status } from '../lib/srs'
import { useStore } from '../store'
import type { Accent, CardState, CefrLevel } from '../types'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

const btnSize = 'px-4 py-2.5 text-sm'

export const btn = {
  primary: `tactile-btn tactile-btn-primary ${btnSize}`,
  amber: `tactile-btn tactile-btn-amber ${btnSize}`,
  secondary: `tactile-btn tactile-btn-secondary ${btnSize}`,
  danger: `tactile-btn tactile-btn-danger ${btnSize}`,
  ghost:
    'inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold text-[var(--ink-secondary)] transition hover:bg-[var(--bg-subtle)] active:scale-[.98] disabled:pointer-events-none disabled:opacity-40 cursor-pointer',
}

export const panel = 'tactile-card rounded-2xl p-5'
export const flatPanel = 'tactile-flat rounded-2xl p-5'

export const field =
  'w-full rounded-xl bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] border border-[var(--border-hairline)] outline-none transition placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-teal)] focus:ring-2 focus:ring-[var(--accent-teal)]/20'

export const fieldLabel = 'mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]'

export const isSentence = (w: string) => /[?.!]$/.test(w.trim())

export const isFormTarget = (t: EventTarget | null) =>
  t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement

export function SpeakButton({
  text,
  size = 'md',
  rate,
  accent,
  audioUs,
  audioUk,
  label,
  className,
}: {
  text: string
  size?: 'sm' | 'md' | 'lg'
  rate?: number
  accent?: Accent
  audioUs?: string
  audioUk?: string
  label?: string
  className?: string
}) {
  const { profile } = useStore()
  const [playing, setPlaying] = useState(false)
  const dims = { sm: 'h-8 w-8', md: 'h-10 w-10', lg: 'h-12 w-12' }[size]
  const icon = { sm: 'h-4 w-4', md: 'h-5 w-5', lg: 'h-6 w-6' }[size]

  async function onPlay(e: React.MouseEvent) {
    e.stopPropagation()
    setPlaying(true)
    try {
      await playWord(text, {
        accent: accent ?? profile.accent,
        rate: rate ?? profile.rate,
        audioUs,
        audioUk,
      })
    } finally {
      setPlaying(false)
    }
  }

  return (
    <button
      type="button"
      title={label ?? 'Nghe phát âm'}
      aria-label={label ?? `Nghe phát âm: ${text}`}
      onClick={onPlay}
      className={cx(
        'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--accent-teal-soft)] text-[var(--accent-teal-ink)] shadow-[0_2px_0_0_var(--border-lip)] transition hover:brightness-95 active:translate-y-[1px] active:shadow-none cursor-pointer',
        label ? 'px-3.5 py-2 text-xs font-semibold' : dims,
        playing && 'ring-2 ring-[var(--accent-teal)]/50',
        className,
      )}
    >
      <Volume2 className={cx(icon, playing && 'animate-pulse')} />
      {label && <span>{label}</span>}
    </button>
  )
}

const CEFR_STYLE: Record<CefrLevel, string> = {
  A1: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
  A2: 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/25',
  B1: 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25',
  B2: 'bg-teal-500/12 text-teal-700 dark:text-teal-300 border-teal-500/25',
  C1: 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25',
  C2: 'bg-stone-500/15 text-stone-800 dark:text-stone-200 border-stone-500/30',
}

export function CefrBadge({ level, className }: { level?: CefrLevel; className?: string }) {
  if (!level) return null
  return (
    <span
      className={cx(
        'inline-flex shrink-0 items-center rounded-md border px-1.5 py-0.5 font-mono-ipa text-[11px] font-semibold tracking-tight',
        CEFR_STYLE[level],
        className,
      )}
    >
      {level}
    </span>
  )
}

export const STATUS_LABEL: Record<Status, string> = {
  new: 'Mới',
  learning: 'Đang học',
  young: 'Đã nhớ',
  mastered: 'Thuộc lòng',
}

const STATUS_STYLE: Record<Status, string> = {
  new: 'bg-[var(--bg-subtle)] text-[var(--ink-muted)]',
  learning: 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber-ink)]',
  young: 'bg-[var(--accent-sky-soft)] text-[var(--accent-sky-ink)]',
  mastered: 'bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald-ink)]',
}

export function StatusBadge({ state }: { state?: CardState }) {
  const s = statusOf(state)
  return (
    <span className={cx('shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold', STATUS_STYLE[s])}>
      {STATUS_LABEL[s]}
    </span>
  )
}

export function ProgressBar({
  value,
  max,
  tone = 'teal',
  className,
}: {
  value: number
  max: number
  tone?: 'teal' | 'amber' | 'emerald'
  className?: string
}) {
  const pct = max ? Math.min(100, Math.round((value / max) * 100)) : 0
  const fill = {
    teal: 'bg-[var(--accent-teal)]',
    amber: 'bg-[var(--accent-amber)]',
    emerald: 'bg-[var(--accent-emerald)]',
  }[tone]
  return (
    <div className={cx('h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)] p-[2px]', className)}>
      <div className={cx('h-full rounded-full transition-all duration-300', fill)} style={{ width: `${pct}%` }} />
    </div>
  )
}

/** Hiển thị phiên âm IPA với trọng âm (ˈ) được làm nổi nhẹ để dễ nhìn khi đọc/dạy. */
export function IpaText({ ipa, className }: { ipa?: string; className?: string }) {
  if (!ipa) return null
  const clean = ipa.replace(/^\/|\/$/g, '')
  const parts = clean.split(/(ˈ[^\s.ˌ]+)/g)
  return (
    <span className={cx('font-mono-ipa text-[var(--ink-muted)]', className)}>
      /
      {parts.map((part, idx) =>
        part.startsWith('ˈ') ? (
          <span key={idx} className="font-semibold text-[var(--accent-teal-ink)]">
            {part}
          </span>
        ) : (
          <span key={idx}>{part}</span>
        ),
      )}
      /
    </span>
  )
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export function Highlight({ text, word }: { text: string; word: string }) {
  const w = word.trim()
  if (!w || isSentence(w)) return <>{text}</>
  const first = w.split(/\s+/)[0]
  const stem = first.length > 5 ? first.slice(0, first.length - 2) : first
  const parts = text.split(new RegExp(`\\b(${escapeRe(stem)}[a-z']*)`, 'gi'))
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <mark
            key={i}
            className="rounded bg-[var(--accent-amber-soft)] px-1 font-medium text-[var(--accent-amber-ink)]"
          >
            {p}
          </mark>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  )
}

export function PageTitle({
  children,
  sub,
  back,
  right,
}: {
  children: ReactNode
  sub?: ReactNode
  back?: string
  right?: ReactNode
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        {back && (
          <a
            href={back}
            className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-muted)] transition hover:text-[var(--ink-primary)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Quay lại
          </a>
        )}
        <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
          {children}
        </h1>
        {sub && <p className="mt-1 text-sm text-[var(--ink-muted)]">{sub}</p>}
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  )
}

export function dictionaryUrl(word: string, track: 'ielts' | 'basic') {
  const dict = track === 'basic' ? 'english-vietnamese' : 'english'
  return `https://dictionary.cambridge.org/dictionary/${dict}/${encodeURIComponent(word.toLowerCase())}`
}
