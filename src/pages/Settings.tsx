import { useState } from 'react'
import { btn, cx, field, fieldLabel, PageTitle, panel } from '../components/ui'
import { pickVoice, speak, speechSupported } from '../lib/speech'
import { dayKey } from '../lib/srs'
import { useStore } from '../store'
import { TRACK_LABEL, type Accent, type Direction, type Track } from '../types'

export function Settings() {
  const { profiles, profile, switchProfile, updateProfile, addProfile, removeProfile, exportData, importData, resetProgress } =
    useStore()
  const [newName, setNewName] = useState('')
  const [newTrack, setNewTrack] = useState<Track>('basic')
  const [msg, setMsg] = useState('')
  const voice = pickVoice(profile.accent)

  function download() {
    const blob = new Blob([exportData()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tu-vung-sao-luu-${dayKey()}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMsg('Đã tải file sao lưu.')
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

  return (
    <div className="space-y-5">
      <PageTitle sub="Mỗi người học có tiến độ và cài đặt riêng.">Cài đặt</PageTitle>

      <section className={cx(panel, 'space-y-4')}>
        <h2 className="font-semibold">Người học</h2>
        <div className="flex flex-wrap gap-2">
          {profiles.map(p => (
            <button
              key={p.id}
              type="button"
              onClick={() => switchProfile(p.id)}
              className={cx(
                'rounded-full px-4 py-1.5 text-sm font-semibold ring-1 transition',
                p.id === profile.id ? 'bg-indigo-600 text-white ring-indigo-600' : 'bg-white text-slate-600 ring-slate-200 hover:bg-slate-50',
              )}
            >
              {p.name || 'Chưa đặt tên'} · {TRACK_LABEL[p.track]}
            </button>
          ))}
        </div>

        <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
          <label className="block">
            <span className={fieldLabel}>Tên</span>
            <input className={field} value={profile.name} onChange={e => updateProfile({ name: e.target.value })} />
          </label>
          <label className="block">
            <span className={fieldLabel}>Lộ trình mặc định</span>
            <select className={field} value={profile.track} onChange={e => updateProfile({ track: e.target.value as Track })}>
              <option value="ielts">IELTS (B2 → C1)</option>
              <option value="basic">Giao tiếp (A1–A2)</option>
            </select>
          </label>
          <label className="block">
            <span className={fieldLabel}>Giọng đọc</span>
            <select className={field} value={profile.accent} onChange={e => updateProfile({ accent: e.target.value as Accent })}>
              <option value="en-GB">Anh-Anh (en-GB)</option>
              <option value="en-US">Anh-Mỹ (en-US)</option>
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
            <span className={fieldLabel}>Chiều thẻ khi học</span>
            <select
              className={field}
              value={profile.direction}
              onChange={e => updateProfile({ direction: e.target.value as Direction })}
            >
              <option value="en-vi">Anh → Việt (nhận biết từ)</option>
              <option value="vi-en">Việt → Anh (luyện nói, nhớ chủ động)</option>
            </select>
          </label>
          <div>
            <span className={fieldLabel}>Tốc độ đọc: {profile.rate.toFixed(2)}×</span>
            <div className="flex items-center gap-2">
              <input
                type="range"
                min={0.5}
                max={1.3}
                step={0.05}
                value={profile.rate}
                onChange={e => updateProfile({ rate: Number(e.target.value) })}
                className="flex-1 accent-indigo-600"
              />
              <button
                type="button"
                className={btn.secondary}
                onClick={() => speak('Hello! Nice to meet you.', profile.accent, profile.rate)}
              >
                🔊 Thử
              </button>
            </div>
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={profile.autoSpeak}
            onChange={e => updateProfile({ autoSpeak: e.target.checked })}
            className="h-4 w-4 accent-indigo-600"
          />
          Tự đọc phát âm khi hiện thẻ
        </label>
        <p className="text-xs text-slate-400">
          {speechSupported
            ? `Giọng đang dùng: ${voice?.name ?? 'mặc định của trình duyệt'}. Giọng hay nhất có trên Microsoft Edge (Natural) hoặc Chrome (Google).`
            : 'Trình duyệt này không hỗ trợ đọc phát âm.'}
        </p>
        {profiles.length > 1 && (
          <button
            type="button"
            className={btn.danger}
            onClick={() => {
              if (confirm(`Xoá người học "${profile.name}" cùng toàn bộ tiến độ?`)) removeProfile(profile.id)
            }}
          >
            Xoá người học này
          </button>
        )}
      </section>

      <section className={cx(panel, 'space-y-3')}>
        <h2 className="font-semibold">Thêm người học</h2>
        <div className="flex flex-wrap gap-2">
          <input
            className={cx(field, 'max-w-[220px]')}
            placeholder="Tên, vd: Bé Na"
            value={newName}
            onChange={e => setNewName(e.target.value)}
          />
          <select className={cx(field, 'max-w-[180px]')} value={newTrack} onChange={e => setNewTrack(e.target.value as Track)}>
            <option value="basic">Giao tiếp (A1–A2)</option>
            <option value="ielts">IELTS (B2 → C1)</option>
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

      <section className={cx(panel, 'space-y-3')}>
        <h2 className="font-semibold">Sao lưu & chuyển máy</h2>
        <p className="text-sm text-slate-500">
          Dữ liệu (tiến độ, từ tự thêm) được lưu ngay trong trình duyệt này, không cần tài khoản. Hãy tải file sao lưu định kỳ.
          Muốn học tiếp trên máy khác thì mở file đó ở máy kia.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={btn.secondary} onClick={download}>
            ⬇️ Tải file sao lưu
          </button>
          <label className={cx(btn.secondary, 'cursor-pointer')}>
            ⬆️ Mở file sao lưu
            <input type="file" accept="application/json,.json" className="hidden" onChange={e => onFile(e.target.files?.[0])} />
          </label>
          {msg && <span className="text-sm text-slate-600">{msg}</span>}
        </div>
      </section>

      <section className={cx(panel, 'space-y-3')}>
        <h2 className="font-semibold">Đặt lại</h2>
        <p className="text-sm text-slate-500">Xoá toàn bộ tiến độ học của "{profile.name}". Từ tự thêm vẫn được giữ.</p>
        <button
          type="button"
          className={btn.danger}
          onClick={() => {
            if (confirm(`Xoá toàn bộ tiến độ của "${profile.name}"? Không thể hoàn tác.`)) resetProgress()
          }}
        >
          Xoá tiến độ
        </button>
      </section>
    </div>
  )
}
