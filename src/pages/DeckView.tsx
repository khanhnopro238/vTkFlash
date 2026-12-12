import {
  BookOpen,
  Headphones,
  Layers,
  Loader2,
  PenLine,
  Play,
  Puzzle,
  Search,
  Sparkles,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { DeckIcon } from '../components/Icons'
import {
  btn,
  CefrBadge,
  cx,
  field,
  IpaText,
  PageTitle,
  panel,
  ProgressBar,
  SpeakButton,
  StatusBadge,
} from '../components/ui'
import { useAppUI } from '../context/AppUIContext'
import { makeCloze } from '../lib/cloze'
import { statusOf, type Status } from '../lib/srs'
import { dueCards, newLeftToday, unseenCards } from '../lib/stats'
import { useStore } from '../store'
import { QUIZ_MODES, type QuizMode } from './Quiz'

export function DeckView({ id }: { id: string }) {
  const { decks, progress, profile, log, ensureOxfordDeck } = useStore()
  const { openWord } = useAppUI()
  const [q, setQ] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | Status>('all')
  const [loadingOxford, setLoadingOxford] = useState(false)
  const [loadErr, setLoadErr] = useState('')

  const deck = decks.find(d => d.id === id)

  useEffect(() => {
    if (!deck?.lazyOxfordLevel || deck.cards.length > 0) return
    let alive = true
    setLoadingOxford(true)
    setLoadErr('')
    ensureOxfordDeck(deck.lazyOxfordLevel)
      .catch(err => {
        if (alive) setLoadErr(err instanceof Error ? err.message : 'Không tải được dữ liệu Oxford.')
      })
      .finally(() => {
        if (alive) setLoadingOxford(false)
      })
    return () => {
      alive = false
    }
  }, [deck?.id, deck?.lazyOxfordLevel, deck?.cards.length, ensureOxfordDeck])

  if (!deck) {
    return (
      <div className="py-16 text-center">
        <p className="text-[var(--ink-muted)]">Không tìm thấy bộ từ này.</p>
        <a href="#/decks" className={cx(btn.secondary, 'mt-4')}>
          Về kho từ
        </a>
      </div>
    )
  }

  const due = dueCards(deck.cards, progress).length
  const unseen = unseenCards(deck.cards, progress).length
  const newToday = Math.min(unseen, newLeftToday(profile, log))
  const seen = deck.cards.length - unseen
  const hasSynonyms = deck.cards.filter(c => c.synonyms.length).length >= 4
  const hasCloze = deck.cards.filter(c => c.example && makeCloze(c.example, c.word)).length >= 2

  const quizModes = (Object.keys(QUIZ_MODES) as QuizMode[]).filter(
    m => (m !== 'synonym' || hasSynonyms) && (m !== 'cloze' || hasCloze),
  )

  const term = q.trim().toLowerCase()
  const shown = deck.cards.filter(c => {
    if (statusFilter !== 'all' && statusOf(progress[c.id]) !== statusFilter) return false
    if (term && !c.word.toLowerCase().includes(term) && !c.meaning.toLowerCase().includes(term)) return false
    return true
  })

  return (
    <div className="space-y-6">
      <PageTitle
        back="#/decks"
        sub={
          <span className="flex flex-wrap items-center gap-2">
            <CefrBadge level={deck.level} />
            <span>{deck.description}</span>
          </span>
        }
      >
        <span className="inline-flex items-center gap-2.5">
          <DeckIcon name={deck.icon} className="h-7 w-7 text-[var(--accent-teal-ink)]" />
          <span>{deck.title}</span>
        </span>
      </PageTitle>

      {loadingOxford ? (
        <div className={cx(panel, 'flex flex-col items-center justify-center gap-3 py-12 text-center')}>
          <Loader2 className="h-7 w-7 animate-spin text-[var(--accent-teal-ink)]" />
          <p className="text-sm font-medium text-[var(--ink-secondary)]">
            Đang tải {deck.wordCount ?? ''} từ bộ {deck.title}...
          </p>
        </div>
      ) : loadErr ? (
        <div className={cx(panel, 'text-center text-sm text-[var(--accent-rose-ink)]')}>{loadErr}</div>
      ) : (
        <>
          {/* Progress & Primary Practice Launchers */}
          <div className={panel}>
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--ink-secondary)]">
                <b className="font-mono-ipa text-[var(--ink-primary)]">{seen}</b>/{deck.cards.length} từ đã học
              </span>
              <span className={due ? 'font-semibold text-[var(--accent-amber-ink)]' : 'text-[var(--ink-muted)]'}>
                {due} thẻ cần ôn
              </span>
            </div>
            <ProgressBar value={seen} max={deck.cards.length} className="mt-2.5" />

            <div className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              <a href={`#/study?deck=${deck.id}`} className={cx(btn.primary, 'py-3')}>
                <Play className="h-4 w-4 fill-current" />
                <span>Flashcard 3D</span>
                {due + newToday > 0 && (
                  <span className="rounded-md bg-black/15 px-1.5 py-0.5 font-mono-ipa text-[11px]">
                    {newToday + due}
                  </span>
                )}
              </a>
              <a href={`#/learn?deck=${deck.id}`} className={cx(btn.amber, 'py-3')}>
                <Layers className="h-4 w-4" />
                <span>Học tổng hợp</span>
              </a>
              <a
                href={`#/quiz?deck=${deck.id}&mode=${hasCloze ? 'cloze' : 'listen'}`}
                className={cx(btn.secondary, 'py-3')}
              >
                {hasCloze ? <PenLine className="h-4 w-4 text-[var(--accent-teal-ink)]" /> : <Headphones className="h-4 w-4" />}
                <span>{hasCloze ? 'Điền câu (Cloze)' : 'Nghe & viết'}</span>
              </a>
              <a href={`#/match?deck=${deck.id}`} className={cx(btn.secondary, 'py-3')}>
                <Puzzle className="h-4 w-4 text-[var(--accent-amber)]" />
                <span>Ghép cặp tốc độ</span>
              </a>
            </div>
          </div>

          {/* All Quiz modes */}
          <div>
            <h2 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Chế độ kiểm tra nhanh (10 câu)
            </h2>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
              {quizModes.map(m => (
                <a
                  key={m}
                  href={`#/quiz?deck=${deck.id}&mode=${m}`}
                  className="tactile-card rounded-2xl p-3.5 transition hover:-translate-y-0.5"
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ink-primary)]">
                    <Sparkles className="h-4 w-4 text-[var(--accent-teal-ink)]" />
                    {QUIZ_MODES[m].label}
                  </div>
                  <p className="mt-1 text-xs text-[var(--ink-muted)]">{QUIZ_MODES[m].desc}</p>
                </a>
              ))}
            </div>
          </div>

          {/* Filterable word list (click any word to open WordDrawer for live teaching / deep study!) */}
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 flex items-center gap-1.5 text-sm font-semibold text-[var(--ink-primary)]">
                  <BookOpen className="h-4 w-4 text-[var(--accent-teal-ink)]" />
                  Danh sách ({shown.length})
                </span>
                {(['all', 'new', 'learning', 'mastered'] as const).map(st => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={cx(
                      'rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer',
                      statusFilter === st
                        ? 'bg-[var(--accent-teal)] text-white'
                        : 'border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-muted)]',
                    )}
                  >
                    {{ all: 'Tất cả', new: 'Mới', learning: 'Đang học', mastered: 'Thuộc' }[st]}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-56">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
                <input
                  className={cx(field, 'pl-9 py-2')}
                  placeholder="Tìm từ hoặc nghĩa..."
                  value={q}
                  onChange={e => setQ(e.target.value)}
                />
              </div>
            </div>

            <p className="mb-2 text-xs text-[var(--ink-muted)]">
              Mẹo: Bấm vào bất kỳ từ nào để mở bảng chi tiết IPA, nghe giọng Mỹ/Anh chậm 0.65×, xem video YouGlish hoặc kiểm tra mic.
            </p>

            <ul className="tactile-flat divide-y divide-[var(--border-hairline)] overflow-hidden rounded-2xl">
              {shown.slice(0, 250).map(c => (
                <li
                  key={c.id}
                  onClick={() => openWord(c)}
                  className="flex items-start gap-3 p-3.5 transition hover:bg-[var(--bg-subtle)]/70 cursor-pointer"
                >
                  <SpeakButton text={c.word} size="sm" audioUs={c.audioUs} audioUk={c.audioUk} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="font-display text-base font-bold text-[var(--ink-primary)]">{c.word}</span>
                      <IpaText ipa={c.ipa || c.ipaUs || c.ipaUk} className="text-xs" />
                      {c.pos && <span className="text-xs italic text-[var(--ink-muted)]">{c.pos}</span>}
                      <CefrBadge level={c.level} />
                    </div>
                    <div className="mt-0.5 text-sm font-medium text-[var(--ink-secondary)]">{c.meaning}</div>
                    {c.enDef && !c.example && <div className="mt-0.5 text-xs text-[var(--ink-muted)]">{c.enDef}</div>}
                    {c.example && <div className="mt-0.5 text-xs italic text-[var(--ink-muted)]">{c.example}</div>}
                    {c.synonyms.length > 0 && (
                      <div className="mt-1 text-xs text-[var(--accent-teal-ink)]">≈ {c.synonyms.join(', ')}</div>
                    )}
                  </div>
                  <StatusBadge state={progress[c.id]} />
                </li>
              ))}
              {shown.length > 250 && (
                <li className="p-3 text-center text-xs text-[var(--ink-muted)]">
                  Đang hiển thị 250 từ đầu tiên. Hãy dùng ô tìm kiếm để lọc nhanh các từ còn lại.
                </li>
              )}
              {shown.length === 0 && (
                <li className="p-8 text-center text-sm text-[var(--ink-muted)]">Không có từ nào khớp bộ lọc.</li>
              )}
            </ul>
          </div>
        </>
      )}
    </div>
  )
}
