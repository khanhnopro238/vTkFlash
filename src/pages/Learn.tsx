import {
  Award,
  CheckCircle2,
  Loader2,
  Mic,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import {
  btn,
  CefrBadge,
  cx,
  field,
  IpaText,
  ProgressBar,
  SpeakButton,
} from '../components/ui'
import { useAppUI } from '../context/AppUIContext'
import { playWord } from '../lib/audio'
import { makeCloze } from '../lib/cloze'
import { playComplete, playCorrect, playWrong } from '../lib/sfx'
import { listenOnce, scorePronunciation, speechRecognitionSupported } from '../lib/speechCheck'
import { dueCards, unseenCards } from '../lib/stats'
import { normalize, shuffle } from '../lib/utils'
import { useStore } from '../store'
import type { Card } from '../types'

interface LearnStep {
  card: Card
  stage: 'choice' | 'recall' | 'listen'
  options?: string[]
  cloze?: ReturnType<typeof makeCloze>
}

function buildSteps(cards: Card[], pool: Card[]): LearnStep[] {
  const steps: LearnStep[] = []
  for (const card of cards) {
    const distractors = shuffle(
      [...new Set(pool.filter(x => x.id !== card.id).map(x => x.meaning))].filter(m => m !== card.meaning),
    ).slice(0, 3)
    steps.push({
      card,
      stage: 'choice',
      options: shuffle([card.meaning, ...distractors]),
    })
  }
  for (const card of cards) {
    const cloze = card.example ? makeCloze(card.example, card.word) : null
    steps.push({ card, stage: 'recall', cloze })
  }
  for (const card of cards) {
    if (!/[?.!]$/.test(card.word.trim())) {
      steps.push({ card, stage: 'listen' })
    }
  }
  return steps
}

export function Learn({ deckId }: { deckId: string | null }) {
  const { decks, progress, profile, grade, ensureOxfordDeck } = useStore()
  const { openWord } = useAppUI()
  const deck = deckId ? decks.find(d => d.id === deckId) : decks.find(d => d.id === profile.lastDeck) ?? decks[0]

  const [loadingOxford, setLoadingOxford] = useState(
    !!(deck?.lazyOxfordLevel && deck.cards.length === 0),
  )
  const [steps, setSteps] = useState<LearnStep[]>([])
  const [batchCards, setBatchCards] = useState<Card[]>([])
  const [idx, setIdx] = useState(0)
  const [typed, setTyped] = useState('')
  const [checked, setChecked] = useState<{ ok: boolean; answer: string; given: string } | null>(null)
  const [missedIds, setMissedIds] = useState<Set<string>>(() => new Set())
  const [listeningMic, setListeningMic] = useState(false)
  const [micMsg, setMicMsg] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const stopMicRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    if (!deck?.lazyOxfordLevel || deck.cards.length > 0) {
      setLoadingOxford(false)
      return
    }
    let alive = true
    setLoadingOxford(true)
    ensureOxfordDeck(deck.lazyOxfordLevel).finally(() => {
      if (alive) setLoadingOxford(false)
    })
    return () => {
      alive = false
    }
  }, [deck?.id, deck?.lazyOxfordLevel, deck?.cards.length, ensureOxfordDeck])

  useEffect(() => {
    if (loadingOxford || !deck || deck.cards.length === 0 || batchCards.length > 0) return
    const due = dueCards(deck.cards, progress)
    const fresh = unseenCards(deck.cards, progress)
    const selected = [...due, ...fresh, ...shuffle(deck.cards)]
      .filter((c, i, arr) => arr.findIndex(x => x.id === c.id) === i)
      .slice(0, 8)
    const trackPool = decks.filter(d => d.track === deck.track && d.cards.length > 0).flatMap(d => d.cards)
    setBatchCards(selected)
    setSteps(buildSteps(selected, trackPool))
  }, [loadingOxford, deck, progress, decks, batchCards.length])

  const step = steps[idx]

  useEffect(() => {
    if (!step) return
    if (step.stage === 'listen') {
      void playWord(step.card.word, {
        accent: profile.accent,
        rate: profile.rate,
        audioUs: step.card.audioUs,
        audioUk: step.card.audioUk,
      })
    }
    if (step.stage === 'recall' || step.stage === 'listen') {
      setTimeout(() => inputRef.current?.focus(), 40)
    }
    return () => stopMicRef.current?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, step?.card.id, step?.stage])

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

  if (loadingOxford) {
    return (
      <div className="py-16 text-center">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-[var(--accent-teal-ink)]" />
        <p className="mt-3 text-sm text-[var(--ink-muted)]">Đang nạp bộ từ...</p>
      </div>
    )
  }

  function finishStep(ok: boolean, answer: string, given: string) {
    if (!step || checked) return
    setChecked({ ok, answer, given })
    if (ok) {
      playCorrect()
    } else {
      playWrong()
      setMissedIds(prev => new Set(prev).add(step.card.id))
      // Re-queue missed card step to reinforce before ending
      setSteps(prev => [...prev, { ...step }])
    }
    void playWord(step.card.word, {
      accent: profile.accent,
      rate: profile.rate,
      audioUs: step.card.audioUs,
      audioUk: step.card.audioUk,
    })
  }

  function nextStep() {
    if (idx + 1 >= steps.length) {
      // Commit FSRS grades for every card in batch
      for (const c of batchCards) {
        grade(c.id, missedIds.has(c.id) ? 0 : 2)
      }
      playComplete()
    }
    setChecked(null)
    setTyped('')
    setMicMsg('')
    setIdx(i => i + 1)
  }

  async function handleMicSpeak() {
    if (!step) return
    if (listeningMic) {
      stopMicRef.current?.()
      setListeningMic(false)
      return
    }
    setMicMsg('')
    setListeningMic(true)
    const { promise, stop } = listenOnce(profile.accent)
    stopMicRef.current = stop
    try {
      const spoken = await promise
      const sc = scorePronunciation(step.card.word, spoken)
      if (sc.passed) {
        finishStep(true, step.card.word, spoken)
      } else {
        setMicMsg(`Nghe được "${spoken}" (${sc.score}%). Thử lại hoặc gõ đáp án bên dưới.`)
      }
    } catch (err) {
      setMicMsg(err instanceof Error ? err.message : 'Lỗi mic.')
    } finally {
      setListeningMic(false)
      stopMicRef.current = null
    }
  }

  if (steps.length > 0 && !step) {
    const cleanCount = batchCards.filter(c => !missedIds.has(c.id)).length
    return (
      <div className="pop-in mx-auto max-w-lg space-y-5 py-8">
        <div className="tactile-card rounded-3xl p-7 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald-ink)]">
            <Award className="h-8 w-8" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold">Hoàn thành phiên Luyện tổng hợp!</h1>
          <p className="mt-2 text-sm text-[var(--ink-muted)]">
            Đã cập nhật lịch FSRS cho <b className="font-mono-ipa text-[var(--ink-primary)]">{batchCards.length}</b> từ (
            {cleanCount} từ thuộc ngay lần đầu).
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <a href={`#/learn?deck=${deck.id}&t=${Date.now()}`} className={btn.primary}>
              <Sparkles className="h-4 w-4" /> Luyện thêm 8 từ mới
            </a>
            <a href={`#/deck/${deck.id}`} className={btn.secondary}>
              Quay lại bộ từ
            </a>
          </div>
        </div>

        <div className="tactile-flat overflow-hidden rounded-2xl divide-y divide-[var(--border-hairline)]">
          {batchCards.map(c => (
            <div
              key={c.id}
              onClick={() => openWord(c)}
              className="flex items-center gap-3 p-3.5 hover:bg-[var(--bg-subtle)]/70 cursor-pointer"
            >
              <SpeakButton text={c.word} size="sm" audioUs={c.audioUs} audioUk={c.audioUk} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{c.word}</span>
                  <IpaText ipa={c.ipa} className="text-xs" />
                </div>
                <p className="truncate text-xs text-[var(--ink-muted)]">{c.meaning}</p>
              </div>
              <span
                className={cx(
                  'rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                  missedIds.has(c.id)
                    ? 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber-ink)]'
                    : 'bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald-ink)]',
                )}
              >
                {missedIds.has(c.id) ? 'Cần ôn sớm' : 'Đạt'}
              </span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (!step) return null

  const stageLabel =
    step.stage === 'choice'
      ? 'Bước 1/3 · Nhận diện nghĩa'
      : step.stage === 'recall'
        ? step.cloze
          ? 'Bước 2/3 · Điền từ vào ngữ cảnh'
          : 'Bước 2/3 · Nhớ chủ động (Việt → Anh)'
        : 'Bước 3/3 · Nghe & Viết / Nói lại'

  const expectedRecall = step.cloze ? step.cloze.answer : step.card.word

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <div className="flex items-center gap-3">
        <a href={`#/deck/${deck.id}`} className={cx(btn.ghost, 'px-2.5')} title="Thoát">
          <X className="h-5 w-5" />
        </a>
        <ProgressBar value={idx} max={steps.length} tone="amber" className="flex-1" />
        <span className="font-mono-ipa text-xs font-semibold text-[var(--ink-muted)]">
          {idx + 1}/{steps.length}
        </span>
      </div>

      <div key={`${idx}-${step.card.id}`} className="pop-in tactile-card rounded-3xl p-6">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-amber-ink)]">
            {stageLabel}
          </span>
          <CefrBadge level={step.card.level} />
        </div>

        {step.stage === 'choice' && step.options && (
          <div className="mt-5">
            <div className="flex flex-wrap items-center justify-center gap-3 text-center">
              <h2 className="font-display text-3xl font-bold">{step.card.word}</h2>
              <SpeakButton text={step.card.word} audioUs={step.card.audioUs} audioUk={step.card.audioUk} />
            </div>
            <div className="mt-1 text-center">
              <IpaText ipa={step.card.ipa} className="text-sm" />
            </div>
            <div className="mt-6 grid gap-2.5">
              {step.options.map(opt => {
                const isAnswer = opt === step.card.meaning
                const isGiven = checked?.given === opt
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={!!checked}
                    onClick={() => finishStep(isAnswer, step.card.meaning, opt)}
                    className={cx(
                      'tactile-btn justify-start border px-4 py-3 text-left text-sm font-medium',
                      !checked &&
                        'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] hover:border-[var(--accent-teal)]',
                      checked && isAnswer && 'border-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald-ink)]',
                      checked && isGiven && !isAnswer && 'shake-wrong border-[var(--accent-rose)] bg-[var(--accent-rose-soft)] text-[var(--accent-rose-ink)]',
                      checked && !isAnswer && !isGiven && 'opacity-45 border-[var(--border-hairline)]',
                    )}
                  >
                    {opt}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {step.stage === 'recall' && (
          <div className="mt-5 space-y-4">
            {step.cloze ? (
              <div className="rounded-2xl bg-[var(--bg-subtle)] p-4 text-center">
                <p className="text-base leading-relaxed text-[var(--ink-primary)]">
                  {step.cloze.before}
                  <span className="mx-1 inline-block min-w-[80px] border-b-2 border-[var(--accent-teal)] px-2 font-mono-ipa font-bold text-[var(--accent-teal-ink)]">
                    {checked ? step.cloze.answer : '_____'}
                  </span>
                  {step.cloze.after}
                </p>
                <p className="mt-2 text-xs text-[var(--ink-muted)]">
                  Nghĩa: <b className="text-[var(--ink-primary)]">{step.card.meaning}</b> · Gợi ý:{' '}
                  <span className="font-mono-ipa">{step.cloze.hint}</span>
                </p>
              </div>
            ) : (
              <div className="text-center">
                <p className="text-2xl font-bold text-[var(--ink-primary)]">{step.card.meaning}</p>
                {step.card.pos && <p className="mt-1 text-xs italic text-[var(--ink-muted)]">({step.card.pos})</p>}
              </div>
            )}

            <form
              onSubmit={e => {
                e.preventDefault()
                if (!checked && typed.trim()) {
                  finishStep(normalize(typed) === normalize(expectedRecall), expectedRecall, typed)
                }
              }}
              className="space-y-3"
            >
              <input
                ref={inputRef}
                value={typed}
                onChange={e => setTyped(e.target.value)}
                disabled={!!checked}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                placeholder="Gõ từ tiếng Anh chính xác..."
                className={cx(field, 'py-3 text-center text-base font-semibold')}
              />
              {!checked && (
                <div className="flex justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => finishStep(false, expectedRecall, '')}
                    className={btn.ghost}
                  >
                    Hiện đáp án
                  </button>
                  <button type="submit" disabled={!typed.trim()} className={btn.primary}>
                    Kiểm tra
                  </button>
                </div>
              )}
            </form>
          </div>
        )}

        {step.stage === 'listen' && (
          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <SpeakButton text={step.card.word} size="lg" audioUs={step.card.audioUs} audioUk={step.card.audioUk} />
              <button
                type="button"
                onClick={() =>
                  void playWord(step.card.word, {
                    accent: profile.accent,
                    rate: 0.65,
                    audioUs: step.card.audioUs,
                    audioUk: step.card.audioUk,
                  })
                }
                className={cx(btn.secondary, 'py-2.5 text-xs')}
              >
                <Volume2 className="h-4 w-4" /> Nghe chậm 0.65×
              </button>
              {speechRecognitionSupported && !checked && (
                <button
                  type="button"
                  onClick={handleMicSpeak}
                  className={cx(listeningMic ? btn.danger : btn.secondary, 'py-2.5 text-xs')}
                >
                  {listeningMic ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-current" /> Đang nghe...
                    </>
                  ) : (
                    <>
                      <Mic className="h-4 w-4" /> Đọc đáp án
                    </>
                  )}
                </button>
              )}
            </div>
            <p className="text-center text-xs text-[var(--ink-muted)]">Nghĩa: {step.card.meaning}</p>
            {micMsg && <p className="text-center text-xs text-[var(--accent-amber-ink)]">{micMsg}</p>}

            <form
              onSubmit={e => {
                e.preventDefault()
                if (!checked && typed.trim()) {
                  finishStep(normalize(typed) === normalize(step.card.word), step.card.word, typed)
                }
              }}
              className="space-y-3"
            >
              <input
                ref={inputRef}
                value={typed}
                onChange={e => setTyped(e.target.value)}
                disabled={!!checked}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                placeholder="Gõ từ bạn nghe được..."
                className={cx(field, 'py-3 text-center text-base font-semibold')}
              />
              {!checked && (
                <div className="flex justify-center gap-2">
                  <button type="button" onClick={() => finishStep(false, step.card.word, '')} className={btn.ghost}>
                    Bỏ qua
                  </button>
                  <button type="submit" disabled={!typed.trim()} className={btn.primary}>
                    Kiểm tra
                  </button>
                </div>
              )}
            </form>
          </div>
        )}

        {checked && (
          <div
            className={cx(
              'pop-in mt-5 rounded-2xl p-4 text-sm',
              checked.ok
                ? 'bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald-ink)]'
                : 'bg-[var(--accent-rose-soft)] text-[var(--accent-rose-ink)]',
            )}
          >
            <p className="flex items-center gap-1.5 font-bold">
              <CheckCircle2 className="h-4 w-4" />
              {checked.ok ? 'Chính xác!' : `Đáp án đúng: ${checked.answer}`}
            </p>
            <p className="mt-1">
              <b>{step.card.word}</b> {step.card.ipa && <span className="font-mono-ipa">/{step.card.ipa}/</span>} —{' '}
              {step.card.meaning}
            </p>
            {step.card.example && <p className="mt-1 text-xs italic opacity-85">{step.card.example}</p>}
          </div>
        )}
      </div>

      {checked && (
        <button type="button" onClick={nextStep} className={cx(btn.primary, 'w-full py-3.5 text-base')}>
          {idx + 1 < steps.length ? 'Tiếp tục →' : 'Hoàn thành & lưu lịch FSRS'}
        </button>
      )}
    </div>
  )
}
