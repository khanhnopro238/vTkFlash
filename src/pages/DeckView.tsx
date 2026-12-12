import { useState } from 'react'
import { btn, cx, field, PageTitle, panel, ProgressBar, SpeakButton, StatusBadge } from '../components/ui'
import { dueCards, newLeftToday, unseenCards } from '../lib/stats'
import { useStore } from '../store'
import { QUIZ_MODES, type QuizMode } from './Quiz'

export function DeckView({ id }: { id: string }) {
  const { decks, progress, profile, log } = useStore()
  const [q, setQ] = useState('')
  const deck = decks.find(d => d.id === id)

  if (!deck) {
    return (
      <div className="py-16 text-center">
        <p className="text-slate-500">Không tìm thấy bộ từ này.</p>
        <a href="#/decks" className={cx(btn.secondary, 'mt-4')}>
          Về danh sách bộ từ
        </a>
      </div>
    )
  }

  const due = dueCards(deck.cards, progress).length
  const unseen = unseenCards(deck.cards, progress).length
  const newToday = Math.min(unseen, newLeftToday(profile, log))
  const seen = deck.cards.length - unseen
  const hasSynonyms = deck.cards.filter(c => c.synonyms.length).length >= 4
  const modes = (Object.keys(QUIZ_MODES) as QuizMode[]).filter(m => m !== 'synonym' || hasSynonyms)
  const term = q.trim().toLowerCase()
  const shown = term
    ? deck.cards.filter(c => c.word.toLowerCase().includes(term) || c.meaning.toLowerCase().includes(term))
    : deck.cards

  return (
    <div>
      <PageTitle back="#/decks" sub={deck.description}>
        {deck.icon} {deck.title}
      </PageTitle>

      <div className={panel}>
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600">
            <b className="text-slate-900">{seen}</b>/{deck.cards.length} từ đã học
          </span>
          <span className={due ? 'font-semibold text-amber-600' : 'text-slate-400'}>{due} cần ôn</span>
        </div>
        <ProgressBar value={seen} max={deck.cards.length} className="mt-2" />
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <a href={`#/study?deck=${deck.id}`} className={cx(btn.primary, 'py-3')}>
            Học bộ này
            {due + newToday > 0 && (
              <span className="font-normal text-indigo-100">
                ({newToday} mới · {due} ôn)
              </span>
            )}
          </a>
          <a href={`#/present?deck=${deck.id}`} className={cx(btn.secondary, 'py-3')}>
            🖥️ Trình chiếu (khi dạy)
          </a>
        </div>
      </div>

      <h2 className="mb-2 mt-6 text-sm font-semibold text-slate-700">Kiểm tra 10 câu</h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {modes.map(m => (
          <a
            key={m}
            href={`#/quiz?deck=${deck.id}&mode=${m}`}
            className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200 transition hover:ring-indigo-300"
          >
            <div className="text-xl">{QUIZ_MODES[m].icon}</div>
            <div className="mt-1 text-sm font-semibold">{QUIZ_MODES[m].label}</div>
            <div className="text-xs text-slate-500">{QUIZ_MODES[m].desc}</div>
          </a>
        ))}
      </div>

      <div className="mb-2 mt-6 flex items-center gap-3">
        <h2 className="text-sm font-semibold text-slate-700">Danh sách ({deck.cards.length})</h2>
        <input
          className={cx(field, 'ml-auto max-w-[200px]')}
          placeholder="Tìm từ hoặc nghĩa…"
          value={q}
          onChange={e => setQ(e.target.value)}
        />
      </div>
      <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        {shown.map(c => (
          <li key={c.id} className="flex items-start gap-3 p-3">
            <SpeakButton text={c.word} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-semibold">
                  {c.emoji && <span className="mr-1">{c.emoji}</span>}
                  {c.word}
                </span>
                {c.ipa && <span className="text-sm text-slate-400">/{c.ipa}/</span>}
                {c.pos && <span className="text-xs italic text-slate-400">{c.pos}</span>}
              </div>
              <div className="text-sm text-slate-700">{c.meaning}</div>
              {c.example && <div className="mt-0.5 text-xs italic text-slate-400">{c.example}</div>}
              {c.synonyms.length > 0 && (
                <div className="mt-1 text-xs text-indigo-600">≈ {c.synonyms.join(', ')}</div>
              )}
            </div>
            <StatusBadge state={progress[c.id]} />
          </li>
        ))}
        {shown.length === 0 && <li className="p-6 text-center text-sm text-slate-400">Không có từ nào khớp.</li>}
      </ul>
    </div>
  )
}
