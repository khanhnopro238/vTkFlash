import { AlertTriangle, CheckCircle2, Cloud, CloudOff, GraduationCap, RefreshCw, UserCheck } from 'lucide-react'
import { useState } from 'react'
import { useSync } from '../sync'
import { btn, cx, field, fieldLabel, panel } from './ui'

const timeLabel = (t: number) => new Date(t).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })

export function SyncStatusText() {
  const { status, lastSync, error } = useSync()
  if (status === 'syncing') return <span className="text-[var(--ink-muted)]">Đang đồng bộ…</span>
  if (status === 'error')
    return (
      <span className="inline-flex items-center gap-1 text-[var(--accent-rose-ink)]">
        <AlertTriangle className="h-3.5 w-3.5" /> {error}
      </span>
    )
  if (status === 'synced' && lastSync)
    return (
      <span className="inline-flex items-center gap-1 text-[var(--accent-emerald-ink)]">
        <CheckCircle2 className="h-3.5 w-3.5" /> Đã đồng bộ lúc {timeLabel(lastSync)}
      </span>
    )
  return null
}

export function AccountPanel() {
  const { configured, schemaReady, user, role, signIn, signUp, signOut, syncNow, status } = useSync()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ text: string; ok?: boolean } | null>(null)

  if (!configured) {
    return (
      <section className={cx(panel, 'space-y-2')}>
        <h2 className="flex items-center gap-2 font-semibold">
          <CloudOff className="h-5 w-5 text-[var(--ink-muted)]" />
          Tài khoản & đồng bộ Supabase
        </h2>
        <p className="text-sm text-[var(--ink-muted)]">
          Chưa phát hiện biến môi trường Supabase, dữ liệu hiện đang lưu cục bộ trên trình duyệt này. Khi triển khai lên Vercel đã nối Supabase, bạn sẽ đăng nhập được ở đây.
        </p>
      </section>
    )
  }

  if (user) {
    return (
      <section className={cx(panel, 'space-y-3')}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-semibold">
            <Cloud className="h-5 w-5 text-[var(--accent-teal-ink)]" />
            Tài khoản & đồng bộ
          </h2>
          <span
            className={cx(
              'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold',
              role === 'teacher'
                ? 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber-ink)]'
                : 'bg-[var(--accent-teal-soft)] text-[var(--accent-teal-ink)]',
            )}
          >
            {role === 'teacher' ? (
              <>
                <GraduationCap className="h-3.5 w-3.5" /> Giáo viên
              </>
            ) : (
              <>
                <UserCheck className="h-3.5 w-3.5" /> Học sinh
              </>
            )}
          </span>
        </div>

        <p className="text-sm text-[var(--ink-secondary)]">
          Đang đăng nhập: <b className="text-[var(--ink-primary)]">{user.email}</b>
        </p>
        <p className="text-sm">
          <SyncStatusText />
        </p>

        {!schemaReady && (
          <div className="rounded-xl border border-[var(--accent-amber)]/30 bg-[var(--accent-amber-soft)] p-3 text-xs text-[var(--accent-amber-ink)]">
            <b>Cần cập nhật SQL Supabase:</b> Bảng <code>user_profiles</code> và <code>shared_decks</code> chưa được tạo. Hãy mở Supabase → SQL Editor → chạy file <code>supabase/schema.sql</code> mới để bật phân quyền Giáo viên / Học sinh và giao bài tập.
          </div>
        )}

        <p className="text-xs text-[var(--ink-muted)]">
          Mỗi người đăng nhập bằng email riêng. Tiến độ FSRS, bộ từ tự tạo và ghi chú tự động đồng bộ qua mọi thiết bị.
        </p>

        <div className="flex flex-wrap gap-2">
          <button type="button" className={btn.secondary} onClick={syncNow} disabled={status === 'syncing'}>
            <RefreshCw className={cx('h-4 w-4', status === 'syncing' && 'animate-spin')} /> Đồng bộ ngay
          </button>
          <button
            type="button"
            className={btn.ghost}
            onClick={async () => {
              if (!confirm('Đăng xuất? Dữ liệu đã lưu trên mạng; máy này sẽ trở về chế độ khách.')) return
              setBusy(true)
              await signOut()
              setBusy(false)
            }}
            disabled={busy}
          >
            Đăng xuất
          </button>
        </div>
      </section>
    )
  }

  async function run(kind: 'in' | 'up') {
    if (!email.trim() || password.length < 6) {
      setMsg({ text: 'Nhập email và mật khẩu (ít nhất 6 ký tự).' })
      return
    }
    setBusy(true)
    setMsg(null)
    if (kind === 'in') {
      const err = await signIn(email, password)
      if (err) setMsg({ text: err })
    } else {
      const r = await signUp(email, password)
      if (r.error) setMsg({ text: r.error })
      else if (r.needsConfirm)
        setMsg({ text: 'Đã tạo tài khoản. Mở email và bấm link xác nhận, rồi quay lại đăng nhập.', ok: true })
    }
    setBusy(false)
  }

  return (
    <section className={cx(panel, 'space-y-3')}>
      <h2 className="flex items-center gap-2 font-semibold">
        <Cloud className="h-5 w-5 text-[var(--accent-teal-ink)]" />
        Đăng nhập để đồng bộ & nhận bài học
      </h2>
      <p className="text-sm text-[var(--ink-muted)]">
        Mỗi người (giáo viên / học sinh) dùng một tài khoản riêng. Tiến độ hiện có trên máy này sẽ được giữ lại và tải lên.
      </p>
      <form
        className="space-y-3"
        onSubmit={e => {
          e.preventDefault()
          void run('in')
        }}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className={fieldLabel}>Email</span>
            <input
              type="email"
              autoComplete="email"
              className={field}
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="ban@gmail.com"
            />
          </label>
          <label className="block">
            <span className={fieldLabel}>Mật khẩu</span>
            <input
              type="password"
              autoComplete="current-password"
              className={field}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Ít nhất 6 ký tự"
            />
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="submit" className={btn.primary} disabled={busy}>
            {busy ? 'Đang xử lý…' : 'Đăng nhập'}
          </button>
          <button type="button" className={btn.secondary} disabled={busy} onClick={() => void run('up')}>
            Tạo tài khoản mới
          </button>
        </div>
        {msg && (
          <p className={cx('text-sm', msg.ok ? 'text-[var(--accent-emerald-ink)]' : 'text-[var(--accent-rose-ink)]')}>
            {msg.text}
          </p>
        )}
      </form>
    </section>
  )
}
