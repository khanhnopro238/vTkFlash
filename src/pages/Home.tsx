import { useMemo } from 'react'
import { btn, cx, panel, ProgressBar } from '../components/ui'
import { dayKey, statusOf } from '../lib/srs'
import { dueCards, lastDays, newLeftToday, streak, unseenCards } from '../lib/stats'
import { useStore } from '../store'
import { useSync } from '../sync'
import { TRACK_LABEL, type Track } from '../types'

const TIPS: Record<Track, string[]> = {
  ielts: [
    'Gặp từ lạ khi làm đề Cambridge? Lưu ngay ở "Thêm từ" (có tra phiên âm tự động), từ đó sẽ vào lịch ôn.',
    'Luyện "Nghe & viết" mỗi ngày với bộ Listening: sai chính tả là mất điểm dù nghe đúng.',
    'Đề Reading hay paraphrase. Khi ôn, đọc kỹ phần "Đồng nghĩa" và làm bài kiểm tra Đồng nghĩa.',
  ],
  basic: [
    'Trong buổi dạy: mở "Trình chiếu" để giới thiệu từ, rồi cho học sinh luyện mẫu câu hỏi–đáp.',
    'Chọn chiều thẻ "Việt → Anh" trong Cài đặt để học sinh luyện phản xạ nói.',
    'Cuối buổi làm 10 câu "Chọn nghĩa" hoặc "Nghe & viết" để xem học sinh nhớ được bao nhiêu.',
  ],
}

function Stat({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</div>
      <div className="mt-1 text-2xl font-bold tabular-nums">{value}</div>
      {hint && <div className="text-xs text-slate-400">{hint}</div>}
    </div>
  )
}

export function Home() {
  const { profile, progress, log, decks } = useStore()
  const { configured, user } = useSync()
  const allCards = useMemo(() => decks.flatMap(d => d.cards), [decks])
  const focus = decks.find(d => d.id === profile.lastDeck) ?? decks.find(d => d.track === profile.track) ?? decks[0]

  const due = dueCards(allCards, progress).length
  const focusUnseen = unseenCards(focus.cards, progress).length
  const focusSeen = focus.cards.length - focusUnseen
  const newToday = Math.min(newLeftToday(profile, log), focusUnseen)
  const known = allCards.filter(c => progress[c.id])
  const mastered = known.filter(c => statusOf(progress[c.id]) === 'mastered').length
  const today = log[dayKey()] ?? { reviews: 0, learned: 0 }
  const days = lastDays(log, 14)
  const maxDay = Math.max(1, ...days.map(d => d.reviews))
  const total = due + newToday

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-slate-500">
          {TRACK_LABEL[profile.track]} · {profile.track === 'ielts' ? 'Mục tiêu IELTS 7.0+' : 'Giao tiếp tiếng Anh Mỹ A1–A2'}
        </p>
        <h1 className="text-2xl font-bold tracking-tight">Chào {profile.name || 'bạn'}! 👋</h1>
      </div>

      <section className="rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-600 p-6 text-white shadow-lg shadow-indigo-200">
        {total > 0 ? (
          <>
            <p className="text-sm font-medium text-indigo-100">Bài học hôm nay</p>
            <div className="mt-2 flex items-end gap-8">
              <div>
                <div className="text-4xl font-bold tabular-nums">{due}</div>
                <div className="text-sm text-indigo-100">thẻ cần ôn</div>
              </div>
              <div>
                <div className="text-4xl font-bold tabular-nums">{newToday}</div>
                <div className="text-sm text-indigo-100">từ mới</div>
              </div>
            </div>
            <a
              href="#/study"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50 active:scale-[.98]"
            >
              Bắt đầu học →
            </a>
          </>
        ) : (
          <>
            <p className="text-2xl font-bold">Xong bài hôm nay! 🎉</p>
            <p className="mt-1 text-indigo-100">
              Bạn đã ôn {today.reviews} lượt. Quay lại vào ngày mai để ôn đúng lịch, hoặc học thêm ngay bây giờ.
            </p>
            <a
              href={`#/study?deck=${focus.id}&more=1`}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
            >
              Học thêm 10 từ
            </a>
          </>
        )}
      </section>

      {configured && !user && (
        <a
          href="#/settings"
          className="flex items-center gap-3 rounded-2xl bg-sky-50 p-4 text-sm text-sky-900 ring-1 ring-sky-200 transition hover:bg-sky-100"
        >
          <span className="text-2xl">☁️</span>
          <span className="flex-1">
            <b>Đăng nhập để lưu tiến độ lên mạng</b> và học tiếp trên điện thoại hoặc máy khác.
          </span>
          <span className="font-semibold">Đăng nhập →</span>
        </a>
      )}

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Chuỗi ngày" value={`${streak(log)} 🔥`} hint="ngày liên tục" />
        <Stat label="Hôm nay" value={today.reviews} hint={`lượt ôn · ${today.learned} từ mới`} />
        <Stat label="Đã học" value={known.length} hint="từ đã gặp" />
        <Stat label="Thuộc lòng" value={mastered} hint="nhớ ≥ 21 ngày" />
      </section>

      <section className={panel}>
        <div className="flex items-center gap-3">
          <span className="text-3xl">{focus.icon}</span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Đang học bộ</p>
            <p className="truncate font-semibold">{focus.title}</p>
          </div>
          <a href="#/decks" className={btn.ghost}>
            Đổi bộ
          </a>
        </div>
        <ProgressBar value={focusSeen} max={focus.cards.length} className="mt-4" />
        <p className="mt-2 text-xs text-slate-500">
          {focusSeen}/{focus.cards.length} từ đã học
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <a href={`#/deck/${focus.id}`} className={btn.secondary}>
            Xem danh sách từ
          </a>
          <a
            href={`#/quiz?deck=${focus.id}&mode=${profile.track === 'ielts' ? 'listen' : 'meaning'}`}
            className={btn.secondary}
          >
            Kiểm tra nhanh
          </a>
          {profile.track === 'basic' && (
            <a href={`#/present?deck=${focus.id}`} className={btn.secondary}>
              🖥️ Trình chiếu
            </a>
          )}
        </div>
      </section>

      <section className={panel}>
        <h2 className="text-sm font-semibold text-slate-700">Hoạt động 14 ngày qua</h2>
        <div className="mt-4 flex h-28 items-end gap-1.5">
          {days.map(d => (
            <div key={d.key} className="flex h-full flex-1 flex-col justify-end" title={`${d.label}: ${d.reviews} lượt`}>
              <div
                className={cx('w-full rounded-t-md', d.reviews ? 'bg-indigo-500' : 'bg-slate-100')}
                style={{ height: d.reviews ? `${Math.max(6, (d.reviews / maxDay) * 100)}%` : '4px' }}
              />
            </div>
          ))}
        </div>
        <div className="mt-1 flex justify-between text-[11px] text-slate-400">
          <span>{days[0].label}</span>
          <span>Hôm nay</span>
        </div>
      </section>

      <section className="rounded-2xl bg-amber-50 p-5 ring-1 ring-amber-200">
        <h2 className="text-sm font-semibold text-amber-900">💡 Mẹo học</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-amber-900/80">
          {TIPS[profile.track].map(t => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>
    </div>
  )
}
