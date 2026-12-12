import { useState } from 'react'
import { cx, PageTitle, ProgressBar } from '../components/ui'
import { dueCards } from '../lib/stats'
import { useStore } from '../store'
import type { Track } from '../types'

export function Decks() {
  const { decks, profile, progress } = useStore()
  const [track, setTrack] = useState<Track>(profile.track)
  const list = decks.filter(d => d.track === track)
  const total = list.reduce((n, d) => n + d.cards.length, 0)

  return (
    <div>
      <PageTitle sub="Chọn một bộ để học, xem danh sách từ hoặc làm bài kiểm tra.">Bộ từ vựng</PageTitle>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-xl bg-slate-200/70 p-1">
          {(['ielts', 'basic'] as Track[]).map(t => (
            <button
              key={t}
              type="button"
              onClick={() => setTrack(t)}
              className={cx(
                'rounded-lg px-4 py-1.5 text-sm font-semibold transition',
                track === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700',
              )}
            >
              {t === 'ielts' ? 'IELTS (B2 → C1)' : 'Giao tiếp (A1–A2)'}
            </button>
          ))}
        </div>
        <span className="text-sm text-slate-500">
          {list.length} bộ · {total} thẻ
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {list.map(d => {
          const seen = d.cards.filter(c => progress[c.id]).length
          const due = dueCards(d.cards, progress).length
          const isFocus = d.id === profile.lastDeck
          return (
            <a
              key={d.id}
              href={`#/deck/${d.id}`}
              className={cx(
                'group rounded-2xl bg-white p-4 shadow-sm ring-1 transition hover:-translate-y-0.5 hover:shadow-md',
                isFocus ? 'ring-indigo-300' : 'ring-slate-200',
              )}
            >
              <div className="flex items-start gap-3">
                <span className="text-3xl leading-none">{d.icon}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold group-hover:text-indigo-700">{d.title}</h3>
                    {isFocus && (
                      <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                        Đang học
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{d.description}</p>
                </div>
              </div>
              <ProgressBar value={seen} max={d.cards.length} className="mt-4" />
              <div className="mt-2 flex justify-between text-xs text-slate-500">
                <span>
                  {seen}/{d.cards.length} đã học
                </span>
                {due > 0 && <span className="font-semibold text-amber-600">{due} cần ôn</span>}
              </div>
            </a>
          )
        })}
      </div>

      <p className="mt-6 text-center text-sm text-slate-500">
        Muốn có bộ riêng? Vào{' '}
        <a href="#/add" className="font-semibold text-indigo-600 hover:underline">
          Thêm từ
        </a>{' '}
        để lưu từ bạn gặp khi luyện đề.
      </p>
    </div>
  )
}
