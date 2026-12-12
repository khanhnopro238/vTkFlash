import { useState } from 'react'
import { useSync } from '../sync'
import { btn, cx, field, fieldLabel, panel } from './ui'

const timeLabel = (t: number) => new Date(t).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })

export function SyncStatusText() {
  const { status, lastSync, error } = useSync()
  if (status === 'syncing') return <span className="text-slate-500">Đang đồng bộ…</span>
  if (status === 'error') return <span className="text-rose-600">⚠️ {error}</span>
  if (status === 'synced' && lastSync) return <span className="text-emerald-600">✓ Đã đồng bộ lúc {timeLabel(lastSync)}</span>
  return null
}

export function AccountPanel() {
  const { configured, user, signIn, signUp, signOut, syncNow, status } = useSync()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ text: string; ok?: boolean } | null>(null)

  if (!configured) {
    return (
      <section className={cx(panel, 'space-y-2')}>
        <h2 className="font-semibold">☁️ Tài khoản & đồng bộ</h2>
        <p className="text-sm text-slate-500">
          Chưa kết nối Supabase, dữ liệu đang chỉ lưu trên trình duyệt này. Khi thêm biến môi trường Supabase (xem README), mục này
          sẽ cho phép đăng nhập để học tiếp trên máy khác.
        </p>
      </section>
    )
  }

  if (user) {
    return (
      <section className={cx(panel, 'space-y-3')}>
        <h2 className="font-semibold">☁️ Tài khoản & đồng bộ</h2>
        <p className="text-sm">
          Đang đăng nhập: <b>{user.email}</b>
        </p>
        <p className="text-sm">
          <SyncStatusText />
        </p>
        <p className="text-xs text-slate-500">
          Tiến độ, từ tự thêm và hồ sơ người học tự đồng bộ giữa mọi máy đăng nhập cùng tài khoản. Người học đang chọn thì riêng
          từng máy, nên bạn và học sinh có thể dùng chung một tài khoản.
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btn.secondary} onClick={syncNow} disabled={status === 'syncing'}>
            🔄 Đồng bộ ngay
          </button>
          <button
            type="button"
            className={btn.ghost}
            onClick={async () => {
              if (!confirm('Đăng xuất? Dữ liệu đã lưu trên mạng; máy này sẽ trở về trạng thái chưa đăng nhập.')) return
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
        setMsg({ text: 'Đã tạo tài khoản. Mở email và bấm link xác nhận, rồi quay lại đây đăng nhập.', ok: true })
    }
    setBusy(false)
  }

  return (
    <section className={cx(panel, 'space-y-3')}>
      <h2 className="font-semibold">☁️ Đăng nhập để đồng bộ</h2>
      <p className="text-sm text-slate-500">
        Lưu tiến độ lên mạng để học tiếp trên điện thoại hoặc máy khác. Tiến độ đang có trên máy này sẽ được giữ lại và tải lên.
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
            Tạo tài khoản
          </button>
        </div>
        {msg && <p className={cx('text-sm', msg.ok ? 'text-emerald-700' : 'text-rose-600')}>{msg.text}</p>}
      </form>
    </section>
  )
}
