import { Award, CheckCircle2, HelpCircle, Loader2, Volume2, X, XCircle } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { btn, CefrBadge, cx, field, IpaText, SpeakButton } from '../components/ui'
import { useAppUI } from '../context/AppUIContext'
import { playWord } from '../lib/audio'
import { makeCloze, type ClozeQuestion } from '../lib/cloze'
import { playComplete, playCorrect, playWrong } from '../lib/sfx'
import { normalize, shuffle } from '../lib/utils'
import { useStore } from '../store'
import type { Card, Deck } from '../types'

export type QuizMode = 'meaning' | 'reverse' | 'listen' | 'synonym' | 'cloze'

export const QUIZ_MODES: Record<QuizMode, { label: string; desc: string }> = {
  meaning: { label: 'Chọn nghĩa', desc: 'Xem từ tiếng Anh, chọn nghĩa tiếng Việt' },
  reverse: { label: 'Việt → Anh', desc: 'Xem nghĩa tiếng Việt, chọn từ tiếng Anh' },
  cloze: { label: 'Điền câu (Cloze)', desc: 'Điền đúng từ vào câu ví dụ ngữ cảnh' },
  listen: { label: 'Nghe & viết', desc: 'Nghe phát âm bản xứ rồi gõ chính tả' },
  synonym: { label: 'Đồng nghĩa', desc: 'Chọn từ đồng nghĩa (IELTS paraphrase)' },
}

export function parseMode(m: string | null): QuizMode {
  return m === 'reverse' || m === 'listen' || m === 'synonym' || m === 'cloze' ? m : 'meaning'
}

interface Question {
  card: Card
  prompt: string
  options: string[]
  answer: string
  cloze?: ClozeQuestion
}

