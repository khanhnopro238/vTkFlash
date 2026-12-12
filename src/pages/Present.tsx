import { useCallback, useEffect, useState } from 'react'
import { btn, cx, isFormTarget, isSentence, SpeakButton } from '../components/ui'
import { speak } from '../lib/speech'
import { shuffle } from '../lib/utils'
import { useStore } from '../store'
import type { Card } from '../types'

/** Chế độ trình chiếu khi dạy: thẻ chữ to, chuyển bằng phím mũi tên, không chấm điểm. */
export function Present({ deckId }: { deckId: string }) {
  const { decks, profile } = useStore()
  const deck = decks.find(d => d.id === deckId)
  const [order, setOrder] = useState<Card[]>(() => deck?.cards ?? [])
  const [i, setI] = useState(0)
  const [shown, setShown] = useState(false)
  const [reverse, setReverse] = useState(profile.direction === 'vi-en')
  const card = order[i]

  const go = useCallback(
    (d: number) => {
      setI(x => Math.min(order.length - 1, Math.max(0, x + d)))
      setShown(false)
    },
    [order.length],
  )

  useEffect(() => {
    if (card && !reverse) speak(card.word, profile.accent, profile.rate)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card?.id])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isFormTarget(e.target)) return
      if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        if (!shown && reverse && card) speak(card.word, profile.accent, profile.rate)
        setShown(!shown)
      } else if (e.key.toLowerCase() === 's' && card) speak(card.word, profile.accent, profile.rate)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, reverse, card, shown, profile.accent, profile.rate])

  if (!deck || !card) {
    return (
      <div className="py-16 text-center text-slate-500">
        Không tìm thấy bộ từ.{' '}
        <a href="#/decks" className="text-indigo-600 underline">
          Quay lại
        </a>
      </div>
    )
  }

  const sentence = isSentence(card.word)

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <a href={`#/deck/${deck.id}`} className={cx(btn.ghost, 'px-3')} title="Thoát">
          ✕
        </a>
        <h1 className="mr-auto font-semibold">
          {deck.icon} {deck.title}
        </h1>
        <button
          type="button"
          className={btn.secondary}
          onClick={() => {
            setOrder(o => shuffle(o))
            setI(0)
            setShown(false)
          }}
        >
          🔀 Trộn
        </button>
        <button
          type="button"
          className={btn.secondary}
          onClick={() => {
            setReverse(r => !r)
            setShown(false)
          }}
        >
          {reverse ? 'Việt → Anh' : 'Anh → Việt'}
        </button>
      </div>

      <div
        key={`${card.id}-${shown}`}
        onClick={() => {
          if (!shown && reverse) speak(card.word, profile.accent, profile.rate)
          setShown(s => !s)
        }}
        className="pop-in flex min-h-[60vh] cursor-pointer select-none flex-col items-center justify-center rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200"
      >
        {card.emoji && <div className="mb-4 text-8xl">{card.emoji}</div>}
        {reverse && !shown ? (
          <p className={cx('font-bold', sentence ? 'text-4xl' : 'text-5xl')}>{card.meaning}</p>
        ) : (
          <div className="flex items-center gap-4">
            <p className={cx('font-bold tracking-tight', sentence ? 'text-4xl' : 'text-6xl')}>{card.word}</p>
            <SpeakButton text={card.word} size="lg" />
          </div>
        )}
        {shown && (
          <div className="mt-6 space-y-2">
            {card.ipa && <p className="text-2xl text-slate-400">/{card.ipa}/</p>}
            <p className="text-3xl font-semibold text-indigo-700">{card.meaning}</p>
            {card.example && <p className="text-xl italic text-slate-500">{card.example}</p>}
          </div>
        )}
        {!shown && <p className="mt-8 text-sm text-slate-400">Chạm hoặc Space để xem đáp án</p>}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button type="button" onClick={() => go(-1)} disabled={i === 0} className={cx(btn.secondary, 'flex-1 py-3')}>
          ← Trước
        </button>
        <span className="text-sm tabular-nums text-slate-500">
          {i + 1}/{order.length}
        </span>
        <button
          type="button"
          onClick={() => go(1)}
          disabled={i === order.length - 1}
          className={cx(btn.primary, 'flex-1 py-3')}
        >
          Sau →
        </button>
      </div>
      <p className="mt-3 hidden text-center text-xs text-slate-400 sm:block">
        Phím ← → để chuyển thẻ · Space lật · S đọc lại
      </p>
    </div>
  )
}
