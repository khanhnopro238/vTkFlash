import {
  BookmarkPlus,
  BookText,
  Check,
  Edit3,
  Eye,
  GraduationCap,
  Loader2,
  Mic,
  Square,
  Volume2,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { btn, CefrBadge, cx, IpaText, PageTitle, panel, SpeakButton } from '../components/ui'
import { useAppUI } from '../context/AppUIContext'
import { IPA_GROUP_LABEL, IPA_PHONEMES, type IpaGroup, type IpaPhoneme } from '../data/ipa'
import { slug } from '../data/parse'
import { STARTER_PASSAGES } from '../data/passages'
import { playWord } from '../lib/audio'
import { lookupFullWord } from '../lib/dictionary'
import { playCorrect, playTap, playWrong } from '../lib/sfx'
import { listenOnce, scorePronunciation, speechRecognitionSupported, type PronunciationScore } from '../lib/speechCheck'
import { CUSTOM_DECKS, useStore } from '../store'
import type { Card } from '../types'

type ReaderTab = 'reader' | 'ipa'

interface LookupSelection {
  word: string
  sentence: string
  loading: boolean
  card: Card
}

function extractSentence(text: string, charOffset: number): string {
  const before = text.slice(0, charOffset)
  const after = text.slice(charOffset)
  const startMatch = Math.max(before.lastIndexOf('.'), before.lastIndexOf('!'), before.lastIndexOf('?'), before.lastIndexOf('\n'))
  const start = startMatch === -1 ? 0 : startMatch + 1
  const endCandidates = [after.indexOf('.'), after.indexOf('!'), after.indexOf('?'), after.indexOf('\n')].filter(i => i !== -1)
  const endRel = endCandidates.length ? Math.min(...endCandidates) + 1 : after.length
  return text.slice(start, charOffset + endRel).trim()
}

export function Reader({ initialTab = 'reader' }: { initialTab?: ReaderTab }) {
  const { profile, cardsById, customDecks, customCards, addCustomCards } = useStore()
  const { openWord } = useAppUI()
  const [tab, setTab] = useState<ReaderTab>(initialTab)

  // Reader state
  const [passageId, setPassageId] = useState(STARTER_PASSAGES[0].id)
  const [text, setText] = useState(STARTER_PASSAGES[0].text)
  const [editing, setEditing] = useState(false)
  const [selected, setSelected] = useState<LookupSelection | null>(null)
  const [targetDeckId, setTargetDeckId] = useState(() => customDecks[0]?.id ?? CUSTOM_DECKS[profile.track].id)
  const [savedWord, setSavedWord] = useState('')

  // IPA state
  const [activePhoneme, setActivePhoneme] = useState<IpaPhoneme>(IPA_PHONEMES[2]) // /æ/
  const [micSample, setMicSample] = useState<string>(IPA_PHONEMES[2].examples[0].word)
  const [listening, setListening] = useState(false)
  const [spoken, setSpoken] = useState('')
  const [micScore, setMicScore] = useState<PronunciationScore | null>(null)
  const [micErr, setMicErr] = useState('')
  const stopMicRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    setTab(initialTab)
  }, [initialTab])

  useEffect(() => {
    return () => stopMicRef.current?.()
  }, [])

  const tokens = useMemo(() => {
    const out: { text: string; isWord: boolean; offset: number }[] = []
    const re = /([A-Za-z]+(?:'[A-Za-z]+)?)|([^A-Za-z]+)/g
    let m: RegExpExecArray | null
    while ((m = re.exec(text)) !== null) {
      out.push({ text: m[0], isWord: !!m[1], offset: m.index })
    }
    return out
  }, [text])

  async function handleWordClick(rawWord: string, offset: number) {
    playTap()
    setSavedWord('')
    const sentence = extractSentence(text, offset)
    const clean = rawWord.trim()
    const lower = clean.toLowerCase()

    let localCard: Card | undefined
    for (const c of cardsById.values()) {
      if (c.word.toLowerCase() === lower) {
        localCard = c
        break
      }
    }

    if (localCard) {
      setSelected({
        word: clean,
        sentence,
        loading: false,
        card: { ...localCard, example: localCard.example || sentence },
      })
      void playWord(clean, { accent: profile.accent, rate: profile.rate, audioUs: localCard.audioUs, audioUk: localCard.audioUk })
      return
    }

    const tempCard: Card = {
      id: `reader:${lower}`,
      deckId: 'reader',
      word: clean,
      ipa: '',
      pos: '',
      meaning: '',
      example: sentence,
      synonyms: [],
    }
    setSelected({ word: clean, sentence, loading: true, card: tempCard })

    const res = await lookupFullWord(clean)
    setSelected(cur => {
      if (!cur || cur.word.toLowerCase() !== lower) return cur
      if (!res) {
        return {
          ...cur,
          loading: false,
          card: { ...cur.card, meaning: '(Chưa tìm thấy nghĩa tự động — có thể nhập khi lưu)' },
        }
      }
      return {
        ...cur,
        loading: false,
        card: {
          ...cur.card,
          ipa: res.ipa,
          ipaUs: res.ipaUs,
          ipaUk: res.ipaUk,
          audioUs: res.audioUs,
          audioUk: res.audioUk,
          pos: res.pos,
          enDef: res.definition,
          meaning: res.viMeaning || res.definition || '(Chưa có nghĩa tiếng Việt)',
          synonyms: res.synonyms,
          collocations: res.collocations,
        },
      }
    })
    void playWord(clean, { accent: profile.accent, rate: profile.rate, audioUs: res?.audioUs, audioUk: res?.audioUk })
  }

  function handleSaveSelected() {
    if (!selected) return
    const destId = targetDeckId || CUSTOM_DECKS[profile.track].id
    const newCard: Card = {
      ...selected.card,
      id: `${destId}:${slug(selected.card.word) || Date.now().toString(36)}`,
      deckId: destId,
      example: selected.sentence || selected.card.example,
    }
    addCustomCards([newCard])
    playCorrect()
    setSavedWord(selected.card.word)
  }

  async function handleIpaMic(targetWord: string) {
    if (listening) {
      stopMicRef.current?.()
      setListening(false)
      return
    }
    setMicSample(targetWord)
    setMicErr('')
    setSpoken('')
    setMicScore(null)
    setListening(true)
    const { promise, stop } = listenOnce(profile.accent)
    stopMicRef.current = stop
    try {
      const res = await promise
      setSpoken(res)
      const sc = scorePronunciation(targetWord, res)
      setMicScore(sc)
      if (sc.passed) playCorrect()
      else playWrong()
    } catch (err) {
      setMicErr(err instanceof Error ? err.message : 'Lỗi mic.')
    } finally {
      setListening(false)
      stopMicRef.current = null
    }
  }

  const ipaGroups: IpaGroup[] = ['short-vowels', 'long-vowels', 'diphthongs', 'consonants']
  const alreadySaved =
    selected &&
    customCards.some(c => c.word.toLowerCase() === selected.card.word.toLowerCase() && c.deckId === targetDeckId)

  return (
    <div className="space-y-5">
      <PageTitle sub="Đọc đoạn văn để chạm tra & lưu từ theo ngữ cảnh, hoặc mở bảng 44 âm IPA để luyện phát âm chuẩn.">
        Đọc hiểu & Phát âm IPA
      </PageTitle>

      {/* Sub-tab switch */}
      <div className="inline-flex rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1.5">
        <button
          type="button"
          onClick={() => setTab('reader')}
          className={cx(
            'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm cursor-pointer',
            tab === 'reader'
              ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-sm'
              : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]',
          )}
        >
          <BookText className="h-4 w-4" /> Đọc & Lưu từ (Mini Reader)
        </button>
        <button
          type="button"
          onClick={() => setTab('ipa')}
          className={cx(
            'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm cursor-pointer',
            tab === 'ipa'
              ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-sm'
              : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]',
          )}
        >
          <GraduationCap className="h-4 w-4" /> Bảng IPA 44 âm
        </button>
      </div>

      {tab === 'reader' ? (
        <div className="space-y-4">
          {/* Starter passages & edit toggle */}
          <div className="flex flex-wrap items-center gap-2">
            {STARTER_PASSAGES.map(p => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPassageId(p.id)
                  setText(p.text)
                  setEditing(false)
                  setSelected(null)
                }}
                className={cx(
                  'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer',
                  passageId === p.id && !editing
                    ? 'border-[var(--accent-teal)] bg-[var(--accent-teal-soft)] text-[var(--accent-teal-ink)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--accent-teal)]/50',
                )}
              >
                <CefrBadge level={p.level} />
                <span className="truncate max-w-[190px]">{p.title.split('·')[1]?.trim() || p.title}</span>
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                setEditing(e => !e)
                setPassageId('custom')
              }}
              className={cx(btn.secondary, 'ml-auto py-1.5 text-xs')}
            >
              {editing ? (
                <>
                  <Eye className="h-3.5 w-3.5" /> Chuyển sang chế độ đọc
                </>
              ) : (
                <>
                  <Edit3 className="h-3.5 w-3.5" /> Dán bài đọc của bạn
                </>
              )}
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-12">
            {/* Passage Area */}
            <div className={cx(panel, 'md:col-span-7')}>
              {editing ? (
                <div className="space-y-3">
                  <p className="text-xs text-[var(--ink-muted)]">
                    Dán đoạn IELTS Reading, tin tức hoặc hội thoại bất kỳ vào đây rồi bấm "Chuyển sang chế độ đọc".
                  </p>
                  <textarea
                    rows={10}
                    value={text}
                    onChange={e => setText(e.target.value)}
                    placeholder="Paste any English article, Cambridge passage, or dialogue here..."
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 text-sm leading-relaxed text-[var(--ink-primary)] outline-none focus:border-[var(--accent-teal)]"
                  />
                  <button type="button" onClick={() => setEditing(false)} className={btn.primary}>
                    <Eye className="h-4 w-4" /> Bắt đầu đọc & chạm tra từ
                  </button>
                </div>
              ) : (
                <div>
                  <div className="mb-3 flex items-center justify-between border-b border-[var(--border-hairline)] pb-2.5 text-xs text-[var(--ink-muted)]">
                    <span>Chạm vào bất kỳ từ tiếng Anh nào để nghe & lưu kèm câu gốc</span>
                    <SpeakButton text={text} size="sm" label="Nghe cả đoạn" />
                  </div>
                  <div className="font-display text-lg leading-[1.85] text-[var(--ink-primary)] whitespace-pre-wrap">
                    {tokens.map((tok, i) =>
                      tok.isWord ? (
                        <button
                          key={i}
                          type="button"
                          onClick={() => void handleWordClick(tok.text, tok.offset)}
                          className={cx(
                            'inline rounded px-0.5 transition hover:bg-[var(--accent-teal-soft)] hover:text-[var(--accent-teal-ink)] cursor-pointer',
                            selected?.word.toLowerCase() === tok.text.toLowerCase() &&
                              'bg-[var(--accent-amber-soft)] text-[var(--accent-amber-ink)] underline decoration-2',
                          )}
                        >
                          {tok.text}
                        </button>
                      ) : (
                        <span key={i}>{tok.text}</span>
                      ),
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Instant Lookup Card */}
            <div className="md:col-span-5 md:sticky md:top-20 md:self-start">
              {selected ? (
                <div className="pop-in tactile-card space-y-3.5 rounded-2xl p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-baseline gap-2">
                        <h3 className="font-display text-2xl font-bold text-[var(--ink-primary)]">{selected.card.word}</h3>
                        {selected.card.pos && (
                          <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-xs italic text-[var(--ink-muted)]">
                            {selected.card.pos}
                          </span>
                        )}
                      </div>
                      <IpaText ipa={selected.card.ipa || selected.card.ipaUs || selected.card.ipaUk} className="text-sm" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <SpeakButton
                        text={selected.card.word}
                        size="sm"
                        audioUs={selected.card.audioUs}
                        audioUk={selected.card.audioUk}
                      />
                      <SpeakButton
                        text={selected.card.word}
                        size="sm"
                        rate={0.65}
                        audioUs={selected.card.audioUs}
                        audioUk={selected.card.audioUk}
                        label="0.65×"
                      />
                    </div>
                  </div>

                  {selected.loading ? (
                    <div className="flex items-center gap-2 py-3 text-xs text-[var(--ink-muted)]">
                      <Loader2 className="h-4 w-4 animate-spin" /> Đang tra từ điển...
                    </div>
                  ) : (
                    <>
                      <p className="text-base font-bold text-[var(--accent-teal-ink)]">{selected.card.meaning}</p>
                      {selected.card.enDef && (
                        <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">{selected.card.enDef}</p>
                      )}
                    </>
                  )}

                  {selected.sentence && (
                    <div className="rounded-xl bg-[var(--bg-subtle)] p-3 text-xs italic text-[var(--ink-secondary)]">
                      "{selected.sentence}"
                    </div>
                  )}

                  <div className="space-y-2 border-t border-[var(--border-hairline)] pt-3">
                    <select
                      value={targetDeckId}
                      onChange={e => {
                        setTargetDeckId(e.target.value)
                        setSavedWord('')
                      }}
                      className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--ink-primary)]"
                    >
                      {customDecks.map(d => (
                        <option key={d.id} value={d.id}>
                          Lưu vào: {d.title}
                        </option>
                      ))}
                      <option value={CUSTOM_DECKS.ielts.id}>Lưu vào: {CUSTOM_DECKS.ielts.title}</option>
                      <option value={CUSTOM_DECKS.basic.id}>Lưu vào: {CUSTOM_DECKS.basic.title}</option>
                    </select>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleSaveSelected}
                        disabled={selected.loading || (!!alreadySaved && savedWord === selected.card.word)}
                        className={cx(alreadySaved ? btn.secondary : btn.primary, 'flex-1 py-2 text-xs')}
                      >
                        {alreadySaved ? (
                          <>
                            <Check className="h-4 w-4 text-[var(--accent-emerald)]" /> Đã lưu thẻ
                          </>
                        ) : (
                          <>
                            <BookmarkPlus className="h-4 w-4" /> Lưu thẻ + câu gốc
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => openWord(selected.card)}
                        className={cx(btn.secondary, 'py-2 text-xs')}
                      >
                        Chi tiết
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="tactile-flat rounded-2xl p-6 text-center text-sm text-[var(--ink-muted)]">
                  Bấm vào bất kỳ từ nào trong bài đọc để xem phiên âm, nghe phát âm bản xứ và lưu thẳng thành thẻ FSRS.
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* INTERACTIVE 44-PHONEME IPA CHART */
        <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
          <div className="space-y-5">
            {ipaGroups.map(group => {
              const items = IPA_PHONEMES.filter(p => p.group === group)
              return (
                <section key={group} className={panel}>
                  <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    {IPA_GROUP_LABEL[group]}
                  </h2>
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                    {items.map(ph => {
                      const active = activePhoneme.symbol === ph.symbol
                      return (
                        <button
                          key={ph.symbol}
                          type="button"
                          onClick={() => {
                            playTap()
                            setActivePhoneme(ph)
                            setMicSample(ph.examples[0].word)
                            setSpoken('')
                            setMicScore(null)
                            setMicErr('')
                            void playWord(ph.examples[0].word, { accent: profile.accent, rate: profile.rate })
                          }}
                          className={cx(
                            'tactile-btn flex-col border py-2.5 px-1.5 text-center',
                            active
                              ? 'border-[var(--accent-teal)] bg-[var(--accent-teal-soft)] text-[var(--accent-teal-ink)] shadow-[0_3px_0_0_var(--accent-teal-lip)]'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] shadow-[0_2px_0_0_var(--border-lip)] hover:border-[var(--accent-teal)]/50',
                          )}
                        >
                          <span className="font-mono-ipa text-lg font-bold">/{ph.symbol}/</span>
                          <span className="truncate max-w-full text-[10px] font-medium text-[var(--ink-muted)]">
                            {ph.examples[0].word}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </section>
              )
            })}
          </div>

          {/* Active Phoneme Detail Card (sticky for live teaching & practice) */}
          <div className="lg:sticky lg:top-20 lg:self-start">
            <div className="tactile-card space-y-4 rounded-3xl p-6">
              <div className="flex items-center justify-between">
                <span className="font-mono-ipa text-4xl font-bold text-[var(--accent-teal-ink)]">
                  /{activePhoneme.symbol}/
                </span>
                <span className="rounded-full bg-[var(--bg-subtle)] px-3 py-1 text-xs font-semibold text-[var(--ink-secondary)]">
                  {activePhoneme.name}
                </span>
              </div>

              <p className="text-sm leading-relaxed text-[var(--ink-primary)]">{activePhoneme.tipVi}</p>
              {activePhoneme.usNote && (
                <div className="rounded-xl bg-[var(--accent-amber-soft)]/60 p-3 text-xs text-[var(--accent-amber-ink)]">
                  <b>Lưu ý giọng Mỹ:</b> {activePhoneme.usNote}
                </div>
              )}

              <div className="space-y-2 border-t border-[var(--border-hairline)] pt-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  Từ mẫu (bấm để nghe & luyện đọc)
                </p>
                {activePhoneme.examples.map(ex => (
                  <div
                    key={ex.word}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2"
                  >
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="font-display text-base font-bold">{ex.word}</span>
                        <IpaText ipa={ex.ipa} className="text-xs" />
                      </div>
                      <p className="text-xs text-[var(--ink-muted)]">{ex.meaning}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <SpeakButton text={ex.word} size="sm" />
                      <button
                        type="button"
                        onClick={() => void playWord(ex.word, { accent: profile.accent, rate: 0.65 })}
                        className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1 text-[11px] font-semibold text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                      >
                        <Volume2 className="inline h-3 w-3" /> 0.65×
                      </button>
                      {speechRecognitionSupported && (
                        <button
                          type="button"
                          onClick={() => void handleIpaMic(ex.word)}
                          className={cx(
                            'rounded-full border px-2.5 py-1 text-[11px] font-semibold cursor-pointer',
                            listening && micSample === ex.word
                              ? 'border-[var(--accent-rose)] bg-[var(--accent-rose-soft)] text-[var(--accent-rose-ink)]'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--accent-teal)]',
                          )}
                        >
                          {listening && micSample === ex.word ? (
                            <Square className="inline h-3 w-3 fill-current" />
                          ) : (
                            <Mic className="inline h-3 w-3" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {spoken && micScore && (
                <div
                  className={cx(
                    'pop-in rounded-xl p-3 text-xs',
                    micScore.passed
                      ? 'bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald-ink)]'
                      : 'bg-[var(--accent-rose-soft)] text-[var(--accent-rose-ink)]',
                  )}
                >
                  Đọc "{micSample}" → nghe được: <b>"{spoken}"</b> ({micScore.score}%)
                </div>
              )}
              {micErr && <p className="text-xs text-[var(--accent-rose-ink)]">{micErr}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
