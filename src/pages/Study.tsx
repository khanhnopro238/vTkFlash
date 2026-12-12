import {
  Award,
  Coffee,
  Info,
  Layers,
  Loader2,
  RotateCcw,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  btn,
  CefrBadge,
  cx,
  Highlight,
  IpaText,
  isFormTarget,
  isSentence,
  ProgressBar,
  SpeakButton,
} from '../components/ui'
import { useAppUI } from '../context/AppUIContext'
import { playWord } from '../lib/audio'
import { playComplete, playCorrect, playFlip, playWrong } from '../lib/sfx'
import { formatInterval, previewGrades, retrievability, type Grade } from '../lib/srs'
import { newLeftToday, unseenCards } from '../lib/stats'
import { useStore } from '../store'

const GRADES: { g: Grade; label: string; key: string; cls: string }[] = [
  {
    g: 0,
    label: 'Quên',
    key: '1',
    cls: 'border-[var(--accent-rose-lip)] bg-[var(--accent-rose-soft)] text-[var(--accent-rose-ink)] shadow-[0_3px_0_0_var(--accent-rose-lip)]',
  },
  {
    g: 1,
    label: 'Khó',
    key: '2',
    cls: 'border-[var(--accent-amber-lip)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber-ink)] shadow-[0_3px_0_0_var(--accent-amber-lip)]',
  },
  {
    g: 2,
    label: 'Nhớ',
    key: '3',
    cls: 'border-[var(--accent-emerald-lip)] bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald-ink)] shadow-[0_3px_0_0_var(--accent-emerald-lip)]',
  },
  {
    g: 3,
    label: 'Dễ',
    key: '4',
    cls: 'border-[var(--accent-sky-lip)] bg-[var(--accent-sky-soft)] text-[var(--accent-sky-ink)] shadow-[0_3px_0_0_var(--accent-sky-lip)]',
  },
]

function mix(due: string[], fresh: string[]) {
  const out: string[] = []
  let i = 0
  let j = 0
  while (i < due.length || j < fresh.length) {
    if (i < due.length) out.push(due[i++])
    if (i < due.length) out.push(due[i++])
    if (j < fresh.length) out.push(fresh[j++])
  }
  return out
}

