import {
  BookmarkPlus,
  Check,
  ExternalLink,
  Mic,
  MicOff,
  Play,
  Sparkles,
  Square,
  StickyNote,
  Video,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useAppUI } from '../context/AppUIContext'
import { slug } from '../data/parse'
import { lookupFullWord, type LookupResult } from '../lib/dictionary'
import { playCorrect, playWrong } from '../lib/sfx'
import { listenOnce, scorePronunciation, speechRecognitionSupported, type PronunciationScore } from '../lib/speechCheck'
import { formatInterval, retrievability } from '../lib/srs'
import { CUSTOM_DECKS, useStore } from '../store'
import type { Card } from '../types'
import { btn, CefrBadge, cx, dictionaryUrl, Highlight, IpaText, isSentence, SpeakButton, StatusBadge } from './ui'

declare global {
  interface Window {
    YG?: {
      Widget: new (
        id: string,
        opts: {
          width?: number
          components?: number
          events?: Record<string, () => void>
        },
      ) => {
        fetch: (query: string, lang: string, accent?: string) => void
      }
    }
    onYouglishAPIReady?: () => void
  }
}

function YouGlishEmbed({ word, accent }: { word: string; accent: 'en-US' | 'en-GB' }) {
  const containerId = 'lexicraft-yg-widget'
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')

  useEffect(() => {
    let cancelled = false
    setStatus('loading')
    const ygAccent = accent === 'en-GB' ? 'uk' : 'us'

    const mount = () => {
      if (cancelled || !window.YG?.Widget) return
      try {
        const w = new window.YG.Widget(containerId, {
          width: 480,
          components: 8415,
        })
        w.fetch(word, 'english', ygAccent)
        setStatus('ready')
      } catch {
        setStatus('error')
      }
    }

    if (window.YG?.Widget) {
      mount()
      return () => {
        cancelled = true
      }
    }

    const existing = document.querySelector<HTMLScriptElement>('script[data-youglish]')
    window.onYouglishAPIReady = () => mount()
    if (!existing) {
      const s = document.createElement('script')
      s.src = 'https://youglish.com/public/ext/widget.js'
      s.async = true
      s.dataset.youglish = '1'
      s.onerror = () => {
        if (!cancelled) setStatus('error')
      }
      document.body.appendChild(s)
    }

    const timer = window.setTimeout(() => {
      if (!cancelled && !window.YG?.Widget) setStatus('error')
    }, 6000)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [word, accent])

  const fallbackUrl = `https://youglish.com/pronounce/${encodeURIComponent(word)}/english/${accent === 'en-GB' ? 'uk' : 'us'}`

  return (
    <div className="mt-3 overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3">
      <div className="mb-2 flex items-center justify-between text-xs text-[var(--ink-muted)]">
        <span>Video phát âm bản xứ (YouGlish)</span>
        <a
          href={fallbackUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-[var(--accent-teal-ink)] hover:underline"
        >
          Mở trên YouGlish <ExternalLink className="h-3 w-3" />
        </a>
      </div>
      <div id={containerId} className="min-h-[220px] w-full overflow-hidden rounded-xl bg-black/5" />
      {status === 'loading' && (
        <p className="mt-2 text-center text-xs text-[var(--ink-muted)]">Đang tải video YouGlish...</p>
      )}
      {status === 'error' && (
        <p className="mt-2 text-center text-xs text-[var(--ink-muted)]">
          Trình duyệt hoặc mạng đang chặn nhúng YouGlish. Bạn hãy bấm link "Mở trên YouGlish" ở góc trên để xem trực tiếp.
        </p>
      )}
    </div>
  )
}

export function WordDrawer() {
  const { drawerCard, closeWord, openLookup } = useAppUI()
  const { profile, progress, notes, setCardNote, customCards, addCustomCards, customDecks } = useStore()
  const [enriched, setEnriched] = useState<LookupResult | null>(null)
  const [enriching, setEnriching] = useState(false)
  const [showYouglish, setShowYouglish] = useState(false)
  const [listening, setListening] = useState(false)
  const [spokenText, setSpokenText] = useState('')
  const [micErr, setMicErr] = useState('')
  const [score, setScore] = useState<PronunciationScore | null>(null)
  const [savedNotice, setSavedNotice] = useState(false)
  const [targetDeckId, setTargetDeckId] = useState<string>('')
  const stopMicRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    if (!drawerCard) return
    setShowYouglish(false)
    setListening(false)
    setSpokenText('')
    setMicErr('')
    setScore(null)
    setSavedNotice(false)
    setEnriched(null)
    setEnriching(false)
    setTargetDeckId(customDecks[0]?.id ?? CUSTOM_DECKS[profile.track].id)

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeWord()
    }
    window.addEventListener('keydown', onKey)

    const w = drawerCard.word.trim()
    if (w && !isSentence(w) && w.split(/\s+/).length <= 2) {
      let alive = true
      setEnriching(true)
      void lookupFullWord(w, { skipTranslate: !!drawerCard.meaning && drawerCard.deckId !== 'lookup' })
        .then(res => {
          if (alive && res) setEnriched(res)
        })
        .finally(() => {
          if (alive) setEnriching(false)
        })
      return () => {
        alive = false
        window.removeEventListener('keydown', onKey)
        stopMicRef.current?.()
      }
    }

    return () => {
      window.removeEventListener('keydown', onKey)
      stopMicRef.current?.()
    }
  }, [drawerCard?.id, drawerCard?.word, closeWord, customDecks, profile.track])

  if (!drawerCard) return null

  const card: Card = {
    ...drawerCard,
    ipa: drawerCard.ipa || enriched?.ipa || '',
    ipaUs: drawerCard.ipaUs || enriched?.ipaUs || '',
    ipaUk: drawerCard.ipaUk || enriched?.ipaUk || '',
    audioUs: drawerCard.audioUs || enriched?.audioUs || '',
    audioUk: drawerCard.audioUk || enriched?.audioUk || '',
    pos: drawerCard.pos || enriched?.pos || '',
    enDef: drawerCard.enDef || enriched?.definition || '',
    example: drawerCard.example || enriched?.example || '',
    synonyms: drawerCard.synonyms.length ? drawerCard.synonyms : enriched?.synonyms ?? [],
    collocations: drawerCard.collocations?.length ? drawerCard.collocations : enriched?.collocations ?? [],
  }

  const cardState = progress[card.id]
  const retentionPct = cardState ? Math.round(retrievability(cardState, Date.now(), profile.retention ?? 0.9) * 100) : null
  const sentence = isSentence(card.word)
  const noteValue = notes[card.id] ?? ''
  const alreadySaved = customCards.some(
    c => c.word.toLowerCase() === card.word.toLowerCase() && c.deckId === targetDeckId,
  )

  function handleSaveToDeck() {
    const destId = targetDeckId || CUSTOM_DECKS[profile.track].id
    const newCard: Card = {
      ...card,
      id: `${destId}:${slug(card.word) || Date.now().toString(36)}`,
      deckId: destId,
    }
    addCustomCards([newCard])
    playCorrect()
    setSavedNotice(true)
  }

  async function handleMicCheck() {
    if (listening) {
      stopMicRef.current?.()
      setListening(false)
      return
    }
    setMicErr('')
    setSpokenText('')
    setScore(null)
    setListening(true)
    const { promise, stop } = listenOnce(profile.accent)
    stopMicRef.current = stop
    try {
      const transcript = await promise
      setSpokenText(transcript)
      const sc = scorePronunciation(card.word, transcript)
      setScore(sc)
      if (sc.passed) playCorrect()
      else playWrong()
    } catch (err) {
      setMicErr(err instanceof Error ? err.message : 'Không nhận diện được giọng nói.')
    } finally {
      setListening(false)
      stopMicRef.current = null
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[2px]"
      onClick={closeWord}
      role="dialog"
      aria-modal="true"
      aria-label={`Chi tiết từ ${card.word}`}
    >
      <div
        className="pop-in flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-[var(--border-hairline)] bg-[var(--bg-canvas)] shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 px-5 py-3.5 backdrop-blur">
          <div className="flex items-center gap-2">
            <CefrBadge level={card.level} />
            {card.pos && (
              <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-medium italic text-[var(--ink-secondary)]">
                {card.pos}
              </span>
            )}
            <StatusBadge state={cardState} />
          </div>
          <button
            type="button"
            onClick={closeWord}
            className="rounded-xl p-2 text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)] cursor-pointer"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-5 p-5 pb-12">
          {/* Word & Pronunciation */}
          <div className="tactile-card rounded-2xl p-5">
            <h2
              className={cx(
                'font-display font-bold tracking-tight text-[var(--ink-primary)]',
                sentence ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl',
              )}
            >
              {card.word}
            </h2>

            {/* Clear IPA breakdown (great for teaching & self-study) */}
            {(card.ipa || card.ipaUs || card.ipaUk) ? (
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-base">
                {card.ipaUs && (
                  <div className="flex items-center gap-1.5">
                    <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[var(--ink-muted)]">
                      US
                    </span>
                    <IpaText ipa={card.ipaUs} />
                  </div>
                )}
                {card.ipaUk && card.ipaUk !== card.ipaUs && (
                  <div className="flex items-center gap-1.5">
                    <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[var(--ink-muted)]">
                      UK
                    </span>
                    <IpaText ipa={card.ipaUk} />
                  </div>
                )}
                {!card.ipaUs && !card.ipaUk && card.ipa && <IpaText ipa={card.ipa} />}
              </div>
            ) : enriching ? (
              <p className="mt-2 font-mono-ipa text-xs text-[var(--ink-muted)]">Đang tải phiên âm IPA & phát âm...</p>
            ) : null}

            {/* Tactile audio buttons */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <SpeakButton
                text={card.word}
                accent="en-US"
                audioUs={card.audioUs}
                audioUk={card.audioUk}
                label="Nghe Mỹ (US)"
              />
              <SpeakButton
                text={card.word}
                accent="en-GB"
                audioUs={card.audioUs}
                audioUk={card.audioUk}
                label="Nghe Anh (UK)"
              />
              <SpeakButton
                text={card.word}
                rate={0.65}
                audioUs={card.audioUs}
                audioUk={card.audioUk}
                label="Chậm 0.65×"
              />
            </div>

            <div className="mt-4 border-t border-[var(--border-hairline)] pt-4">
              <p className="text-lg font-semibold text-[var(--accent-teal-ink)]">{card.meaning}</p>
              {card.enDef && <p className="mt-1 text-sm text-[var(--ink-secondary)]">{card.enDef}</p>}
            </div>

            {card.example && (
              <div className="mt-4 flex items-start gap-3 rounded-xl bg-[var(--bg-subtle)] p-3.5">
                <SpeakButton text={card.example} size="sm" />
                <p className="text-sm leading-relaxed text-[var(--ink-primary)] italic">
                  <Highlight text={card.example} word={card.word} />
                </p>
              </div>
            )}
          </div>

          {/* FSRS Memory Health */}
          {cardState && retentionPct !== null && (
            <div className="tactile-flat flex items-center justify-between gap-4 rounded-2xl px-4 py-3 text-sm">
              <div>
                <p className="font-semibold text-[var(--ink-primary)]">Độ bền trí nhớ (FSRS)</p>
                <p className="text-xs text-[var(--ink-muted)]">
                  Ôn {cardState.reps} lượt · Lịch tiếp theo: {formatInterval(cardState)}
                </p>
              </div>
              <div className="text-right">
                <span className="font-mono-ipa text-lg font-bold text-[var(--accent-teal-ink)]">{retentionPct}%</span>
                <p className="text-[11px] text-[var(--ink-muted)]">xác suất nhớ</p>
              </div>
            </div>
          )}

          {/* Synonyms & Collocations */}
          {(card.synonyms.length > 0 || (card.collocations && card.collocations.length > 0)) && (
            <div className="tactile-flat space-y-3 rounded-2xl p-4">
              {card.synonyms.length > 0 && (
                <div>
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    Từ đồng nghĩa / Paraphrase
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {card.synonyms.map(s => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => openLookup(s)}
                        className="rounded-full border border-[var(--border-hairline)] bg-[var(--accent-teal-soft)] px-2.5 py-1 text-xs font-medium text-[var(--accent-teal-ink)] transition hover:brightness-95 cursor-pointer"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {card.collocations && card.collocations.length > 0 && (
                <div>
                  <p className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    <Sparkles className="h-3.5 w-3.5 text-[var(--accent-amber)]" />
                    Collocations tự nhiên
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {card.collocations.map(col => (
                      <span
                        key={col}
                        className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)]"
                      >
                        {col}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Pronunciation Practice with Microphone */}
          <div className="tactile-flat rounded-2xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-[var(--ink-primary)]">Luyện nói & kiểm tra phát âm</p>
                <p className="text-xs text-[var(--ink-muted)]">
                  Đọc to từ hoặc câu trên bằng micro ({profile.accent === 'en-GB' ? 'Anh-Anh' : 'Anh-Mỹ'})
                </p>
              </div>
              {speechRecognitionSupported ? (
                <button
                  type="button"
                  onClick={handleMicCheck}
                  className={cx(listening ? btn.danger : btn.secondary, 'py-2 text-xs')}
                >
                  {listening ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-current" /> Đang nghe... (Bấm dừng)
                    </>
                  ) : (
                    <>
                      <Mic className="h-4 w-4" /> Bấm để đọc thử
                    </>
                  )}
                </button>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)]">
                  <MicOff className="h-3.5 w-3.5" /> Trình duyệt chưa hỗ trợ mic
                </span>
              )}
            </div>

            {spokenText && score && (
              <div className="pop-in mt-3 rounded-xl bg-[var(--bg-subtle)] p-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[var(--ink-muted)]">
                    Bạn đã đọc: <b className="text-[var(--ink-primary)]">"{spokenText}"</b>
                  </span>
                  <span
                    className={cx(
                      'font-mono-ipa text-xs font-bold',
                      score.passed ? 'text-[var(--accent-emerald-ink)]' : 'text-[var(--accent-rose-ink)]',
                    )}
                  >
                    {score.score}%
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {score.tokens.map((t, idx) => (
                    <span
                      key={idx}
                      className={cx(
                        'rounded-md px-2 py-0.5 text-xs font-medium',
                        t.ok
                          ? 'bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald-ink)]'
                          : 'bg-[var(--accent-rose-soft)] text-[var(--accent-rose-ink)]',
                      )}
                    >
                      {t.word}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {micErr && <p className="mt-2 text-xs text-[var(--accent-rose-ink)]">{micErr}</p>}
          </div>

          {/* YouGlish native video toggle (only for single words / short phrases) */}
          {!sentence && (
            <div className="tactile-flat rounded-2xl p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Video className="h-4 w-4 text-[var(--accent-amber)]" />
                  <span className="text-sm font-semibold">Nghe người bản xứ nói trong ngữ cảnh thật</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowYouglish(v => !v)}
                  className={cx(btn.secondary, 'py-1.5 text-xs')}
                >
                  <Play className="h-3.5 w-3.5" /> {showYouglish ? 'Ẩn video' : 'Mở YouGlish'}
                </button>
              </div>
              {showYouglish && <YouGlishEmbed word={card.word} accent={profile.accent} />}
            </div>
          )}

          {/* Personal Mnemonic Note */}
          <div className="tactile-flat rounded-2xl p-4">
            <label className="block">
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                <StickyNote className="h-3.5 w-3.5" /> Mẹo nhớ cá nhân (tự lưu)
              </span>
              <textarea
                rows={2}
                value={noteValue}
                onChange={e => setCardNote(card.id, e.target.value)}
                placeholder="Ghi chú gốc từ, câu liên tưởng hoặc lỗi hay nhầm..."
                className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-teal)]"
              />
            </label>
          </div>

          {/* Save to Custom Deck + Cambridge link */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              {customDecks.length > 0 && (
                <select
                  value={targetDeckId}
                  onChange={e => {
                    setTargetDeckId(e.target.value)
                    setSavedNotice(false)
                  }}
                  className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs font-medium text-[var(--ink-primary)]"
                >
                  {customDecks.map(d => (
                    <option key={d.id} value={d.id}>
                      {d.title}
                    </option>
                  ))}
                  <option value={CUSTOM_DECKS.ielts.id}>{CUSTOM_DECKS.ielts.title}</option>
                  <option value={CUSTOM_DECKS.basic.id}>{CUSTOM_DECKS.basic.title}</option>
                </select>
              )}
              <button
                type="button"
                onClick={handleSaveToDeck}
                disabled={alreadySaved && savedNotice}
                className={cx(alreadySaved ? btn.secondary : btn.primary, 'py-2 text-xs')}
              >
                {alreadySaved ? (
                  <>
                    <Check className="h-4 w-4 text-[var(--accent-emerald)]" /> Đã có trong bộ riêng
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="h-4 w-4" /> Lưu vào bộ ôn
                  </>
                )}
              </button>
            </div>

            {!sentence && (
              <a
                href={dictionaryUrl(card.word, profile.track)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--accent-teal-ink)] hover:underline"
              >
                Tra Cambridge <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
