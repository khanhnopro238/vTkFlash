import { useCallback, useEffect, useState } from 'react'
import { btn, cx, dictionaryUrl, Highlight, isFormTarget, isSentence, ProgressBar, SpeakButton } from '../components/ui'
import { speak } from '../lib/speech'
import { formatInterval, review, type Grade } from '../lib/srs'
import { newLeftToday, unseenCards } from '../lib/stats'
import { useStore } from '../store'

const GRADES: { g: Grade; label: string; key: string; style: string }[] = [
  { g: 0, label: 'Quên', key: '1', style: 'bg-rose-50 text-rose-700 ring-rose-200 hover:bg-rose-100' },
  { g: 1, label: 'Khó', key: '2', style: 'bg-amber-50 text-amber-700 ring-amber-200 hover:bg-amber-100' },
  { g: 2, label: 'Nhớ', key: '3', style: 'bg-emerald-50 text-emerald-700 ring-emerald-200 hover:bg-emerald-100' },
  { g: 3, label: 'Dễ', key: '4', style: 'bg-sky-50 text-sky-700 ring-sky-200 hover:bg-sky-100' },
]

/** Xen từ mới vào giữa các thẻ ôn: 2 thẻ ôn rồi 1 từ mới. */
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
  const { decks, cardsById, progress, log, profile, grade, updateProfile } = useStore()
  const deck = deckId ? decks.find(d => d.id === deckId) : undefined
  const focus = deck ?? decks.find(d => d.id === profile.lastDeck) ?? decks.find(d => d.track === profile.track) ?? decks[0]

  // Hàng đợi được tạo một lần khi mở phiên học
  const [queue, setQueue] = useState<string[]>(() => {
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
  })
  const [initialNew] = useState(() => queue.filter(id => !progress[id]).length)
  const [idx, setIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [reviewed, setReviewed] = useState(0)

  useEffect(() => {
    if (deck) updateProfile({ lastDeck: deck.id })
    // chỉ cần chạy khi mở phiên học của một bộ
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deck?.id])

  const id = queue[idx]
  const card = id ? cardsById.get(id) : undefined
  const state = id ? progress[id] : undefined
  const reverse = profile.direction === 'vi-en'

  // Tự đọc từ: chiều Anh→Việt đọc khi hiện thẻ, chiều Việt→Anh đọc khi lật thẻ
  useEffect(() => {
    if (!card || !profile.autoSpeak) return
    if (reverse === flipped) speak(card.word, profile.accent, profile.rate)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card?.id, idx, flipped])

  const flip = useCallback(() => setFlipped(true), [])

  const onGrade = useCallback(
    (g: Grade) => {
      if (!id) return
      ;(document.activeElement as HTMLElement | null)?.blur()
      grade(id, g)
      if (g === 0) {
        setQueue(q => {
          const next = [...q]
          next.splice(Math.min(next.length, idx + 4), 0, id)
          return next
        })
      }
      setIdx(i => i + 1)
      setFlipped(false)
      setReviewed(r => r + 1)
    },
    [id, idx, grade],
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

  if (queue.length === 0) {
    return (
      <div className="mx-auto max-w-md py-12 text-center">
        <div className="text-6xl">☕</div>
        <h1 className="mt-4 text-2xl font-bold">Chưa có thẻ nào cần học</h1>
        <p className="mt-2 text-slate-500">
          {focusUnseen > 0
            ? `Bạn đã đạt giới hạn ${profile.newPerDay} từ mới hôm nay và không còn thẻ nào đến hạn ôn.`
            : `Bạn đã học hết bộ "${focus.title}". Hãy chọn bộ khác.`}
        </p>
        <div className="mt-6 flex flex-col gap-2">
          {focusUnseen > 0 && (
            <a href={`#/study?deck=${focus.id}&more=1&t=${Date.now()}`} className={btn.primary}>
              Vẫn học thêm 10 từ mới
            </a>
          )}
          <a href="#/decks" className={btn.secondary}>
            Chọn bộ khác
          </a>
          <a href="#/" className={btn.ghost}>
            Về trang chủ
          </a>
        </div>
      </div>
    )
  }

  if (!card) {
    return (
      <div className="pop-in mx-auto max-w-md py-12 text-center">
        <div className="text-6xl">🎉</div>
        <h1 className="mt-4 text-2xl font-bold">Hoàn thành!</h1>
        <p className="mt-2 text-slate-500">
          Bạn đã ôn {reviewed} lượt{initialNew ? `, trong đó có ${initialNew} từ mới` : ''}. Những thẻ đã học sẽ tự quay lại
          đúng lúc bạn sắp quên.
        </p>
        <div className="mt-6 flex flex-col gap-2">
          {focusUnseen > 0 && (
            <a href={`#/study?deck=${focus.id}&more=1&t=${Date.now()}`} className={btn.primary}>
              Học thêm 10 từ mới
            </a>
          )}
          <a href={`#/quiz?deck=${focus.id}&mode=meaning`} className={btn.secondary}>
            Kiểm tra bộ "{focus.title}"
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

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-4 flex items-center gap-3">
        <a href={exitHref} className={cx(btn.ghost, 'px-3')} title="Thoát">
          ✕
        </a>
        <ProgressBar value={idx} max={queue.length} className="flex-1" />
        <span className="text-xs tabular-nums text-slate-500">
          {idx + 1}/{queue.length}
        </span>
      </div>

      <div
        key={`${card.id}-${idx}`}
        onClick={() => !flipped && flip()}
        className={cx(
          'pop-in relative flex min-h-[340px] flex-col items-center justify-center rounded-3xl bg-white p-6 pt-12 text-center shadow-sm ring-1 ring-slate-200',
          !flipped && 'cursor-pointer select-none',
        )}
      >
        <span
          className={cx(
            'absolute left-4 top-4 rounded-full px-2 py-0.5 text-[11px] font-semibold',
            isNew ? 'bg-violet-100 text-violet-700' : 'bg-slate-100 text-slate-500',
          )}
        >
          {isNew ? 'Từ mới' : 'Ôn tập'}
        </span>

        {card.emoji && <div className="mb-3 text-6xl">{card.emoji}</div>}

        {reverse && !flipped ? (
          <>
            <p className={cx('font-bold', sentence ? 'text-2xl' : 'text-3xl')}>{card.meaning}</p>
            <p className="mt-3 text-sm text-slate-400">Nói to bằng tiếng Anh, rồi lật thẻ để kiểm tra</p>
          </>
        ) : (
          <div className="flex items-center gap-3">
            <p className={cx('font-bold tracking-tight', sentence ? 'text-2xl' : 'text-4xl')}>{card.word}</p>
            <SpeakButton text={card.word} />
          </div>
        )}

        {flipped && (
          <div className="pop-in mt-5 w-full space-y-3 border-t border-slate-100 pt-5">
            {(card.ipa || card.pos) && (
              <p className="text-slate-500">
                {card.ipa && <span>/{card.ipa}/</span>}
                {card.pos && <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-xs italic">{card.pos}</span>}
              </p>
            )}
            <p className="text-xl font-semibold text-indigo-700">{card.meaning}</p>
            {card.example && (
              <div className="flex items-start justify-center gap-2 text-slate-600">
                <p className="italic">
                  <Highlight text={card.example} word={card.word} />
                </p>
                <SpeakButton text={card.example} size="sm" />
              </div>
            )}
            {card.synonyms.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">Đồng nghĩa</span>
                {card.synonyms.map(s => (
                  <span key={s} className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                    {s}
                  </span>
                ))}
              </div>
            )}
            {!sentence && (
              <a
                href={dictionaryUrl(card.word, focus.track)}
                target="_blank"
                rel="noreferrer"
                onClick={e => e.stopPropagation()}
                className="inline-block text-xs text-slate-400 underline hover:text-indigo-600"
              >
                Tra Cambridge ↗
              </a>
            )}
          </div>
        )}

        {!flipped && <p className="absolute bottom-4 text-xs text-slate-400">Chạm để lật thẻ</p>}
      </div>

      <div className="mt-4">
        {!flipped ? (
          <button type="button" onClick={flip} className={cx(btn.primary, 'w-full py-3.5 text-base')}>
            Lật thẻ
          </button>
        ) : (
          <div className="grid grid-cols-4 gap-2">
            {GRADES.map(x => (
              <button
                key={x.g}
                type="button"
                onClick={() => onGrade(x.g)}
                className={cx(
                  'flex flex-col items-center rounded-xl py-2.5 text-sm font-semibold ring-1 transition active:scale-95',
                  x.style,
                )}
              >
                <span>{x.label}</span>
                <span className="text-[11px] font-normal opacity-75">{formatInterval(review(state, x.g))}</span>
              </button>
            ))}
          </div>
        )}
        <p className="mt-3 hidden text-center text-xs text-slate-400 sm:block">
          Phím tắt: Space lật thẻ · 1 Quên · 2 Khó · 3 Nhớ · 4 Dễ
        </p>
      </div>
    </div>
  )
}
