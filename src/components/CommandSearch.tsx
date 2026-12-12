import { BookOpen, Globe, Search, Sparkles, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useAppUI } from '../context/AppUIContext'
import { loadAllOxfordLevels } from '../data/oxford'
import { useStore } from '../store'
import type { Card } from '../types'
import { CefrBadge, cx, IpaText, SpeakButton } from './ui'

export function CommandSearch() {
  const { searchOpen, closeSearch, openWord, openLookup } = useAppUI()
  const { decks, oxfordLoaded } = useStore()
  const [query, setQuery] = useState('')
  const [oxfordLoading, setOxfordLoading] = useState(false)
  const [extraOxford, setExtraOxford] = useState<Card[]>([])
  const inputRef = useRef<HTMLInputElement>(null)

  const allOxfordLoaded = ['A1', 'A2', 'B1', 'B2', 'C1'].every(l => oxfordLoaded[l])

  useEffect(() => {
    if (!searchOpen) return
    setQuery('')
    setTimeout(() => inputRef.current?.focus(), 30)
  }, [searchOpen])

  const allCards = useMemo(() => {
    const map = new Map<string, Card>()
    for (const d of decks) {
      for (const c of d.cards) {
        if (!map.has(c.id)) map.set(c.id, c)
      }
    }
    for (const c of extraOxford) {
      if (!map.has(c.id)) map.set(c.id, c)
    }
    return [...map.values()]
  }, [decks, extraOxford])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return allCards.slice(0, 8)
    const exact: Card[] = []
    const starts: Card[] = []
    const contains: Card[] = []
    for (const c of allCards) {
      const w = c.word.toLowerCase()
      const m = c.meaning.toLowerCase()
      if (w === q) exact.push(c)
      else if (w.startsWith(q)) starts.push(c)
      else if (w.includes(q) || m.includes(q)) contains.push(c)
      if (exact.length + starts.length + contains.length >= 40) break
    }
    return [...exact, ...starts, ...contains].slice(0, 15)
  }, [query, allCards])

  if (!searchOpen) return null

  const trimmed = query.trim()
  const hasExact = trimmed && results.some(r => r.word.toLowerCase() === trimmed.toLowerCase())

  async function handleLoadAllOxford() {
    setOxfordLoading(true)
    try {
      const cards = await loadAllOxfordLevels()
      setExtraOxford(cards)
    } finally {
      setOxfordLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-4 pt-14 backdrop-blur-[2px] sm:pt-24"
      onClick={closeSearch}
      role="dialog"
      aria-modal="true"
      aria-label="Tìm kiếm từ vựng"
    >
      <div
        className="pop-in tactile-card w-full max-w-xl overflow-hidden rounded-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--border-hairline)] px-4 py-3">
          <Search className="h-5 w-5 shrink-0 text-[var(--ink-muted)]" />
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Escape') closeSearch()
              if (e.key === 'Enter' && trimmed) {
                if (results[0] && results[0].word.toLowerCase() === trimmed.toLowerCase()) {
                  closeSearch()
                  openWord(results[0])
                } else if (results.length === 0) {
                  closeSearch()
                  openLookup(trimmed)
                }
              }
            }}
            placeholder="Tìm từ tiếng Anh, nghĩa tiếng Việt hoặc gõ từ bất kỳ để tra..."
            className="w-full bg-transparent text-sm text-[var(--ink-primary)] outline-none placeholder:text-[var(--ink-muted)]"
          />
          <button
            type="button"
            onClick={closeSearch}
            className="rounded-lg p-1 text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-[var(--border-hairline)]">
          {trimmed && !hasExact && (
            <button
              type="button"
              onClick={() => {
                closeSearch()
                openLookup(trimmed)
              }}
              className="flex w-full items-center gap-3 bg-[var(--accent-teal-soft)]/60 px-4 py-3 text-left transition hover:bg-[var(--accent-teal-soft)] cursor-pointer"
            >
              <Globe className="h-4 w-4 shrink-0 text-[var(--accent-teal-ink)]" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[var(--accent-teal-ink)]">
                  Tra từ điển online cho "{trimmed}"
                </p>
                <p className="text-xs text-[var(--ink-muted)]">
                  Lấy phiên âm US/UK, phát âm bản xứ, collocations và nghĩa tiếng Việt
                </p>
              </div>
              <Sparkles className="h-4 w-4 text-[var(--accent-amber)]" />
            </button>
          )}

          {results.map(c => (
            <div
              key={c.id}
              onClick={() => {
                closeSearch()
                openWord(c)
              }}
              className="flex items-center gap-3 px-4 py-2.5 transition hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              <SpeakButton text={c.word} size="sm" audioUs={c.audioUs} audioUk={c.audioUk} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-[var(--ink-primary)]">{c.word}</span>
                  <IpaText ipa={c.ipa || c.ipaUs || c.ipaUk} className="text-xs" />
                  <CefrBadge level={c.level} />
                </div>
                <p className="truncate text-xs text-[var(--ink-muted)]">{c.meaning}</p>
              </div>
            </div>
          ))}

          {results.length === 0 && !trimmed && (
            <div className="p-6 text-center text-sm text-[var(--ink-muted)]">Chưa có từ nào được nạp.</div>
          )}
        </div>

        {!allOxfordLoaded && extraOxford.length === 0 && (
          <div className="flex items-center justify-between border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-2.5 text-xs">
            <span className="flex items-center gap-1.5 text-[var(--ink-muted)]">
              <BookOpen className="h-3.5 w-3.5" /> Muốn tìm trên toàn bộ 3.357 từ Oxford A1–C1?
            </span>
            <button
              type="button"
              onClick={handleLoadAllOxford}
              disabled={oxfordLoading}
              className={cx('font-semibold text-[var(--accent-teal-ink)] hover:underline cursor-pointer')}
            >
              {oxfordLoading ? 'Đang nạp...' : 'Nạp kho Oxford'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