function buildQuestions(deck: Deck, trackPool: Card[], mode: QuizMode, count = 10): Question[] {
  let base = deck.cards
  if (mode === 'synonym') base = deck.cards.filter(c => c.synonyms.length)
  if (mode === 'cloze') base = deck.cards.filter(c => c.example && makeCloze(c.example, c.word))

  const others = (c: Card) => {
    const sameDeck = deck.cards.filter(x => x.id !== c.id)
    return sameDeck.length >= 6 ? sameDeck : [...sameDeck, ...trackPool.filter(x => x.deckId !== deck.id)]
  }

  return shuffle(base)
    .slice(0, count)
    .map(card => {
      if (mode === 'listen') return { card, prompt: card.word, options: [], answer: card.word }
      if (mode === 'cloze') {
        const cloze = makeCloze(card.example, card.word)!
        return { card, prompt: card.meaning, options: [], answer: cloze.answer, cloze }
      }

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
  const { decks, profile, grade, ensureOxfordDeck } = useStore()
  const { openWord } = useAppUI()
  const deck = decks.find(d => d.id === deckId)

  const [waitingOxford, setWaitingOxford] = useState(
    !!(deck?.lazyOxfordLevel && deck.cards.length === 0),
  )
  const [questions, setQuestions] = useState<Question[]>(() => {
    if (!deck || deck.cards.length === 0) return []
    return buildQuestions(
      deck,
      decks.filter(d => d.track === deck.track && d.cards.length > 0).flatMap(d => d.cards),
      mode,
    )
  })
  const [i, setI] = useState(0)
  const [results, setResults] = useState<Result[]>([])
  const [given, setGiven] = useState<string | null>(null)
  const [typed, setTyped] = useState('')
  const [showHint, setShowHint] = useState(false)
  const [syncFSRS, setSyncFSRS] = useState(true)
  const inputRef = useRef<HTMLInputElement>(null)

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
    if (!waitingOxford && deck && deck.cards.length > 0 && questions.length === 0) {
      setQuestions(
        buildQuestions(
          deck,
          decks.filter(d => d.track === deck.track && d.cards.length > 0).flatMap(d => d.cards),
          mode,
        ),
      )
    }
  }, [waitingOxford, deck, decks, mode, questions.length])

  const q = questions[i]
  const checked = given !== null
  const last = results[results.length - 1]
  const isTextInputMode = mode === 'listen' || mode === 'cloze'

  useEffect(() => {
    if (!q) return
    if (mode === 'listen') {
      void playWord(q.card.word, {
        accent: profile.accent,
        rate: profile.rate,
        audioUs: q.card.audioUs,
        audioUk: q.card.audioUk,
      })
    }
    if (isTextInputMode) {
      setTimeout(() => inputRef.current?.focus(), 40)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, q?.card.id])

  function submit(answer: string) {
    if (!q || checked) return
    const ok = isTextInputMode ? normalize(answer) === normalize(q.answer) : answer === q.answer
    setGiven(answer)
    setResults(r => [...r, { q, ok, given: answer }])
    if (ok) playCorrect()
    else playWrong()

    if (syncFSRS) {
      grade(q.card.id, ok ? 2 : 0)
    }
    if (mode !== 'listen') {
      void playWord(q.card.word, {
        accent: profile.accent,
        rate: profile.rate,
        audioUs: q.card.audioUs,
        audioUk: q.card.audioUk,
      })
    }
  }

  function next() {
    if (i + 1 >= questions.length) playComplete()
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
      } else if (!checked && !isTextInputMode && ['1', '2', '3', '4'].includes(e.key)) {
        const opt = q.options[Number(e.key) - 1]
        if (opt) submit(opt)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const backHref = deck ? `#/deck/${deck.id}` : '#/decks'

  if (waitingOxford) {
    return (
      <div className="py-16 text-center">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-[var(--accent-teal-ink)]" />
        <p className="mt-3 text-sm text-[var(--ink-muted)]">Đang nạp bộ từ...</p>
      </div>
    )
  }

  if (!deck || questions.length < 2) {
    return (
      <div className="py-16 text-center">
        <p className="text-[var(--ink-muted)]">Bộ này chưa đủ câu phù hợp cho chế độ "{QUIZ_MODES[mode].label}".</p>
        <a href={backHref} className={cx(btn.secondary, 'mt-4')}>
          Quay lại bộ từ
        </a>
      </div>
    )
  }

  if (!q) {
    const score = results.filter(r => r.ok).length
    const wrong = results.filter(r => !r.ok)
    const pct = Math.round((score / results.length) * 100)
    return (
      <div className="pop-in mx-auto max-w-xl space-y-5">
        <div className="tactile-card rounded-3xl p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-[var(--accent-teal-soft)] text-[var(--accent-teal-ink)]">
            <Award className="h-8 w-8" />
          </div>
          <h1 className="mt-3 font-mono-ipa text-4xl font-bold tabular-nums">
            {score}/{results.length}
          </h1>
          <p className="mt-1 text-sm font-medium text-[var(--ink-muted)]">
            {QUIZ_MODES[mode].label} · {deck.title}
          </p>
          <p className="mt-2 text-sm text-[var(--ink-secondary)]">
            {pct >= 80
              ? 'Xuất sắc! Bạn nắm rất chắc các từ này.'
              : pct >= 50
                ? 'Khá tốt! Hãy xem lại vài từ còn nhầm bên dưới.'
                : 'Cần ôn thêm nhé — những từ sai đã được tự động đưa về đầu hàng đợi FSRS.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <a href={`#/quiz?deck=${deck.id}&mode=${mode}&t=${Date.now()}`} className={btn.primary}>
              Làm lại
            </a>
            <a href={`#/study?deck=${deck.id}`} className={btn.secondary}>
              Ôn Flashcard
            </a>
            <a href={backHref} className={btn.ghost}>
              Xong
            </a>
          </div>
        </div>

        {wrong.length > 0 && (
          <div>
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Các từ cần ôn lại (bấm để xem chi tiết)
            </h2>
            <ul className="tactile-flat divide-y divide-[var(--border-hairline)] overflow-hidden rounded-2xl">
              {wrong.map(r => (
                <li
                  key={r.q.card.id}
                  onClick={() => openWord(r.q.card)}
                  className="flex items-center gap-3 p-3.5 hover:bg-[var(--bg-subtle)]/70 cursor-pointer"
                >
                  <SpeakButton text={r.q.card.word} size="sm" audioUs={r.q.card.audioUs} audioUk={r.q.card.audioUk} />
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-[var(--ink-primary)]">{r.q.card.word}</div>
                    <div className="text-xs text-[var(--ink-muted)]">{r.q.card.meaning}</div>
                  </div>
                  <div className="text-right text-xs text-[var(--accent-rose-ink)] line-through">
                    {r.given || '(bỏ trống)'}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-xl space-y-4">
      {/* Top bar */}
      <div className="flex items-center gap-3">
        <a href={backHref} className={cx(btn.ghost, 'px-2.5')} title="Thoát">
          <X className="h-5 w-5" />
        </a>
        <div className="flex flex-1 gap-1.5">
          {questions.map((_, n) => (
            <div
              key={n}
              className={cx(
                'h-2.5 flex-1 rounded-full transition-colors',
                n < results.length
                  ? results[n].ok
                    ? 'bg-[var(--accent-emerald)]'
                    : 'bg-[var(--accent-rose)]'
                  : n === i
                    ? 'bg-[var(--accent-teal)]'
                    : 'bg-[var(--bg-subtle)]',
              )}
            />
          ))}
        </div>
        <span className="font-mono-ipa text-xs font-semibold tabular-nums text-[var(--ink-muted)]">
          {i + 1}/{questions.length}
        </span>
      </div>

      {/* Question Card */}
      <div key={i} className="pop-in tactile-card rounded-3xl p-6 text-center">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            {QUIZ_MODES[mode].label}
          </span>
          <label className="flex items-center gap-1.5 text-[11px] text-[var(--ink-muted)] cursor-pointer">
            <input
              type="checkbox"
              checked={syncFSRS}
              onChange={e => setSyncFSRS(e.target.checked)}
              className="h-3.5 w-3.5 accent-[var(--accent-teal)]"
            />
            Cập nhật FSRS
          </label>
        </div>

        {mode === 'listen' ? (
          <>
            <div className="mt-6 flex justify-center gap-3">
              <SpeakButton text={q.card.word} size="lg" audioUs={q.card.audioUs} audioUk={q.card.audioUk} />
              <button
                type="button"
                onClick={() =>
                  void playWord(q.card.word, {
                    accent: profile.accent,
                    rate: 0.65,
                    audioUs: q.card.audioUs,
                    audioUk: q.card.audioUk,
                  })
                }
                className={cx(btn.secondary, 'h-12 rounded-full px-4 text-xs')}
              >
                <Volume2 className="h-4 w-4" /> Chậm 0.65×
              </button>
            </div>
            <form
              className="mt-5"
              onSubmit={e => {
                e.preventDefault()
                if (typed.trim()) submit(typed)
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
                placeholder="Gõ chính xác từ bạn nghe được…"
                className={cx(field, 'py-3 text-center text-lg font-semibold')}
              />
              {!checked && (
                <div className="mt-3 flex justify-center gap-2">
                  <button type="button" onClick={() => setShowHint(true)} className={btn.ghost}>
                    <HelpCircle className="h-4 w-4" /> Gợi ý nghĩa
                  </button>
                  <button type="submit" disabled={!typed.trim()} className={btn.primary}>
                    Kiểm tra
                  </button>
                </div>
              )}
              {showHint && !checked && (
                <p className="mt-2 text-sm text-[var(--ink-secondary)]">Nghĩa: {q.card.meaning}</p>
              )}
            </form>
          </>
        ) : mode === 'cloze' && q.cloze ? (
          <>
            <div className="mt-5 rounded-2xl bg-[var(--bg-subtle)] p-4 text-left sm:p-5">
              <p className="text-base leading-relaxed text-[var(--ink-primary)] sm:text-lg">
                {q.cloze.before}
                <span className="mx-1 inline-block min-w-[85px] border-b-2 border-[var(--accent-teal)] px-2 text-center font-mono-ipa font-bold text-[var(--accent-teal-ink)]">
                  {checked ? q.cloze.answer : '_____'}
                </span>
                {q.cloze.after}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)]">
                <CefrBadge level={q.card.level} />
                <span>
                  Nghĩa: <b className="text-[var(--ink-primary)]">{q.card.meaning}</b>
                </span>
                {showHint && <span className="font-mono-ipa">· Gợi ý: {q.cloze.hint}</span>}
              </div>
            </div>
            <form
              className="mt-5"
              onSubmit={e => {
                e.preventDefault()
                if (typed.trim()) submit(typed)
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
                placeholder="Điền từ còn thiếu..."
                className={cx(field, 'py-3 text-center text-lg font-semibold')}
              />
              {!checked && (
                <div className="mt-3 flex justify-center gap-2">
                  <button type="button" onClick={() => setShowHint(true)} className={btn.ghost}>
                    <HelpCircle className="h-4 w-4" /> Gợi ý chữ cái
                  </button>
                  <button type="submit" disabled={!typed.trim()} className={btn.primary}>
                    Kiểm tra
                  </button>
                </div>
              )}
            </form>
          </>
        ) : (
          <>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <p className="font-display text-3xl font-bold tracking-tight">{q.prompt}</p>
              {mode !== 'reverse' && (
                <SpeakButton text={q.card.word} audioUs={q.card.audioUs} audioUk={q.card.audioUk} />
              )}
            </div>
            {mode !== 'reverse' && <IpaText ipa={q.card.ipa} className="mt-1 inline-block text-sm" />}

            <div className="mt-6 grid gap-2.5">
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
                      'tactile-btn justify-start border px-4 py-3 text-left text-sm font-medium',
                      !checked &&
                        'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] hover:border-[var(--accent-teal)]',
                      checked &&
                        isAnswer &&
                        'border-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald-ink)]',
                      checked &&
                        isGiven &&
                        !isAnswer &&
                        'shake-wrong border-[var(--accent-rose)] bg-[var(--accent-rose-soft)] text-[var(--accent-rose-ink)]',
                      checked && !isAnswer && !isGiven && 'opacity-45 border-[var(--border-hairline)]',
                    )}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[var(--bg-subtle)] font-mono-ipa text-xs text-[var(--ink-muted)]">
                      {n + 1}
                    </span>
                    <span className="flex-1">{opt}</span>
                  </button>
                )
              })}
            </div>
          </>
        )}

        {checked && last && (
          <div
            className={cx(
              'pop-in mt-5 rounded-2xl p-4 text-left text-sm',
              last.ok
                ? 'bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald-ink)]'
                : 'bg-[var(--accent-rose-soft)] text-[var(--accent-rose-ink)]',
            )}
          >
            <p className="flex items-center gap-1.5 font-bold">
              {last.ok ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
              {last.ok ? 'Chính xác!' : 'Chưa đúng'}
            </p>
            {!last.ok && isTextInputMode && (
              <p className="mt-1">
                Bạn nhập: <span className="line-through">{last.given || '(bỏ trống)'}</span> → Đáp án:{' '}
                <b>{q.answer}</b>
              </p>
            )}
            <p className="mt-1">
              <b>{q.card.word}</b>{' '}
              {q.card.ipa && <span className="font-mono-ipa opacity-75">/{q.card.ipa}/</span>} · {q.card.meaning}
            </p>
            {q.card.example && <p className="mt-1 text-xs italic opacity-85">{q.card.example}</p>}
          </div>
        )}
      </div>

      {checked && (
        <button type="button" onClick={next} className={cx(btn.primary, 'w-full py-3.5 text-base')}>
          {i + 1 < questions.length ? 'Câu tiếp theo →' : 'Xem kết quả'}
        </button>
      )}
      <p className="hidden text-center text-xs text-[var(--ink-muted)] sm:block">
        {isTextInputMode ? 'Enter để kiểm tra / sang câu tiếp' : 'Phím 1–4 để chọn · Enter sang câu tiếp'}
      </p>
    </div>
  )
}
