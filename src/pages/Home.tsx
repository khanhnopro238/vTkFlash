import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarClock,
  Cloud,
  Flame,
  GraduationCap,
  Layers,
  Play,
  Sparkles,
  Target,
  Users,
} from 'lucide-react'
import { useMemo } from 'react'
import { DeckIcon } from '../components/Icons'
import { btn, CefrBadge, cx, panel, ProgressBar } from '../components/ui'
import { dayKey, statusOf } from '../lib/srs'
import {
  averageRetrievability,
  cefrBreakdown,
  dueCards,
  dueForecast,
  heatmapDays,
  newLeftToday,
  streak,
  unseenCards,
} from '../lib/stats'
import { useStore } from '../store'
import { useSync } from '../sync'
import { TRACK_LABEL } from '../types'

function MetricCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'teal',
}: {
  label: string
  value: string | number
  hint?: string
  icon: typeof Flame
  tone?: 'teal' | 'amber' | 'emerald' | 'sky'
}) {
  const pill = {
    teal: 'bg-[var(--accent-teal-soft)] text-[var(--accent-teal-ink)]',
    amber: 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber-ink)]',
    emerald: 'bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald-ink)]',
    sky: 'bg-[var(--accent-sky-soft)] text-[var(--accent-sky-ink)]',
  }[tone]
  return (
    <div className="tactile-card rounded-2xl p-4">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">{label}</span>
        <span className={cx('flex h-7 w-7 items-center justify-center rounded-lg', pill)}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <div className="mt-2 font-mono-ipa text-2xl font-bold tabular-nums text-[var(--ink-primary)]">{value}</div>
      {hint && <div className="mt-0.5 text-xs text-[var(--ink-muted)]">{hint}</div>}
    </div>
  )
}

