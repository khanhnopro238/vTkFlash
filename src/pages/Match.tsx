import { Award, Loader2, Puzzle, RotateCcw, Timer, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { btn, cx } from '../components/ui'
import { playWord } from '../lib/audio'
import { playComplete, playCorrect, playTap, playWrong } from '../lib/sfx'
import { load, save } from '../lib/storage'
import { shuffle } from '../lib/utils'
import { useStore } from '../store'
import type { Card } from '../types'

interface Tile {
  uid: string
  pairId: string
  kind: 'word' | 'meaning'
  text: string
  card: Card
}

const bestKey = (deckId: string) => `wta.matchBest.${deckId}`

function makeBoard(cards: Card[]): Tile[] {
  const chosen = shuffle(cards).slice(0, 6)
  const tiles: Tile[] = []
  for (const c of chosen) {
    tiles.push({ uid: `w-${c.id}`, pairId: c.id, kind: 'word', text: c.word, card: c })
    tiles.push({ uid: `m-${c.id}`, pairId: c.id, kind: 'meaning', text: c.meaning, card: c })
  }
  return shuffle(tiles)
}

export function Match({ deckId }: { deckId: string }) {
  const { decks, profile, ensureOxfordDeck } = useStore()
  const deck = decks.find(d => d.id === deckId)

  const [waitingOxford, setWaitingOxford] = useState(
    !!(deck?.lazyOxfordLevel && deck.cards.length === 0),
  )
  const [tiles, setTiles] = useState<Tile[]>(() => (deck && deck.cards.length >= 4 ? makeBoard(deck.cards) : []))
  const [selected, setSelected] = useState<Tile | null>(null)
  const [matched, setMatched] = useState<Set<string>>(() => new Set())
  const [wrongPair, setWrongPair] = useState<[string, string] | null>(null)
  const [startAt, setStartAt] = useState<number>(() => Date.now())
  const [elapsedMs, setElapsedMs] = useState(0)
  const [doneMs, setDoneMs] = useState<number | null>(null)
  const [bestMs, setBestMs] = useState<number | null>(() =>
    deck ? load<number | null>(bestKey(deck.id), null) : null,
  )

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
    if (!waitingOxford && deck && deck.cards.length >= 4 && tiles.length === 0) {
      setTiles(makeBoard(deck.cards))
      setStartAt(Date.now())
    }
  }, [waitingOxford, deck, tiles.length])

  useEffect(() => {
    if (doneMs !== null || tiles.length === 0) return
    const timer = window.setInterval(() => setElapsedMs(Date.now() - startAt), 100)
    return () => window.clearInterval(timer)
  }, [doneMs, startAt, tiles.length])

  if (!deck) {
    return (
      <div className="py-16 text-center">
        <p className="text-[var(--ink-muted)]">Không tìm thấy bộ từ.</p>
        <a href="#/decks" className={cx(btn.secondary, 'mt-4')}>
          Về kho từ
        </a>
      </div>
    )
  }

  if (waitingOxford) {
    return (
      <div className="py-16 text-center">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-[var(--accent-teal-ink)]" />
        <p className="mt-3 text-sm text-[var(--ink-muted)]">Đang nạp bộ từ...</p>
      </div>
    )
  }

  if (deck.cards.length < 4) {
    return (
      <div className="py-16 text-center">
        <p className="text-[var(--ink-muted)]">Cần ít nhất 4 từ trong bộ để chơi Ghép cặp.</p>
        <a href={`#/deck/${deck.id}`} className={cx(btn.secondary, 'mt-4')}>
          Quay lại
        </a>
      </div>
    )
  }

  function resetGame() {
    if (!deck) return
    setTiles(makeBoard(deck.cards))
    setSelected(null)
    setMatched(new Set())
    setWrongPair(null)
    setDoneMs(null)
    setElapsedMs(0)
    setStartAt(Date.now())
  }

  function tapTile(tile: Tile) {
    if (matched.has(tile.pairId) || wrongPair || doneMs !== null) return
    if (selected?.uid === tile.uid) {
      setSelected(null)
      return
    }
    if (tile.kind === 'word') {
      void playWord(tile.card.word, {
        accent: profile.accent,
        rate: profile.rate,
        audioUs: tile.card.audioUs,
        audioUk: tile.card.audioUk,
      })
    }
    if (!selected) {
      playTap()
      setSelected(tile)
      return
    }

    if (selected.pairId === tile.pairId && selected.kind !== tile.kind) {
      playCorrect()
      const nextMatched = new Set(matched).add(tile.pairId)
      setMatched(nextMatched)
      setSelected(null)

      if (nextMatched.size === tiles.length / 2) {
        const finalMs = Date.now() - startAt
        setDoneMs(finalMs)
        playComplete()
        if (bestMs === null || finalMs < bestMs) {
          setBestMs(finalMs)
          save(bestKey(deck!.id), finalMs)
        }
      }
    } else {
      playWrong()
      const pair: [string, string] = [selected.uid, tile.uid]
      setWrongPair(pair)
      setSelected(null)
      setTimeout(() => setWrongPair(null), 420)
    }
  }

  const fmtTime = (ms: number) => `${(ms / 1000).toFixed(1)}s`

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center justify-between gap-3">
        <a href={`#/deck/${deck.id}`} className={cx(btn.ghost, 'px-2.5')}>
          <X className="h-5 w-5" />
        </a>
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Puzzle className="h-4 w-4 text-[var(--accent-amber)]" />
          <span className="truncate">{deck.title}</span>
        </div>
        <div className="flex items-center gap-3">
          {bestMs !== null && (
            <span className="hidden font-mono-ipa text-xs text-[var(--ink-muted)] sm:inline">
              Kỷ lục: {fmtTime(bestMs)}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono-ipa text-sm font-bold text-[var(--accent-teal-ink)]">
            <Timer className="h-4 w-4" />
            {fmtTime(doneMs ?? elapsedMs)}
          </span>
        </div>
      </div>

      {doneMs !== null ? (
        <div className="pop-in tactile-card rounded-3xl p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald-ink)]">
            <Award className="h-8 w-8" />
          </div>
          <h1 className="mt-4 font-display text-3xl font-bold tabular-nums">{fmtTime(doneMs)}</h1>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            {bestMs === doneMs ? 'Kỷ lục mới trên bộ từ này!' : `Kỷ lục hiện tại: ${fmtTime(bestMs ?? doneMs)}`}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <button type="button" onClick={resetGame} className={btn.primary}>
              <RotateCcw className="h-4 w-4" /> Chơi ván mới
            </button>
            <a href={`#/deck/${deck.id}`} className={btn.secondary}>
              Quay lại bộ từ
            </a>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {tiles.map(t => {
            const isMatched = matched.has(t.pairId)
            const isSelected = selected?.uid === t.uid
            const isWrong = wrongPair?.includes(t.uid)
            return (
              <button
                key={t.uid}
                type="button"
                disabled={isMatched}
                onClick={() => tapTile(t)}
                className={cx(
                  'tactile-btn min-h-[92px] flex-col border p-3 text-center text-sm leading-snug transition-all',
                  isMatched && 'scale-95 opacity-0 pointer-events-none',
                  !isMatched &&
                    !isSelected &&
                    !isWrong &&
                    'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[0_3px_0_0_var(--border-lip)] hover:border-[var(--accent-teal)]',
                  isSelected &&
                    'border-[var(--accent-teal)] bg-[var(--accent-teal-soft)] text-[var(--accent-teal-ink)] ring-2 ring-[var(--accent-teal)]/35',
                  isWrong &&
                    'shake-wrong border-[var(--accent-rose)] bg-[var(--accent-rose-soft)] text-[var(--accent-rose-ink)]',
                )}
              >
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  {t.kind === 'word' ? 'EN' : 'VI'}
                </span>
                <span className={cx(t.kind === 'word' ? 'font-display text-base font-bold' : 'text-xs font-medium')}>
                  {t.text}
                </span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