export function Study({ deckId, more }: { deckId: string | null; more: boolean }) {
  const { decks, cardsById, progress, log, profile, grade, updateProfile, ensureOxfordDeck } = useStore()
  const { openWord } = useAppUI()

  const deck = deckId ? decks.find(d => d.id === deckId) : undefined
  const focus =
    deck ??
    decks.find(d => d.id === profile.lastDeck && d.cards.length > 0) ??
    decks.find(d => d.track === profile.track && d.cards.length > 0) ??
    decks[0]

  const [waitingOxford, setWaitingOxford] = useState(
    !!(deck?.lazyOxfordLevel && deck.cards.length === 0),
  )

  const buildQueue = useCallback(() => {
    const now = Date.now()
    const pool = deck ? deck.cards : decks.flatMap(d => d.cards)
    const due = pool
      .filter(c => {
        const s = progress[c.id]
        return !!s && s.due <= now
      })
      .sort((a, b) => progress[a.id].due - progress[b.id].due)
      .map(c => c.id)
    const limit = more ? 10 : newLeftToday(profile, log)
    const fresh = unseenCards(focus.cards, progress)
      .slice(0, limit)
      .map(c => c.id)
    return mix(due, fresh)
  }, [deck, decks, focus.cards, log, more, profile, progress])

  const [queue, setQueue] = useState<string[]>(() => (waitingOxford ? [] : buildQueue()))
  const [initialNew, setInitialNew] = useState(() => queue.filter(id => !progress[id]).length)
  const [idx, setIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [reviewed, setReviewed] = useState(0)

  // Touch swipe state (when card is flipped: drag right = Nhớ, drag left = Quên)
  const dragStartX = useRef<number | null>(null)
  const [dragX, setDragX] = useState(0)

  useEffect(() => {
    if (!deck?.lazyOxfordLevel || deck.cards.length > 0) {
      setWaitingOxford(false)
      return
    }
    let alive = true
    setWaitingOxford(true)
    ensureOxfordDeck(deck.lazyOxfordLevel).finally(() => {
      if (alive) setWaitingOxford(false)
    })
    return () => {
      alive = false
    }
  }, [deck?.id, deck?.lazyOxfordLevel, deck?.cards.length, ensureOxfordDeck])

  useEffect(() => {
    if (!waitingOxford && deck && deck.cards.length > 0 && queue.length === 0 && reviewed === 0) {
      const q = buildQueue()
      setQueue(q)
      setInitialNew(q.filter(id => !progress[id]).length)
    }
  }, [waitingOxford, deck, queue.length, reviewed, buildQueue, progress])

  useEffect(() => {
    if (deck) updateProfile({ lastDeck: deck.id })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deck?.id])

  const id = queue[idx]
  const card = id ? cardsById.get(id) : undefined
  const state = id ? progress[id] : undefined
  const reverse = profile.direction === 'vi-en'

  const previews = useMemo(
    () => previewGrades(state, Date.now(), profile.retention ?? 0.9),
    [state, profile.retention],
  )

  useEffect(() => {
    if (!card || !profile.autoSpeak) return
    if (reverse === flipped) {
      void playWord(card.word, {
        accent: profile.accent,
        rate: profile.rate,
        audioUs: card.audioUs,
        audioUk: card.audioUk,
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card?.id, idx, flipped])

  const flip = useCallback(() => {
    setFlipped(f => {
      if (!f) playFlip()
      return true
    })
  }, [])

  const onGrade = useCallback(
    (g: Grade) => {
      if (!id) return
      ;(document.activeElement as HTMLElement | null)?.blur()
      if (g === 0) playWrong()
      else playCorrect()
      grade(id, g)

      if (g === 0) {
        setQueue(q => {
          const next = [...q]
          next.splice(Math.min(next.length, idx + 4), 0, id)
          return next
        })
      }
      const nextIdx = idx + 1
      if (nextIdx >= queue.length && g !== 0) playComplete()
      setIdx(nextIdx)
      setFlipped(false)
      setDragX(0)
      setReviewed(r => r + 1)
    },
    [id, idx, grade, queue.length],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isFormTarget(e.target)) return
      if (!card) return
      const isFlipKey = e.key === ' ' || e.key === 'Enter'
      if (!flipped) {
        if (isFlipKey) {
          e.preventDefault()
          flip()
        }
        return
      }
      const g = GRADES.find(x => x.key === e.key)
      if (g) onGrade(g.g)
      else if (isFlipKey) {
        e.preventDefault()
        onGrade(2)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [card, flipped, flip, onGrade])

  const exitHref = deck ? `#/deck/${deck.id}` : '#/'
  const focusUnseen = unseenCards(focus.cards, progress).length

  if (waitingOxford) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-[var(--accent-teal-ink)]" />
        <p className="mt-3 text-sm text-[var(--ink-muted)]">Đang nạp bộ từ Oxford...</p>
      </div>
    )
  }

  if (queue.length === 0) {
    return (
      <div className="mx-auto max-w-md py-12 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-[var(--accent-teal-soft)] text-[var(--accent-teal-ink)]">
          <Coffee className="h-8 w-8" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold">Chưa có thẻ nào cần ôn</h1>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">
          {focusUnseen > 0
            ? `Bạn đã hoàn thành chỉ tiêu ${profile.newPerDay} từ mới hôm nay và chưa có thẻ nào đến hạn ôn.`
            : `Bạn đã học qua tất cả thẻ trong "${focus.title}".`}
        </p>
        <div className="mt-6 flex flex-col gap-2.5">
          {focusUnseen > 0 && (
            <a href={`#/study?deck=${focus.id}&more=1&t=${Date.now()}`} className={btn.primary}>
              <Sparkles className="h-4 w-4" /> Học thêm 10 từ mới
            </a>
          )}
          <a href={`#/learn?deck=${focus.id}`} className={btn.secondary}>
            <Layers className="h-4 w-4" /> Luyện tổng hợp bộ này
          </a>
          <a href="#/decks" className={btn.ghost}>
            Chọn bộ khác
          </a>
        </div>
      </div>
    )
  }

  if (!card) {
    return (
      <div className="pop-in mx-auto max-w-md py-12 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald-ink)]">
          <Award className="h-8 w-8" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold">Hoàn thành phiên ôn tập!</h1>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">
          Bạn đã ôn <b className="font-mono-ipa text-[var(--ink-primary)]">{reviewed}</b> lượt
          {initialNew ? `, gồm ${initialNew} từ mới` : ''}. Thuật toán FSRS đã cập nhật lịch ôn tối ưu cho từng từ.
        </p>
        <div className="mt-6 flex flex-col gap-2.5">
          {focusUnseen > 0 && (
            <a href={`#/study?deck=${focus.id}&more=1&t=${Date.now()}`} className={btn.primary}>
              Học thêm 10 từ mới
            </a>
          )}
          <a href={`#/quiz?deck=${focus.id}&mode=meaning`} className={btn.secondary}>
            Kiểm tra nhanh bộ "{focus.title}"
          </a>
          <a href="#/" className={btn.ghost}>
            Về trang chủ
          </a>
        </div>
      </div>
    )
  }

  const isNew = !state
  const sentence = isSentence(card.word)
  const retentionPct = state ? Math.round(retrievability(state, Date.now(), profile.retention ?? 0.9) * 100) : null

  return (
    <div className="mx-auto max-w-xl space-y-4">
      {/* Top progress header */}
      <div className="flex items-center gap-3">
        <a href={exitHref} className={cx(btn.ghost, 'px-2.5')} title="Thoát">
          <X className="h-5 w-5" />
        </a>
        <ProgressBar value={idx} max={queue.length} className="flex-1" />
        <span className="font-mono-ipa text-xs font-semibold tabular-nums text-[var(--ink-muted)]">
          {idx + 1}/{queue.length}
        </span>
      </div>

      {/* 3D Flip + Swipeable Flashcard */}
      <div
        className="flip-scene"
        onTouchStart={e => {
          if (flipped) dragStartX.current = e.touches[0].clientX
        }}
        onTouchMove={e => {
          if (dragStartX.current !== null && flipped) {
            setDragX(e.touches[0].clientX - dragStartX.current)
          }
        }}
        onTouchEnd={() => {
          if (dragStartX.current !== null && flipped) {
            if (dragX > 75) onGrade(2)
            else if (dragX < -75) onGrade(0)
            else setDragX(0)
          }
          dragStartX.current = null
        }}
      >
        <div
          style={
            dragX
              ? { transform: `translateX(${dragX}px) rotate(${dragX * 0.03}deg)`, transition: 'none' }
              : undefined
          }
          className="relative"
        >
          {flipped && dragX > 24 && (
            <span className="pointer-events-none absolute right-5 top-5 z-20 rounded-xl border-2 border-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)] px-3 py-1 text-xs font-bold text-[var(--accent-emerald-ink)]">
              NHỚ →
            </span>
          )}
          {flipped && dragX < -24 && (
            <span className="pointer-events-none absolute left-5 top-5 z-20 rounded-xl border-2 border-[var(--accent-rose)] bg-[var(--accent-rose-soft)] px-3 py-1 text-xs font-bold text-[var(--accent-rose-ink)]">
              ← QUÊN
            </span>
          )}

          <div
            onClick={() => !flipped && flip()}
            className={cx('flip-card min-h-[380px] w-full', flipped && 'flip-card-flipped', !flipped && 'cursor-pointer')}
          >
            {/* FRONT FACE */}
            <div className="flip-face tactile-card bg-paper-dots absolute inset-0 flex flex-col items-center justify-center rounded-3xl p-6 pt-14 text-center select-none">
              <div className="absolute inset-x-5 top-4 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span
                    className={cx(
                      'rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                      isNew
                        ? 'bg-[var(--accent-teal-soft)] text-[var(--accent-teal-ink)]'
                        : 'bg-[var(--bg-subtle)] text-[var(--ink-muted)]',
                    )}
                  >
                    {isNew ? 'Từ mới' : 'Ôn tập'}
                  </span>
                  <CefrBadge level={card.level} />
                </div>

                {retentionPct !== null && (
                  <span className="font-mono-ipa text-[11px] font-semibold text-[var(--ink-muted)]">
                    Nhớ ~{retentionPct}%
                  </span>
                )}
              </div>

              {reverse ? (
                <>
                  <p className={cx('font-bold text-[var(--ink-primary)]', sentence ? 'text-2xl' : 'text-3xl')}>
                    {card.meaning}
                  </p>
                  <p className="mt-3 text-sm text-[var(--ink-muted)]">Hãy nhớ từ tiếng Anh rồi chạm để kiểm tra</p>
                </>
              ) : (
                <>
                  <p
                    className={cx(
                      'font-display font-bold tracking-tight text-[var(--ink-primary)]',
                      sentence ? 'text-2xl sm:text-3xl' : 'text-4xl sm:text-5xl',
                    )}
                  >
                    {card.word}
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <IpaText ipa={card.ipa || card.ipaUs || card.ipaUk} className="text-base" />
                    {card.pos && <span className="text-xs italic text-[var(--ink-muted)]">({card.pos})</span>}
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <SpeakButton text={card.word} audioUs={card.audioUs} audioUk={card.audioUk} />
                    <button
                      type="button"
                      onClick={e => {
                        e.stopPropagation()
                        void playWord(card.word, {
                          accent: profile.accent,
                          rate: 0.65,
                          audioUs: card.audioUs,
                          audioUk: card.audioUk,
                        })
                      }}
                      className="inline-flex h-10 items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" /> 0.65×
                    </button>
                  </div>
                </>
              )}

              <p className="absolute bottom-4 text-xs text-[var(--ink-muted)]">Chạm vào thẻ hoặc nhấn Space để lật</p>
            </div>

            {/* BACK FACE */}
            <div className="flip-face flip-back tactile-card absolute inset-0 flex flex-col justify-between overflow-y-auto rounded-3xl p-6">
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <h2 className="font-display text-2xl font-bold text-[var(--ink-primary)]">{card.word}</h2>
                      <IpaText ipa={card.ipa || card.ipaUs || card.ipaUk} className="text-sm" />
                      {card.pos && <span className="text-xs italic text-[var(--ink-muted)]">{card.pos}</span>}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <SpeakButton text={card.word} size="sm" audioUs={card.audioUs} audioUk={card.audioUk} />
                    <button
                      type="button"
                      onClick={() => openWord(card)}
                      title="Mở chi tiết, YouGlish & chấm phát âm"
                      className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                    >
                      <Info className="h-3.5 w-3.5" /> Chi tiết
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  <p className="text-xl font-bold text-[var(--accent-teal-ink)]">{card.meaning}</p>
                  {card.enDef && <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">{card.enDef}</p>}

                  {card.example && (
                    <div className="flex items-start gap-2.5 rounded-xl bg-[var(--bg-subtle)] p-3">
                      <SpeakButton text={card.example} size="sm" />
                      <p className="text-sm italic text-[var(--ink-primary)]">
                        <Highlight text={card.example} word={card.word} />
                      </p>
                    </div>
                  )}

                  {card.synonyms.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                        Đồng nghĩa:
                      </span>
                      {card.synonyms.map(s => (
                        <span
                          key={s}
                          className="rounded-full bg-[var(--accent-teal-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent-teal-ink)]"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-[var(--border-hairline)] pt-2.5 text-[11px] text-[var(--ink-muted)]">
                <span>Vuốt trái (Quên) · Vuốt phải (Nhớ)</span>
                <button
                  type="button"
                  onClick={() => setFlipped(false)}
                  className="inline-flex items-center gap-1 font-semibold hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" /> Lật lại mặt trước
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Rating controls */}
      <div>
        {!flipped ? (
          <button type="button" onClick={flip} className={cx(btn.primary, 'w-full py-3.5 text-base')}>
            Lật thẻ (Space)
          </button>
        ) : (
          <div className="grid grid-cols-4 gap-2">
            {GRADES.map(x => (
              <button
                key={x.g}
                type="button"
                onClick={() => onGrade(x.g)}
                className={cx(
                  'tactile-btn flex-col border py-2.5 text-sm active:translate-y-[2px]',
                  x.cls,
                )}
              >
                <span>{x.label}</span>
                <span className="font-mono-ipa text-[11px] font-medium opacity-80">
                  {formatInterval(previews[x.g])}
                </span>
              </button>
            ))}
          </div>
        )}
        <p className="mt-2.5 hidden text-center text-xs text-[var(--ink-muted)] sm:block">
          Phím tắt: Space lật thẻ · Phím 1–4 để chấm (Enter = Nhớ)
        </p>
      </div>
    </div>
  )
}