export function Home() {
  const { profile, progress, log, decks } = useStore()
  const { configured, user, role, students } = useSync()

  const allCards = useMemo(() => decks.flatMap(d => d.cards), [decks])
  const focus =
    decks.find(d => d.id === profile.lastDeck && d.cards.length > 0) ??
    decks.find(d => d.track === profile.track && d.cards.length > 0) ??
    decks[0]

  const due = dueCards(allCards, progress).length
  const focusUnseen = unseenCards(focus.cards, progress).length
  const focusSeen = focus.cards.length - focusUnseen
  const newToday = Math.min(newLeftToday(profile, log), focusUnseen)
  const known = allCards.filter(c => progress[c.id])
  const mastered = known.filter(c => statusOf(progress[c.id]) === 'mastered').length
  const today = log[dayKey()] ?? { reviews: 0, learned: 0 }
  const totalDue = due + newToday
  const streakCount = streak(log)
  const memoryHealth = averageRetrievability(allCards, progress, Date.now(), profile.retention ?? 0.9)

  const heatmap = useMemo(() => heatmapDays(log, 12), [log])
  const forecast = useMemo(() => dueForecast(allCards, progress, 7), [allCards, progress])
  const maxForecast = Math.max(1, ...forecast.map(f => f.due))
  const cefrStats = useMemo(() => cefrBreakdown(allCards, progress), [allCards, progress])

  const heatColor = (lvl: 0 | 1 | 2 | 3 | 4) =>
    ({
      0: 'bg-[var(--bg-subtle)]',
      1: 'bg-[var(--accent-teal)]/25',
      2: 'bg-[var(--accent-teal)]/50',
      3: 'bg-[var(--accent-teal)]/75',
      4: 'bg-[var(--accent-teal)]',
    })[lvl]

  return (
    <div className="space-y-6">
      {/* Greeting header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-teal-ink)]">
            {TRACK_LABEL[profile.track]} · {profile.track === 'ielts' ? 'Mục tiêu Band 7.0–8.0' : 'Giao tiếp Mỹ A1–B1'}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Chào {profile.name || 'bạn'}, hôm nay học gì nào?
          </h1>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-semibold">
          <Sparkles className="h-3.5 w-3.5 text-[var(--accent-amber)]" />
          <span>Độ bền trí nhớ:</span>
          <span className="font-mono-ipa text-[var(--accent-teal-ink)]">{memoryHealth}%</span>
        </div>
      </div>

      {/* Daily Mission Hero (Tactile Craft paper card, non-AI aesthetic) */}
      <section className="tactile-card bg-paper-dots relative overflow-hidden rounded-3xl p-6 sm:p-7">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-teal-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-teal-ink)]">
              <Target className="h-3.5 w-3.5" />
              {totalDue > 0 ? 'Thời điểm vàng ôn tập (FSRS)' : 'Hoàn thành mục tiêu hôm nay'}
            </span>

            {totalDue > 0 ? (
              <>
                <div className="flex items-baseline gap-6 pt-1">
                  <div>
                    <div className="font-mono-ipa text-4xl font-bold tabular-nums text-[var(--ink-primary)]">{due}</div>
                    <div className="text-xs font-medium text-[var(--ink-muted)]">thẻ đến hạn ôn</div>
                  </div>
                  <div className="h-9 w-px bg-[var(--border-hairline)]" />
                  <div>
                    <div className="font-mono-ipa text-4xl font-bold tabular-nums text-[var(--accent-amber-ink)]">
                      {newToday}
                    </div>
                    <div className="text-xs font-medium text-[var(--ink-muted)]">từ mới hôm nay</div>
                  </div>
                </div>
                <p className="text-sm text-[var(--ink-secondary)]">
                  Hệ thống FSRS đã chọn đúng các từ bạn sắp quên để ôn lại nhanh nhất.
                </p>
              </>
            ) : (
              <>
                <h2 className="font-display text-2xl font-bold text-[var(--ink-primary)]">
                  Tuyệt vời! Bạn đã xong lượt hôm nay
                </h2>
                <p className="text-sm text-[var(--ink-secondary)]">
                  Hôm nay bạn đã ôn <b className="font-mono-ipa">{today.reviews}</b> lượt. Có thể nghỉ ngơi hoặc học thêm từ mới bất cứ lúc nào.
                </p>
              </>
            )}
          </div>

          <div className="flex flex-col gap-2.5 sm:min-w-[210px]">
            {totalDue > 0 ? (
              <>
                <a href="#/study" className={cx(btn.primary, 'py-3 text-base')}>
                  <Play className="h-4 w-4 fill-current" /> Ôn Flashcard 3D
                </a>
                <a href={`#/learn?deck=${focus.id}`} className={cx(btn.secondary, 'py-2.5')}>
                  <Layers className="h-4 w-4 text-[var(--accent-amber)]" /> Luyện tổng hợp
                </a>
              </>
            ) : (
              <>
                <a href={`#/study?deck=${focus.id}&more=1`} className={cx(btn.primary, 'py-3')}>
                  <Sparkles className="h-4 w-4" /> Học thêm 10 từ mới
                </a>
                <a href={`#/match?deck=${focus.id}`} className={cx(btn.secondary, 'py-2.5')}>
                  Chơi ghép cặp tốc độ
                </a>
              </>
            )}
          </div>
        </div>
      </section>

      {configured && !user && (
        <a
          href="#/settings"
          className="tactile-flat flex items-center gap-3 rounded-2xl bg-[var(--accent-sky-soft)]/50 p-4 text-sm transition hover:brightness-98"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-surface)] text-[var(--accent-sky-ink)] shadow-sm">
            <Cloud className="h-5 w-5" />
          </span>
          <span className="flex-1 text-[var(--ink-secondary)]">
            <b className="text-[var(--ink-primary)]">Đăng nhập để đồng bộ Supabase</b> — lưu tiến độ giữa máy tính & điện thoại và nhận bài giáo viên giao.
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-[var(--accent-sky-ink)]" />
        </a>
      )}

      {/* 4 Key Metrics */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <MetricCard label="Chuỗi ngày" value={`${streakCount} ngày`} hint="học liên tục" icon={Flame} tone="amber" />
        <MetricCard
          label="Hôm nay"
          value={today.reviews}
          hint={`${today.learned} từ mới`}
          icon={Target}
          tone="teal"
        />
        <MetricCard label="Đã gặp" value={known.length} hint="từ trong lịch FSRS" icon={BookOpen} tone="sky" />
        <MetricCard label="Thuộc lòng" value={mastered} hint="ổn định ≥ 21 ngày" icon={Award} tone="emerald" />
      </section>

      {/* Current Focus Deck */}
      <section className={panel}>
        <div className="flex items-center gap-3.5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-teal-soft)] text-[var(--accent-teal-ink)]">
            <DeckIcon name={focus.icon} className="h-6 w-6" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Bộ đang theo dõi
              </span>
              <CefrBadge level={focus.level} />
            </div>
            <p className="truncate font-display text-lg font-bold">{focus.title}</p>
          </div>
          <a href="#/decks" className={btn.ghost}>
            Đổi bộ
          </a>
        </div>
        <ProgressBar value={focusSeen} max={focus.cards.length} className="mt-4" />
        <p className="mt-2 text-xs text-[var(--ink-muted)]">
          Đã học <b className="font-mono-ipa text-[var(--ink-primary)]">{focusSeen}</b> / {focus.cards.length} thẻ
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <a href={`#/deck/${focus.id}`} className={btn.secondary}>
            Xem từ vựng
          </a>
          <a href={`#/quiz?deck=${focus.id}&mode=${profile.track === 'ielts' ? 'cloze' : 'meaning'}`} className={btn.secondary}>
            {profile.track === 'ielts' ? 'Điền câu (Cloze)' : 'Kiểm tra nhanh'}
          </a>
          <a href={`#/match?deck=${focus.id}`} className={btn.secondary}>
            Ghép cặp tốc độ
          </a>
          {profile.track === 'basic' && (
            <a href="#/reader?tab=ipa" className={btn.secondary}>
              Bảng phát âm IPA
            </a>
          )}
        </div>
      </section>

      {/* Teacher Class Preview */}
      {role === 'teacher' && students.length > 0 && (
        <section className={panel}>
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-semibold">
              <GraduationCap className="h-5 w-5 text-[var(--accent-amber)]" />
              Hoạt động học sinh gần đây ({students.length})
            </h2>
            <a href="#/studio?tab=class" className="text-xs font-semibold text-[var(--accent-teal-ink)] hover:underline">
              Quản lý lớp & giao bài →
            </a>
          </div>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {students.slice(0, 4).map(st => (
              <div
                key={st.user_id}
                className="flex items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold">{st.display_name || st.email}</p>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Tuần này: {st.summary?.weekReviews ?? 0} lượt · Đã biết: {st.summary?.totalKnown ?? 0} từ
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-amber-soft)] px-2.5 py-0.5 font-mono-ipa text-xs font-semibold text-[var(--accent-amber-ink)]">
                  <Flame className="h-3 w-3" /> {st.summary?.streak ?? 0}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Analytics: Heatmap + 7-day Forecast */}
      <div className="grid gap-4 md:grid-cols-2">
        <section className={panel}>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--ink-primary)]">Nhịp độ học 12 tuần qua</h2>
            <span className="text-xs text-[var(--ink-muted)]">Ít → Nhiều</span>
          </div>
          <div className="mt-4 grid grid-flow-col grid-rows-7 gap-1.5">
            {heatmap.map(cell => (
              <div
                key={cell.key}
                title={`${cell.label}: ${cell.reviews} lượt ôn, ${cell.learned} từ mới`}
                className={cx('aspect-square w-full rounded-[4px] transition-colors', heatColor(cell.level))}
              />
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
            <span>12 tuần trước</span>
            <span>Tuần này</span>
          </div>
        </section>

        <section className={panel}>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--ink-primary)]">
            <CalendarClock className="h-4 w-4 text-[var(--accent-teal-ink)]" />
            Dự báo thẻ đến hạn 7 ngày tới
          </h2>
          <div className="mt-4 grid grid-cols-7 gap-2">
            {forecast.map(day => (
              <div key={day.key} className="flex flex-col items-center gap-1.5">
                <div className="flex h-24 w-full flex-col items-center justify-end gap-1">
                  <span className="font-mono-ipa text-[10px] font-semibold text-[var(--ink-muted)]">
                    {day.due || ''}
                  </span>
                  <div
                    className={cx(
                      'w-full rounded-t-lg transition-all',
                      day.due ? 'bg-[var(--accent-teal)]' : 'bg-[var(--bg-subtle)]',
                    )}
                    style={{ height: day.due ? `${Math.max(12, (day.due / maxForecast) * 78)}%` : '4px' }}
                  />
                </div>
                <span className="whitespace-nowrap text-[10px] font-medium text-[var(--ink-muted)]">{day.label}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* CEFR Breakdown */}
      {cefrStats.length > 0 && (
        <section className={panel}>
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--ink-primary)]">
              <Users className="h-4 w-4 text-[var(--accent-teal-ink)]" />
              Độ phủ từ vựng theo khung CEFR (trong các bộ đã nạp)
            </h2>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {cefrStats.map(row => (
              <div
                key={row.level}
                className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <CefrBadge level={row.level} />
                  <span className="font-mono-ipa text-[var(--ink-muted)]">
                    <b className="text-[var(--ink-primary)]">{row.learned}</b>/{row.total} đã gặp · {row.mastered} thuộc
                  </span>
                </div>
                <ProgressBar
                  value={row.learned}
                  max={row.total}
                  tone={row.level === 'C1' || row.level === 'C2' ? 'amber' : 'teal'}
                  className="mt-2.5"
                />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
