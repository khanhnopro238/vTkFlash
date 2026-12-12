import {
  BookOpen,
  BookText,
  Cloud,
  FolderPlus,
  Home as HomeIcon,
  Library,
  Moon,
  Search,
  Settings as SettingsIcon,
  Sun,
  User,
} from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { CommandSearch } from './components/CommandSearch'
import { isFormTarget, cx } from './components/ui'
import { WordDrawer } from './components/WordDrawer'
import { AppUIProvider, useAppUI } from './context/AppUIContext'
import { useRoute } from './lib/router'
import { Decks } from './pages/Decks'
import { DeckView } from './pages/DeckView'
import { Home } from './pages/Home'
import { Learn } from './pages/Learn'
import { Match } from './pages/Match'
import { parseMode, Quiz } from './pages/Quiz'
import { Reader } from './pages/Reader'
import { Settings } from './pages/Settings'
import { Studio } from './pages/Studio'
import { Study } from './pages/Study'
import { useStore } from './store'
import { useSync } from './sync'

const NAV = [
  { href: '#/', key: '', label: 'Hôm nay', Icon: HomeIcon },
  { href: '#/decks', key: 'decks', label: 'Kho từ', Icon: Library },
  { href: '#/reader', key: 'reader', label: 'Đọc & Tra', Icon: BookText },
  { href: '#/studio', key: 'studio', label: 'Quản lý', Icon: FolderPlus },
  { href: '#/settings', key: 'settings', label: 'Cài đặt', Icon: SettingsIcon },
]

function Shell() {
  const route = useRoute()
  const { profile, profiles, switchProfile, updateProfile } = useStore()
  const { configured, user, role, status } = useSync()
  const { openSearch } = useAppUI()

  const section = route.parts[0] ?? ''
  const q = route.query
  const sessionKey = `${profile.id}|${q.toString()}`
  const focusMode = section === 'study' || section === 'quiz' || section === 'learn' || section === 'match'

  const effectiveSection = section === 'present' ? 'decks' : section === 'add' ? 'studio' : section
  const navKey = focusMode || effectiveSection === 'deck' ? 'decks' : effectiveSection

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        openSearch()
      } else if (e.key === '/' && !isFormTarget(e.target) && !focusMode) {
        e.preventDefault()
        openSearch()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openSearch, focusMode])

  const isDark =
    profile.theme === 'dark' ||
    (profile.theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: dark)').matches)

  function toggleTheme() {
    updateProfile({ theme: isDark ? 'light' : 'dark' })
  }

  let page: ReactNode
  switch (effectiveSection) {
    case 'decks':
      page = <Decks key={profile.id} />
      break
    case 'deck':
      page = <DeckView id={route.parts[1] ?? ''} />
      break
    case 'study':
      page = <Study key={sessionKey} deckId={q.get('deck')} more={q.has('more')} />
      break
    case 'learn':
      page = <Learn key={sessionKey} deckId={q.get('deck')} />
      break
    case 'quiz':
      page = <Quiz key={sessionKey} deckId={q.get('deck') ?? ''} mode={parseMode(q.get('mode'))} />
      break
    case 'match':
      page = <Match key={sessionKey} deckId={q.get('deck') ?? ''} />
      break
    case 'reader':
      page = <Reader initialTab={q.get('tab') === 'ipa' ? 'ipa' : 'reader'} />
      break
    case 'studio':
      page = <Studio key={profile.id} initialTab={q.get('tab') === 'class' ? 'class' : 'words'} />
      break
    case 'settings':
      page = <Settings />
      break
    default:
      page = <Home />
  }

  return (
    <div className="min-h-dvh bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-2 px-4">
          <a href="#/" className="flex shrink-0 items-center gap-2 whitespace-nowrap">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent-teal)] text-white shadow-[0_2px_0_0_var(--accent-teal-lip)]">
              <BookOpen className="h-4 w-4" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight">LexiCraft</span>
          </a>

          <nav className="ml-2 hidden gap-1 md:flex">
            {NAV.map(n => {
              const Icon = n.Icon
              const active = navKey === n.key
              return (
                <a
                  key={n.key}
                  href={n.href}
                  className={cx(
                    'inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 text-sm font-semibold transition',
                    active
                      ? 'bg-[var(--accent-teal-soft)] text-[var(--accent-teal-ink)]'
                      : 'text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]',
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {n.label}
                </a>
              )
            })}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={openSearch}
              title="Tìm từ vựng (Ctrl+K)"
              className="inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 text-xs font-semibold text-[var(--ink-primary)] transition hover:border-[var(--accent-teal)] cursor-pointer"
            >
              <Search className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Tìm từ...</span>
              <kbd className="hidden rounded bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono-ipa text-[10px] text-[var(--ink-muted)] xl:inline">
                Ctrl+K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              title={isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
              aria-label="Đổi giao diện sáng tối"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--ink-primary)] transition hover:border-[var(--accent-teal)] cursor-pointer"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {configured && (
              <a
                href="#/settings"
                title={user ? `${user.email} (${role === 'teacher' ? 'Giáo viên' : 'Học sinh'})` : 'Đăng nhập Supabase'}
                className={cx(
                  'inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 text-xs font-semibold transition',
                  user
                    ? status === 'error'
                      ? 'border-[var(--accent-rose)]/40 bg-[var(--accent-rose-soft)] text-[var(--accent-rose-ink)]'
                      : 'border-[var(--border-hairline)] bg-[var(--accent-teal-soft)] text-[var(--accent-teal-ink)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--ink-primary)] hover:border-[var(--accent-teal)]',
                )}
              >
                {user ? <Cloud className="h-3.5 w-3.5 shrink-0" /> : <User className="h-3.5 w-3.5 shrink-0" />}
                <span className="hidden sm:inline">
                  {user ? (role === 'teacher' ? 'Giáo viên' : 'Học sinh') : 'Đăng nhập'}
                </span>
              </a>
            )}

            {!user && profiles.length > 1 && (
              <select
                aria-label="Chọn hồ sơ học cục bộ"
                value={profile.id}
                onChange={e => {
                  switchProfile(e.target.value)
                  e.target.blur()
                }}
                className="h-9 max-w-[140px] shrink-0 whitespace-nowrap rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-0 text-xs font-semibold leading-9 text-[var(--ink-primary)] outline-none"
              >
                {profiles.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name || 'Khách'} · {p.track === 'ielts' ? 'IELTS' : 'Giao tiếp'}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      </header>

      <main className={cx('mx-auto max-w-4xl px-4 py-6', focusMode ? 'pb-12' : 'pb-28 md:pb-14')}>{page}</main>

      {!focusMode && (
        <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
          {NAV.map(n => {
            const Icon = n.Icon
            const active = navKey === n.key
            return (
              <a
                key={n.key}
                href={n.href}
                className={cx(
                  'flex flex-col items-center gap-1 py-2 text-[11px] font-semibold transition',
                  active ? 'text-[var(--accent-teal-ink)]' : 'text-[var(--ink-muted)]',
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{n.label}</span>
              </a>
            )
          })}
        </nav>
      )}

      <WordDrawer />
      <CommandSearch />
    </div>
  )
}

export default function App() {
  const { cardsById } = useStore()
  return (
    <AppUIProvider cardsById={cardsById}>
      <Shell />
    </AppUIProvider>
  )
}
