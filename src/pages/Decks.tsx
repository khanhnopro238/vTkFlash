import { BookOpen, GraduationCap, Search, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { DeckIcon } from '../components/Icons'
import { CefrBadge, cx, field, PageTitle, ProgressBar } from '../components/ui'
import { dueCards } from '../lib/stats'
import { useStore } from '../store'
import { CEFR_ORDER, type CefrLevel } from '../types'

type CatalogTab = 'ielts' | 'basic' | 'oxford' | 'mine'

export function Decks() {
  const { decks, profile, progress } = useStore()
  const [tab, setTab] = useState<CatalogTab>(profile.track === 'ielts' ? 'ielts' : 'basic')
  const [cefr, setCefr] = useState<CefrLevel | 'all'>('all')
  const [query, setQuery] = useState('')

  const tabFiltered = decks.filter(d => {
    if (tab === 'oxford') return !!d.lazyOxfordLevel
    if (tab === 'mine') return !!d.custom || !!d.shared
    if (tab === 'ielts') return d.track === 'ielts' && !d.lazyOxfordLevel && !d.custom && !d.shared
    return d.track === 'basic' && !d.lazyOxfordLevel && !d.custom && !d.shared
  })

  const list = tabFiltered.filter(d => {
    if (cefr !== 'all' && d.level !== cefr) return false
    const q = query.trim().toLowerCase()
    if (q && !d.title.toLowerCase().includes(q) && !d.description.toLowerCase().includes(q)) return false
    return true
  })

  const totalWords = list.reduce((sum, d) => sum + (d.wordCount ?? d.cards.length), 0)

  const tabs: { id: CatalogTab; label: string }[] = [
    { id: 'ielts', label: 'IELTS 7.0–8.0' },
    { id: 'basic', label: 'Giao tiếp Mỹ A1–B1' },
    { id: 'oxford', label: 'Oxford 3000/5000' },
    { id: 'mine', label: 'Của tôi & Lớp học' },
  ]

  return (
    <div className="space-y-5">
      <PageTitle
        sub="Chọn bộ từ để luyện Flashcard 3D, Học tổng hợp, Điền câu Cloze, Nghe viết hoặc Ghép cặp."
        right={
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-muted)]">
            <BookOpen className="h-3.5 w-3.5 text-[var(--accent-teal-ink)]" />
            <span className="font-mono-ipa text-[var(--ink-primary)]">{list.length}</span> bộ ·{' '}
            <span className="font-mono-ipa text-[var(--ink-primary)]">{totalWords}</span> từ
          </span>
        }
      >
        Kho từ vựng
      </PageTitle>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1.5">
        {tabs.map(t => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id)
              setCefr('all')
            }}
            className={cx(
              'flex-1 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-semibold transition sm:flex-none sm:text-sm cursor-pointer',
              tab === t.id
                ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-sm'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Filters row */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Lọc theo tên bộ hoặc chủ đề..."
            className={cx(field, 'pl-9')}
          />
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => setCefr('all')}
            className={cx(
              'rounded-lg px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer',
              cefr === 'all'
                ? 'bg-[var(--accent-teal)] text-white'
                : 'bg-[var(--bg-surface)] text-[var(--ink-muted)] border border-[var(--border-hairline)]',
            )}
          >
            Tất cả
          </button>
          {CEFR_ORDER.map(l => (
            <button
              key={l}
              type="button"
              onClick={() => setCefr(l)}
              className={cx(
                'rounded-lg px-2 py-1.5 font-mono-ipa text-xs font-semibold transition cursor-pointer',
                cefr === l
                  ? 'bg-[var(--accent-teal)] text-white'
                  : 'bg-[var(--bg-surface)] text-[var(--ink-muted)] border border-[var(--border-hairline)]',
              )}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {tab === 'oxford' && (
        <div className="tactile-flat flex items-center gap-3 rounded-2xl bg-[var(--accent-teal-soft)]/50 p-3.5 text-xs text-[var(--ink-secondary)]">
          <Sparkles className="h-4 w-4 shrink-0 text-[var(--accent-teal-ink)]" />
          <span>
            Kho <b>Oxford 3000/5000 (3.357 từ A1–C1)</b> được tách nhẹ theo cấp độ và chỉ tải về khi bạn mở từng bộ — kèm sẵn nghĩa tiếng Việt và định nghĩa tiếng Anh.
          </span>
        </div>
      )}

      {/* Deck grid */}
      {list.length === 0 ? (
        <div className="tactile-flat rounded-2xl p-8 text-center">
          <p className="text-sm text-[var(--ink-muted)]">
            {tab === 'mine'
              ? 'Chưa có bộ từ riêng hoặc bài giáo viên giao nào khớp bộ lọc.'
              : 'Không tìm thấy bộ từ nào khớp bộ lọc.'}
          </p>
          {tab === 'mine' && (
            <a
              href="#/studio"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-teal-ink)] hover:underline"
            >
              Tạo bộ từ riêng hoặc thêm từ ngay →
            </a>
          )}
        </div>
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-2">
          {list.map(d => {
            const total = d.wordCount ?? d.cards.length
            const seen = d.cards.filter(c => progress[c.id]).length
            const due = dueCards(d.cards, progress).length
            const isFocus = d.id === profile.lastDeck

            return (
              <a
                key={d.id}
                href={`#/deck/${d.id}`}
                className={cx(
                  'tactile-card group flex flex-col justify-between rounded-2xl p-4 transition hover:-translate-y-0.5',
                  isFocus && 'ring-2 ring-[var(--accent-teal)]/50',
                )}
              >
                <div className="flex items-start gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-teal-soft)] text-[var(--accent-teal-ink)] transition group-hover:scale-105">
                    <DeckIcon name={d.icon} className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-teal-ink)]">
                        {d.title}
                      </h3>
                      <CefrBadge level={d.level} />
                      {d.shared && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-amber-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-amber-ink)]">
                          <GraduationCap className="h-3 w-3" /> Giáo viên giao
                        </span>
                      )}
                      {isFocus && (
                        <span className="rounded-full bg-[var(--accent-teal-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-teal-ink)]">
                          Đang học
                        </span>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-[var(--ink-muted)]">{d.description}</p>
                  </div>
                </div>

                <div className="mt-4">
                  <ProgressBar value={seen} max={total} />
                  <div className="mt-2 flex items-center justify-between text-xs text-[var(--ink-muted)]">
                    <span className="font-mono-ipa">
                      {d.lazyOxfordLevel && d.cards.length === 0 ? `${total} từ` : `${seen}/${total} đã học`}
                    </span>
                    {due > 0 && (
                      <span className="rounded-full bg-[var(--accent-amber-soft)] px-2 py-0.5 font-semibold text-[var(--accent-amber-ink)]">
                        {due} cần ôn
                      </span>
                    )}
                  </div>
                </div>
              </a>
            )
          })}
        </div>
      )}
    </div>
  )
}
