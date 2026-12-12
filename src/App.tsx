import type { ReactNode } from 'react'
import { cx } from './components/ui'
import { useRoute } from './lib/router'
import { AddWords } from './pages/AddWords'
import { DeckView } from './pages/DeckView'
import { Decks } from './pages/Decks'
import { Home } from './pages/Home'
import { Present } from './pages/Present'
import { parseMode, Quiz } from './pages/Quiz'
import { Settings } from './pages/Settings'
import { Study } from './pages/Study'
import { useStore } from './store'
import { TRACK_LABEL } from './types'

const NAV = [
  { href: '#/', key: '', label: 'Trang chủ', icon: '🏠' },
  { href: '#/decks', key: 'decks', label: 'Bộ từ', icon: '📚' },
  { href: '#/add', key: 'add', label: 'Thêm từ', icon: '➕' },
  { href: '#/settings', key: 'settings', label: 'Cài đặt', icon: '⚙️' },
]

export default function App() {
  const route = useRoute()
  const { profile, profiles, switchProfile } = useStore()
  const section = route.parts[0] ?? ''
  const q = route.query
  const sessionKey = `${profile.id}|${q.toString()}`
  const focusMode = section === 'study' || section === 'quiz' || section === 'present'
  const navKey = focusMode || section === 'deck' ? 'decks' : section

  let page: ReactNode
  switch (section) {
    case 'decks':
      page = <Decks key={profile.id} />
      break
    case 'deck':
      page = <DeckView id={route.parts[1] ?? ''} />
      break
    case 'study':
      page = <Study key={sessionKey} deckId={q.get('deck')} more={q.has('more')} />
      break
    case 'quiz':
      page = <Quiz key={sessionKey} deckId={q.get('deck') ?? ''} mode={parseMode(q.get('mode'))} />
      break
    case 'present':
      page = <Present key={sessionKey} deckId={q.get('deck') ?? ''} />
      break
    case 'add':
      page = <AddWords key={profile.id} />
      break
    case 'settings':
      page = <Settings />
      break
    default:
      page = <Home />
  }

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-3xl items-center gap-3 px-4">
          <a href="#/" className="flex items-center gap-2 font-bold tracking-tight">
            <span className="text-xl">📖</span>
            <span>Từ Vựng</span>
          </a>
          <nav className="ml-3 hidden gap-1 sm:flex">
            {NAV.map(n => (
              <a
                key={n.key}
                href={n.href}
                className={cx(
                  'rounded-lg px-3 py-1.5 text-sm font-medium transition',
                  navKey === n.key ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100',
                )}
              >
                {n.label}
              </a>
            ))}
          </nav>
          <label className="ml-auto flex items-center gap-2 text-sm">
            <span className="hidden text-slate-500 md:inline">Người học</span>
            <select
              value={profile.id}
              onChange={e => {
                switchProfile(e.target.value)
                e.target.blur() // để phím tắt (Space, mũi tên) không đổi nhầm người học
              }}
              className="max-w-[170px] rounded-lg bg-slate-100 px-2 py-1.5 font-medium outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {profiles.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name || 'Chưa đặt tên'} · {TRACK_LABEL[p.track]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>

      <main className={cx('mx-auto max-w-3xl px-4 py-6', focusMode ? 'pb-10' : 'pb-28 sm:pb-12')}>{page}</main>

      {!focusMode && (
        <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden">
          {NAV.map(n => (
            <a
              key={n.key}
              href={n.href}
              className={cx(
                'flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium',
                navKey === n.key ? 'text-indigo-700' : 'text-slate-500',
              )}
            >
              <span className="text-lg leading-none">{n.icon}</span>
              {n.label}
            </a>
          ))}
        </nav>
      )}
    </div>
  )
}
