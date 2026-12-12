import { Download, Monitor, Moon, Sun, Trash2, Upload, Volume2, VolumeX } from 'lucide-react'
import { useState } from 'react'
import { AccountPanel } from '../components/AccountPanel'
import { btn, cx, field, fieldLabel, PageTitle, panel } from '../components/ui'
import { pickVoice, playWord, speechSupported } from '../lib/audio'
import { dayKey } from '../lib/srs'
import { useStore } from '../store'
import { useSync } from '../sync'
import { TRACK_LABEL, type Accent, type Direction, type ThemeMode, type Track } from '../types'

export function Settings() {
  const {
    profiles,
    profile,
    switchProfile,
    updateProfile,
    addProfile,
    removeProfile,
    exportData,
    importData,
    resetProgress,
  } = useStore()
  const { user } = useSync()
  const [newName, setNewName] = useState('')
  const [newTrack, setNewTrack] = useState<Track>('basic')
  const [msg, setMsg] = useState('')
  const voice = pickVoice(profile.accent)

  function download() {
    const blob = new Blob([exportData()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `lexicraft-backup-${dayKey()}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMsg('Đã tải file sao lưu JSON.')
  }

  async function onFile(file: File | undefined) {
    if (!file) return
    if (!confirm('Nhập file sẽ THAY THẾ toàn bộ dữ liệu hiện có trên trình duyệt này. Tiếp tục?')) return
    try {
      importData(await file.text())
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Không đọc được file.')
    }
  }

  const themes: { id: ThemeMode; label: string; Icon: typeof Sun }[] = [
    { id: 'light', label: 'Sáng', Icon: Sun },
    { id: 'dark', label: 'Tối', Icon: Moon },
    { id: 'system', label: 'Theo máy', Icon: Monitor },
  ]

  return (
    <div className="space-y-5">
      <PageTitle sub="Tuỳ chỉnh giao diện, giọng đọc, thông số thuật toán FSRS và đồng bộ tài khoản.">
        Cài đặt
      </PageTitle>

      <AccountPanel />

      {/* Personal preferences */}
      <section className={cx(panel, 'space-y-5')}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">Tùy chọn học tập</h2>
          {!user && profiles.length > 1 && (
            <div className="flex flex-wrap gap-1.5">
              {profiles.map(p => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => switchProfile(p.id)}
                  className={cx(
                    'rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer',
                    p.id === profile.id
                      ? 'border-[var(--accent-teal)] bg-[var(--accent-teal-soft)] text-[var(--accent-teal-ink)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-muted)]',
                  )}
                >
                  {p.name || 'Khách'} · {TRACK_LABEL[p.track]}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Theme & Sound FX */}
        <div className="grid gap-4 border-b border-[var(--border-hairline)] pb-4 sm:grid-cols-2">
          <div>
            <span className={fieldLabel}>Giao diện</span>
            <div className="grid grid-cols-3 gap-1.5">
              {themes.map(t => {
                const Icon = t.Icon
                const active = (profile.theme ?? 'light') === t.id
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => updateProfile({ theme: t.id })}
                    className={cx(
                      'inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition cursor-pointer',
                      active
                        ? 'border-[var(--accent-teal)] bg-[var(--accent-teal-soft)] text-[var(--accent-teal-ink)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-muted)]',
                    )}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="whitespace-nowrap">{t.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <span className={fieldLabel}>Âm thanh xúc giác</span>
            <button
              type="button"
              onClick={() => updateProfile({ soundFx: profile.soundFx === false })}
              className={cx(btn.secondary, 'w-full justify-between py-2 text-xs')}
            >
              <span className="inline-flex items-center gap-2">
                {profile.soundFx === false ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-[var(--accent-teal-ink)]" />}
                {profile.soundFx === false ? 'Đang tắt hiệu ứng âm thanh' : 'Đang bật tiếng lật thẻ & đáp án'}
              </span>
              <span className="font-mono-ipa text-[var(--accent-teal-ink)]">
                {profile.soundFx === false ? 'OFF' : 'ON'}
              </span>
            </button>
          </div>
        </div>

        {/* Learning parameters */}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={fieldLabel}>Tên hiển thị</span>
            <input className={field} value={profile.name} onChange={e => updateProfile({ name: e.target.value })} />
          </label>
          <label className="block">
            <span className={fieldLabel}>Lộ trình mặc định</span>
            <select
              className={field}
              value={profile.track}
              onChange={e => updateProfile({ track: e.target.value as Track })}
            >
              <option value="ielts">IELTS 7.0–8.0 (B2 → C2)</option>
              <option value="basic">Giao tiếp Mỹ (A1–B1)</option>
            </select>
          </label>
          <label className="block">
            <span className={fieldLabel}>Giọng phát âm ưu tiên</span>
            <select
              className={field}
              value={profile.accent}
              onChange={e => updateProfile({ accent: e.target.value as Accent })}
            >
              <option value="en-US">Anh-Mỹ (en-US)</option>
              <option value="en-GB">Anh-Anh (en-GB)</option>
            </select>
          </label>
          <label className="block">
            <span className={fieldLabel}>Mục tiêu ghi nhớ FSRS</span>
            <select
              className={field}
              value={String(profile.retention ?? 0.9)}
              onChange={e => updateProfile({ retention: Number(e.target.value) })}
            >
              <option value="0.85">85% (ôn nhẹ, ít thẻ hơn)</option>
              <option value="0.9">90% (khuyên dùng — cân bằng nhất)</option>
              <option value="0.95">95% (ôn kỹ cho kỳ thi gấp)</option>
            </select>
          </label>
          <label className="block">
            <span className={fieldLabel}>Từ mới mỗi ngày</span>
            <input
              type="number"
              min={1}
              max={100}
              className={field}
              value={profile.newPerDay}
              onChange={e => updateProfile({ newPerDay: Math.max(1, Math.min(100, Number(e.target.value) || 1)) })}
            />
          </label>
          <label className="block">
            <span className={fieldLabel}>Chiều thẻ mặc định</span>
            <select
              className={field}
              value={profile.direction}
              onChange={e => updateProfile({ direction: e.target.value as Direction })}
            >
              <option value="en-vi">Anh → Việt (nhận biết từ)</option>
              <option value="vi-en">Việt → Anh (luyện phản xạ nhớ từ)</option>
            </select>
          </label>
        </div>

        <div className="space-y-3 border-t border-[var(--border-hairline)] pt-4">
          <div>
            <span className={fieldLabel}>Tốc độ đọc: {(profile.rate ?? 0.9).toFixed(2)}×</span>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0.5}
                max={1.3}
                step={0.05}
                value={profile.rate}
                onChange={e => updateProfile({ rate: Number(e.target.value) })}
                className="flex-1 accent-[var(--accent-teal)]"
              />
              <button
                type="button"
                className={btn.secondary}
                onClick={() => void playWord('Hello! Nice to meet you.', { accent: profile.accent, rate: profile.rate })}
              >
                <Volume2 className="h-4 w-4" /> Thử giọng
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-[var(--ink-secondary)]">
            <input
              type="checkbox"
              checked={profile.autoSpeak}
              onChange={e => updateProfile({ autoSpeak: e.target.checked })}
              className="h-4 w-4 accent-[var(--accent-teal)]"
            />
            Tự phát âm khi hiện thẻ mới
          </label>

          <p className="text-xs text-[var(--ink-muted)]">
            {speechSupported
              ? `Phát âm ưu tiên file .mp3 bản xứ từ từ điển, dự phòng giọng trình duyệt: ${voice?.name ?? 'mặc định'}.`
              : 'Đang dùng file .mp3 từ điển (trình duyệt không hỗ trợ Web Speech fallback).'}
          </p>
        </div>

        {!user && profiles.length > 1 && (
          <button
            type="button"
            className={btn.danger}
            onClick={() => {
              if (confirm(`Xoá hồ sơ cục bộ "${profile.name}"?`)) removeProfile(profile.id)
            }}
          >
            <Trash2 className="h-4 w-4" /> Xoá hồ sơ cục bộ này
          </button>
        )}
      </section>

      {/* Local multi-profile only shown when logged out */}
      {!user && (
        <section className={cx(panel, 'space-y-3')}>
          <h2 className="font-semibold">Thêm hồ sơ học cục bộ (khi chưa đăng nhập)</h2>
          <div className="flex flex-wrap gap-2">
            <input
              className={cx(field, 'max-w-[220px]')}
              placeholder="Tên, vd: Bé Na"
              value={newName}
              onChange={e => setNewName(e.target.value)}
            />
            <select
              className={cx(field, 'max-w-[200px]')}
              value={newTrack}
              onChange={e => setNewTrack(e.target.value as Track)}
            >
              <option value="basic">Giao tiếp Mỹ (A1–B1)</option>
              <option value="ielts">IELTS 7.0–8.0</option>
            </select>
            <button
              type="button"
              className={btn.primary}
              disabled={!newName.trim()}
              onClick={() => {
                addProfile(newName.trim(), newTrack)
                setNewName('')
              }}
            >
              Thêm
            </button>
          </div>
        </section>
      )}

      {/* Backup / Restore */}
      <section className={cx(panel, 'space-y-3')}>
        <h2 className="font-semibold">Sao lưu & khôi phục dữ liệu (.json)</h2>
        <p className="text-xs text-[var(--ink-muted)]">
          Tải toàn bộ tiến độ FSRS, bộ từ tự tạo và ghi chú về file `.json` để lưu trữ an toàn.
        </p>
        <div className="flex flex-wrap items-center gap-2.5">
          <button type="button" className={btn.secondary} onClick={download}>
            <Download className="h-4 w-4" /> Tải file sao lưu
          </button>
          <label className={cx(btn.secondary, 'cursor-pointer')}>
            <Upload className="h-4 w-4" /> Mở file sao lưu
            <input type="file" accept="application/json,.json" className="hidden" onChange={e => onFile(e.target.files?.[0])} />
          </label>
          {msg && <span className="text-xs font-medium text-[var(--accent-teal-ink)]">{msg}</span>}
        </div>
      </section>

      {/* Reset progress */}
      <section className={cx(panel, 'space-y-3')}>
        <h2 className="font-semibold">Đặt lại tiến độ</h2>
        <p className="text-xs text-[var(--ink-muted)]">
          Xoá lịch sử ôn tập của "{profile.name}". Các bộ từ tự thêm vẫn được giữ nguyên.
        </p>
        <button
          type="button"
          className={btn.danger}
          onClick={() => {
            if (confirm(`Xoá toàn bộ tiến độ học của "${profile.name}"? Không thể hoàn tác.`)) resetProgress()
          }}
        >
          <Trash2 className="h-4 w-4" /> Xoá tiến độ
        </button>
      </section>
    </div>
  )
}
