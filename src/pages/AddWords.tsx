import { useState } from 'react'
import { btn, cx, dictionaryUrl, field, fieldLabel, PageTitle, panel, SpeakButton } from '../components/ui'
import { slug } from '../data/parse'
import { lookupWord } from '../lib/dictionary'
import { CUSTOM_DECKS, useStore } from '../store'
import type { Card, Track } from '../types'

const EMPTY = { word: '', ipa: '', pos: '', meaning: '', example: '', synonyms: '', emoji: '' }
type Form = typeof EMPTY

function toCard(f: Form, track: Track): Card {
  const deckId = CUSTOM_DECKS[track].id
  return {
    id: `${deckId}:${slug(f.word)}`,
    deckId,
    word: f.word.trim(),
    ipa: f.ipa.trim().replace(/^\/|\/$/g, ''),
    pos: f.pos.trim(),
    meaning: f.meaning.trim(),
    example: f.example.trim(),
    synonyms: f.synonyms
      .split(',')
      .map(s => s.trim())
      .filter(Boolean),
    emoji: f.emoji.trim(),
  }
}

/** Hỗ trợ: "từ | nghĩa | ví dụ", tab (copy từ Excel/Quizlet), "từ - nghĩa", "từ: nghĩa". */
function splitLine(line: string): string[] {
  if (line.includes('\t')) return line.split('\t')
  if (line.includes('|')) return line.split('|')
  const m = line.match(/^(.+?)\s+[-–—=]\s+(.+)$/) ?? line.match(/^([^:]+?)\s*:\s*(.+)$/)
  return m ? [m[1], m[2]] : [line]
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

function TextField({
  label,
  value,
  onChange,
  placeholder,
  required,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  required?: boolean
}) {
  return (
    <label className="block">
      <span className={fieldLabel}>
        {label}
        {required && <span className="text-rose-500"> *</span>}
      </span>
      <input className={field} value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} />
    </label>
  )
}

