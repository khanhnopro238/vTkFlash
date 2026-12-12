import { useEffect, useRef, useState } from 'react'
import { btn, cx, field, SpeakButton } from '../components/ui'
import { speak } from '../lib/speech'
import { normalize, shuffle } from '../lib/utils'
import { useStore } from '../store'
import type { Card, Deck } from '../types'

export type QuizMode = 'meaning' | 'reverse' | 'listen' | 'synonym'

export const QUIZ_MODES: Record<QuizMode, { label: string; desc: string; icon: string }> = {
  meaning: { label: 'Chọn nghĩa', desc: 'Xem từ, chọn nghĩa tiếng Việt', icon: '🇻🇳' },
  reverse: { label: 'Việt → Anh', desc: 'Xem nghĩa, chọn từ tiếng Anh', icon: '🔁' },
  listen: { label: 'Nghe & viết', desc: 'Nghe rồi gõ lại đúng chính tả', icon: '🎧' },
  synonym: { label: 'Đồng nghĩa', desc: 'Chọn từ đồng nghĩa (paraphrase)', icon: '🔗' },
}

export function parseMode(m: string | null): QuizMode {
  return m === 'reverse' || m === 'listen' || m === 'synonym' ? m : 'meaning'
}

interface Question {
  card: Card
  prompt: string
  options: string[]
  answer: string
}

function buildQuestions(deck: Deck, trackPool: Card[], mode: QuizMode, count = 10): Question[] {
  const base = mode === 'synonym' ? deck.cards.filter(c => c.synonyms.length) : deck.cards
  const others = (c: Card) => {
    const sameDeck = deck.cards.filter(x => x.id !== c.id)
    return sameDeck.length >= 6 ? sameDeck : [...sameDeck, ...trackPool.filter(x => x.deckId !== deck.id)]
  }
  return shuffle(base)
    .slice(0, count)
    .map(card => {
      if (mode === 'listen') return { card, prompt: card.word, options: [], answer: card.word }
      let answer: string
      let pool: string[]
      if (mode === 'meaning') {
        answer = card.meaning
        pool = others(card).map(x => x.meaning)
      } else if (mode === 'reverse') {
        answer = card.word
        pool = others(card).map(x => x.word)
      } else {
        answer = shuffle(card.synonyms)[0]
        pool = others(card)
          .flatMap(x => x.synonyms)
          .filter(s => !card.synonyms.includes(s))
      }
      const distractors = shuffle([...new Set(pool)].filter(p => p !== answer)).slice(0, 3)
      return {
        card,
        prompt: mode === 'reverse' ? card.meaning : card.word,
        options: shuffle([answer, ...distractors]),
        answer,
      }
    })
}

interface Result {
  q: Question
  ok: boolean
  given: string
}