export function AddWords() {
  const { profile, customCards, addCustomCards, removeCustomCard } = useStore()
  const [track, setTrack] = useState<Track>(profile.track)
  const [form, setForm] = useState<Form>(EMPTY)
  const [definition, setDefinition] = useState('')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const [bulk, setBulk] = useState('')
  const [autoFill, setAutoFill] = useState(true)
  const [bulkNote, setBulkNote] = useState('')
  const deckMeta = CUSTOM_DECKS[track]
  const mine = customCards.filter(c => c.deckId === deckMeta.id)
  const update = (k: keyof Form) => (v: string) => setForm(f => ({ ...f, [k]: v }))

  async function lookup() {
    if (!form.word.trim()) return
    setBusy(true)
    setNote('')
    const r = await lookupWord(form.word)
    setBusy(false)
    if (!r) {
      setNote('Không tìm thấy từ này trong từ điển (cụm từ dài thường không có). Bạn có thể nhập tay.')
      return
    }
    setDefinition(r.definition)
    setForm(f => ({
      ...f,
      ipa: f.ipa || r.ipa,
      pos: f.pos || r.pos,
      example: f.example || r.example,
      synonyms: f.synonyms || (track === 'ielts' ? r.synonyms.join(', ') : ''),
    }))
  }

  function saveOne() {
    if (!form.word.trim() || !form.meaning.trim()) {
      setNote('Cần nhập từ và nghĩa tiếng Việt.')
      return
    }
    addCustomCards([toCard(form, track)])
    setNote(`Đã lưu "${form.word.trim()}" vào bộ ${deckMeta.title}.`)
    setForm(EMPTY)
    setDefinition('')
  }

  async function importBulk() {
    const lines = bulk
      .split('\n')
      .map(l => l.trim())
      .filter(Boolean)
    if (!lines.length) return
    setBusy(true)
    const cards: Card[] = []
    for (let n = 0; n < lines.length; n++) {
      const [word = '', meaning = '', example = ''] = splitLine(lines[n]).map(s => s.trim())
      if (!word) continue
      const f: Form = { ...EMPTY, word, meaning, example }
      if (autoFill) {
        setBulkNote(`Đang tra ${n + 1}/${lines.length}: ${word}…`)
        const r = await lookupWord(word)
        if (r) {
          f.ipa = r.ipa
          f.pos = r.pos
          f.example = f.example || r.example
          if (track === 'ielts') f.synonyms = r.synonyms.join(', ')
          if (!f.meaning) f.meaning = r.definition
        }
        await sleep(120)
      }
      if (!f.meaning) f.meaning = '(chưa có nghĩa)'
      cards.push(toCard(f, track))
    }
    addCustomCards(cards)
    setBusy(false)
    setBulk('')
    setBulkNote(`Đã thêm ${cards.length} từ vào bộ ${deckMeta.title}.`)
  }

  return (
    <div className="space-y-5">
      <PageTitle sub="Lưu từ mới gặp khi luyện đề, hoặc soạn từ cho buổi dạy. Từ sẽ vào bộ riêng và được đưa vào lịch ôn.">
        Thêm từ của bạn
      </PageTitle>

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
            {CUSTOM_DECKS[t].title}
          </button>
        ))}
      </div>

      <form
        className={cx(panel, 'space-y-3')}
        onSubmit={e => {
          e.preventDefault()
          saveOne()
        }}
      >
        <h2 className="font-semibold">Thêm từng từ</h2>
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <TextField label="Từ / cụm từ" value={form.word} onChange={update('word')} placeholder="vd: mitigate" required />
          </div>
          <button type="button" onClick={lookup} disabled={busy || !form.word.trim()} className={btn.secondary}>
            {busy ? 'Đang tra…' : '🔍 Tra tự động'}
          </button>
        </div>
        {definition && (
          <p className="rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-600">
            <span className="font-semibold">Định nghĩa (EN):</span> {definition}
          </p>
        )}
        <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
          <TextField label="Phiên âm" value={form.ipa} onChange={update('ipa')} placeholder="ˈmɪt.ɪ.ɡeɪt" />
          <TextField label="Loại từ" value={form.pos} onChange={update('pos')} placeholder="v / n / adj" />
        </div>
        <TextField label="Nghĩa tiếng Việt" value={form.meaning} onChange={update('meaning')} placeholder="giảm nhẹ" required />
        <TextField label="Câu ví dụ" value={form.example} onChange={update('example')} placeholder="Trees help mitigate climate change." />
        {track === 'ielts' ? (
          <TextField
            label="Từ đồng nghĩa (cách nhau dấu phẩy)"
            value={form.synonyms}
            onChange={update('synonyms')}
            placeholder="reduce, alleviate, lessen"
          />
        ) : (
          <TextField label="Emoji minh hoạ" value={form.emoji} onChange={update('emoji')} placeholder="🍎" />
        )}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button type="submit" className={btn.primary}>
            Lưu từ
          </button>
          {form.word.trim() && (
            <a
              href={dictionaryUrl(form.word.trim(), track)}
              target="_blank"
              rel="noreferrer"
              className="text-sm text-slate-500 underline hover:text-indigo-600"
            >
              Mở Cambridge ↗
            </a>
          )}
          {note && <span className="text-sm text-slate-600">{note}</span>}
        </div>
      </form>

      <div className={cx(panel, 'space-y-3')}>
        <h2 className="font-semibold">Nhập nhanh nhiều từ</h2>
        <p className="text-sm text-slate-500">
          Mỗi dòng một từ. Dạng <code className="rounded bg-slate-100 px-1">từ | nghĩa | ví dụ</code>, hoặc{' '}
          <code className="rounded bg-slate-100 px-1">từ - nghĩa</code>, hoặc dán thẳng từ Excel / Quizlet (cột cách nhau bằng tab).
        </p>
        <textarea
          className={cx(field, 'min-h-[140px] font-mono')}
          value={bulk}
          onChange={e => setBulk(e.target.value)}
          placeholder={'alleviate | làm giảm bớt\nscarce - khan hiếm\nubiquitous: có mặt khắp nơi'}
        />
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input type="checkbox" checked={autoFill} onChange={e => setAutoFill(e.target.checked)} className="h-4 w-4 accent-indigo-600" />
          Tự tra phiên âm, ví dụ{track === 'ielts' ? ', đồng nghĩa' : ''} (chậm hơn một chút)
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={importBulk} disabled={busy || !bulk.trim()} className={btn.primary}>
            Nhập {bulk.split('\n').filter(l => l.trim()).length || ''} từ
          </button>
          {bulkNote && <span className="text-sm text-slate-600">{bulkNote}</span>}
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center gap-3">
          <h2 className="text-sm font-semibold text-slate-700">
            {deckMeta.title} ({mine.length})
          </h2>
          {mine.length > 0 && (
            <a href={`#/deck/${deckMeta.id}`} className="ml-auto text-sm font-semibold text-indigo-600 hover:underline">
              Mở bộ để học →
            </a>
          )}
        </div>
        {mine.length === 0 ? (
          <p className="rounded-2xl bg-white p-6 text-center text-sm text-slate-400 ring-1 ring-slate-200">Chưa có từ nào.</p>
        ) : (
          <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200">
            {[...mine].reverse().map(c => (
              <li key={c.id} className="flex items-center gap-3 p-3">
                <SpeakButton text={c.word} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold">
                    {c.emoji && <span className="mr-1">{c.emoji}</span>}
                    {c.word} {c.ipa && <span className="text-sm font-normal text-slate-400">/{c.ipa}/</span>}
                  </div>
                  <div className="truncate text-sm text-slate-600">{c.meaning}</div>
                </div>
                <button
                  type="button"
                  onClick={() => removeCustomCard(c.id)}
                  className="rounded-lg px-2 py-1 text-sm text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  title="Xoá từ"
                >
                  Xoá
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