export function Quiz({ deckId, mode }: { deckId: string; mode: QuizMode }) {
  const { decks, profile } = useStore()
  const deck = decks.find(d => d.id === deckId)
  const [questions] = useState(() =>
    deck
      ? buildQuestions(
          deck,
          decks.filter(d => d.track === deck.track).flatMap(d => d.cards),
          mode,
        )
      : [],
  )
  const [i, setI] = useState(0)
  const [results, setResults] = useState<Result[]>([])
  const [given, setGiven] = useState<string | null>(null)
  const [typed, setTyped] = useState('')
  const [showHint, setShowHint] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const q = questions[i]
  const checked = given !== null
  const last = results[results.length - 1]

  useEffect(() => {
    if (q && mode === 'listen') {
      speak(q.card.word, profile.accent, profile.rate)
      inputRef.current?.focus()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i])

  function submit(answer: string) {
    if (!q || checked) return
    const ok = mode === 'listen' ? normalize(answer) === normalize(q.answer) : answer === q.answer
    setGiven(answer)
    setResults(r => [...r, { q, ok, given: answer }])
    if (mode !== 'listen') speak(q.card.word, profile.accent, profile.rate)
  }

  function next() {
    setGiven(null)
    setTyped('')
    setShowHint(false)
    setI(x => x + 1)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!q || e.target instanceof HTMLSelectElement) return
      if (checked && e.key === 'Enter') {
        e.preventDefault()
        next()
      } else if (!checked && mode !== 'listen' && ['1', '2', '3', '4'].includes(e.key)) {
        const opt = q.options[Number(e.key) - 1]
        if (opt) submit(opt)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const backHref = deck ? `#/deck/${deck.id}` : '#/decks'

  if (!deck || questions.length < 2) {
    return (
      <div className="py-16 text-center">
        <p className="text-slate-500">Bộ này chưa đủ từ để làm bài kiểm tra.</p>
        <a href={backHref} className={cx(btn.secondary, 'mt-4')}>
          Quay lại
        </a>
      </div>
    )
  }

  if (!q) {
    const score = results.filter(r => r.ok).length
    const wrong = results.filter(r => !r.ok)
    const pct = Math.round((score / results.length) * 100)
    return (
      <div className="pop-in mx-auto max-w-xl">
        <div className="rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
          <div className="text-6xl">{pct >= 80 ? '🏆' : pct >= 50 ? '👍' : '💪'}</div>
          <h1 className="mt-3 text-3xl font-bold tabular-nums">
            {score}/{results.length}
          </h1>
          <p className="mt-1 text-slate-500">
            {QUIZ_MODES[mode].label} · {deck.title}
          </p>
          <p className="mt-2 text-sm text-slate-600">
            {pct >= 80 ? 'Xuất sắc! Bạn nắm rất chắc bộ này.' : pct >= 50 ? 'Khá tốt, ôn lại vài từ sai nhé.' : 'Cần ôn thêm, cứ học đều mỗi ngày là lên!'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <a href={`#/quiz?deck=${deck.id}&mode=${mode}&t=${Date.now()}`} className={btn.primary}>
              Làm lại
            </a>
            <a href={`#/study?deck=${deck.id}`} className={btn.secondary}>
              Học bộ này
            </a>
            <a href={backHref} className={btn.ghost}>
              Xong
            </a>
          </div>
        </div>
        {wrong.length > 0 && (
          <div className="mt-5">
            <h2 className="mb-2 text-sm font-semibold text-slate-700">Các từ cần ôn lại</h2>
            <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200">
              {wrong.map(r => (
                <li key={r.q.card.id} className="flex items-center gap-3 p-3">
                  <SpeakButton text={r.q.card.word} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold">{r.q.card.word}</div>
                    <div className="text-sm text-slate-600">{r.q.card.meaning}</div>
                  </div>
                  <div className="text-right text-xs text-rose-500 line-through">{r.given || '(bỏ trống)'}</div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-4 flex items-center gap-3">
        <a href={backHref} className={cx(btn.ghost, 'px-3')} title="Thoát">
          ✕
        </a>
        <div className="flex flex-1 gap-1">
          {questions.map((_, n) => (
            <div
              key={n}
              className={cx(
                'h-2 flex-1 rounded-full',
                n < results.length ? (results[n].ok ? 'bg-emerald-400' : 'bg-rose-400') : n === i ? 'bg-indigo-300' : 'bg-slate-200',
              )}
            />
          ))}
        </div>
        <span className="text-xs tabular-nums text-slate-500">
          {i + 1}/{questions.length}
        </span>
      </div>

      <div key={i} className="pop-in rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{QUIZ_MODES[mode].label}</p>

        {mode === 'listen' ? (
          <>
            <div className="mt-5 flex justify-center gap-3">
              <SpeakButton text={q.card.word} size="lg" />
              <button
                type="button"
                onClick={() => speak(q.card.word, profile.accent, 0.6)}
                className="inline-flex h-14 items-center rounded-full bg-slate-100 px-4 text-sm font-semibold text-slate-600 hover:bg-slate-200"
              >
                🐢 Chậm
              </button>
            </div>
            <form
              className="mt-5"
              onSubmit={e => {
                e.preventDefault()
                submit(typed)
              }}
            >
              <input
                ref={inputRef}
                value={typed}
                onChange={e => setTyped(e.target.value)}
                disabled={checked}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                placeholder="Gõ từ bạn nghe được…"
                className={cx(field, 'py-3 text-center text-lg')}
              />
              {!checked && (
                <div className="mt-3 flex justify-center gap-2">
                  <button type="button" onClick={() => setShowHint(true)} className={btn.ghost}>
                    Gợi ý nghĩa
                  </button>
                  <button type="submit" className={btn.primary}>
                    Kiểm tra
                  </button>
                </div>
              )}
              {showHint && !checked && <p className="mt-2 text-sm text-slate-500">Nghĩa: {q.card.meaning}</p>}
            </form>
          </>
        ) : (
          <>
            <div className="mt-4 flex items-center justify-center gap-3">
              {q.card.emoji && <span className="text-4xl">{q.card.emoji}</span>}
              <p className="text-3xl font-bold tracking-tight">{q.prompt}</p>
              {mode !== 'reverse' && <SpeakButton text={q.card.word} />}
            </div>
            <div className="mt-6 grid gap-2">
              {q.options.map((opt, n) => {
                const isAnswer = opt === q.answer
                const isGiven = opt === given
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={checked}
                    onClick={() => submit(opt)}
                    className={cx(
                      'flex items-center gap-3 rounded-xl px-4 py-3 text-left font-medium ring-1 transition',
                      !checked && 'bg-white ring-slate-200 hover:bg-indigo-50 hover:ring-indigo-300',
                      checked && isAnswer && 'bg-emerald-50 text-emerald-800 ring-emerald-300',
                      checked && isGiven && !isAnswer && 'bg-rose-50 text-rose-700 ring-rose-300',
                      checked && !isAnswer && !isGiven && 'bg-white opacity-50 ring-slate-200',
                    )}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 text-xs text-slate-500">
                      {n + 1}
                    </span>
                    {opt}
                  </button>
                )
              })}
            </div>
          </>
        )}

        {checked && last && (
          <div
            className={cx(
              'pop-in mt-5 rounded-2xl p-4 text-left',
              last.ok ? 'bg-emerald-50 text-emerald-900' : 'bg-rose-50 text-rose-900',
            )}
          >
            <p className="font-semibold">{last.ok ? '✓ Chính xác!' : '✗ Chưa đúng'}</p>
            {!last.ok && mode === 'listen' && (
              <p className="mt-1 text-sm">
                Bạn viết: <span className="line-through">{last.given || '(bỏ trống)'}</span> → Đáp án:{' '}
                <b>{q.card.word}</b>
              </p>
            )}
            <p className="mt-1 text-sm">
              <b>{q.card.word}</b>
              {q.card.ipa && <span className="opacity-70"> /{q.card.ipa}/</span>} · {q.card.meaning}
            </p>
            {q.card.example && <p className="mt-1 text-sm italic opacity-80">{q.card.example}</p>}
          </div>
        )}
      </div>

      {checked && (
        <button type="button" onClick={next} className={cx(btn.primary, 'mt-4 w-full py-3.5 text-base')}>
          {i + 1 < questions.length ? 'Câu tiếp theo →' : 'Xem kết quả'}
        </button>
      )}
      <p className="mt-3 hidden text-center text-xs text-slate-400 sm:block">
        {mode === 'listen' ? 'Enter để kiểm tra / sang câu tiếp' : 'Phím 1–4 để chọn · Enter sang câu tiếp'}
      </p>
    </div>
  )
}
