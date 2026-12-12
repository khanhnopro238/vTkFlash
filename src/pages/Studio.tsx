import {
  AlertTriangle,
  Check,
  Flame,
  FolderPlus,
  GraduationCap,
  Plus,
  RefreshCw,
  Search,
  Send,
  Trash2,
  Users,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { DeckIcon } from '../components/Icons'
import {
  btn,
  CefrBadge,
  cx,
  dictionaryUrl,
  field,
  fieldLabel,
  IpaText,
  PageTitle,
  panel,
  SpeakButton,
} from '../components/ui'
import { useAppUI } from '../context/AppUIContext'
import { slug } from '../data/parse'
import { lookupFullWord } from '../lib/dictionary'
import { playCorrect } from '../lib/sfx'
import { CUSTOM_DECKS, useStore } from '../store'
import { useSync } from '../sync'
import { CEFR_ORDER, TRACK_LABEL, type Card, type CefrLevel, type Track } from '../types'

type StudioTab = 'words' | 'class'

const EMPTY_FORM = {
  word: '',
  ipa: '',
  ipaUs: '',
  ipaUk: '',
  audioUs: '',
  audioUk: '',
  pos: '',
  meaning: '',
  enDef: '',
  example: '',
  synonyms: '',
  collocations: '',
}

const DECK_ICONS: { id: string; label: string }[] = [
  { id: 'folder-heart', label: 'Bộ yêu thích' },
  { id: 'book-open', label: 'Sách từ vựng' },
  { id: 'brain', label: 'Học thuật' },
  { id: 'sparkles', label: 'Nổi bật' },
  { id: 'briefcase', label: 'Công việc' },
  { id: 'plane', label: 'Du lịch' },
  { id: 'headphones', label: 'Luyện nghe' },
  { id: 'award', label: 'Mục tiêu cao' },
]

function splitLine(line: string): string[] {
  if (line.includes('\t')) return line.split('\t')
  if (line.includes('|')) return line.split('|')
  const m = line.match(/^(.+?)\s+[-–—=]\s+(.+)$/) ?? line.match(/^([^:]+?)\s*:\s*(.+)$/)
  return m ? [m[1], m[2]] : [line]
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

export function Studio({ initialTab = 'words' }: { initialTab?: StudioTab }) {
  const {
    profile,
    customDecks,
    customCards,
    sharedDecks,
    createCustomDeck,
    deleteCustomDeck,
    addCustomCards,
    removeCustomCard,
  } = useStore()
  const { configured, schemaReady, user, role, students, refreshClass, saveSharedDeck, deleteSharedDeck } = useSync()
  const { openWord, openLookup } = useAppUI()

  const [tab, setTab] = useState<StudioTab>(initialTab)
  useEffect(() => {
    setTab(initialTab)
  }, [initialTab])

  // New custom deck form
  const [newDeckTitle, setNewDeckTitle] = useState('')
  const [newDeckDesc, setNewDeckDesc] = useState('')
  const [newDeckTrack, setNewDeckTrack] = useState<Track>(profile.track)
  const [newDeckLevel, setNewDeckLevel] = useState<CefrLevel>(profile.track === 'ielts' ? 'C1' : 'A2')
  const [newDeckIcon, setNewDeckIcon] = useState('folder-heart')

  // Target custom deck for adding words
  const defaultTargets = [
    ...customDecks.map(d => ({ id: d.id, title: d.title, track: d.track, level: d.level })),
    { id: CUSTOM_DECKS.ielts.id, title: CUSTOM_DECKS.ielts.title, track: 'ielts' as Track, level: 'C1' as CefrLevel },
    { id: CUSTOM_DECKS.basic.id, title: CUSTOM_DECKS.basic.title, track: 'basic' as Track, level: 'A2' as CefrLevel },
  ]
  const [targetDeckId, setTargetDeckId] = useState(() => defaultTargets[0].id)
  const targetMeta = defaultTargets.find(d => d.id === targetDeckId) ?? defaultTargets[0]

  // Single word form
  const [form, setForm] = useState(EMPTY_FORM)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')

  // Bulk import
  const [bulk, setBulk] = useState('')
  const [autoFill, setAutoFill] = useState(true)
  const [bulkNote, setBulkNote] = useState('')

  // Teacher publish modal/form
  const [publishDeckId, setPublishDeckId] = useState('')
  const [assignMode, setAssignMode] = useState<'all' | 'pick'>('all')
  const [pickedStudents, setPickedStudents] = useState<string[]>([])
  const [classMsg, setClassMsg] = useState('')
  const [classBusy, setClassBusy] = useState(false)

  const mine = customCards.filter(c => c.deckId === targetMeta.id)

  function handleCreateDeck(e: React.FormEvent) {
    e.preventDefault()
    if (!newDeckTitle.trim()) return
    const created = createCustomDeck({
      title: newDeckTitle,
      description: newDeckDesc,
      track: newDeckTrack,
      level: newDeckLevel,
      icon: newDeckIcon,
    })
    setTargetDeckId(created.id)
    setNewDeckTitle('')
    setNewDeckDesc('')
    playCorrect()
  }

  async function lookup() {
    if (!form.word.trim()) return
    setBusy(true)
    setNote('')
    const r = await lookupFullWord(form.word)
    setBusy(false)
    if (!r) {
      setNote('Không tìm thấy từ này trong từ điển online. Bạn có thể tự nhập nghĩa.')
      return
    }
    setForm(f => ({
      ...f,
      ipa: f.ipa || r.ipa,
      ipaUs: f.ipaUs || r.ipaUs,
      ipaUk: f.ipaUk || r.ipaUk,
      audioUs: f.audioUs || r.audioUs,
      audioUk: f.audioUk || r.audioUk,
      pos: f.pos || r.pos,
      enDef: f.enDef || r.definition,
      meaning: f.meaning || r.viMeaning,
      example: f.example || r.example,
      synonyms: f.synonyms || r.synonyms.join(', '),
      collocations: f.collocations || r.collocations.join(', '),
    }))
  }

  function toCard(f: typeof EMPTY_FORM, deckId: string, level?: CefrLevel): Card {
    return {
      id: `${deckId}:${slug(f.word) || Date.now().toString(36)}`,
      deckId,
      word: f.word.trim(),
      ipa: f.ipa.trim().replace(/^\/|\/$/g, ''),
      ...(f.ipaUs ? { ipaUs: f.ipaUs.trim() } : {}),
      ...(f.ipaUk ? { ipaUk: f.ipaUk.trim() } : {}),
      ...(f.audioUs ? { audioUs: f.audioUs } : {}),
      ...(f.audioUk ? { audioUk: f.audioUk } : {}),
      pos: f.pos.trim(),
      meaning: f.meaning.trim(),
      ...(f.enDef ? { enDef: f.enDef.trim() } : {}),
      example: f.example.trim(),
      synonyms: f.synonyms
        .split(',')
        .map(s => s.trim())
        .filter(Boolean),
      ...(f.collocations
        ? {
            collocations: f.collocations
              .split(',')
              .map(s => s.trim())
              .filter(Boolean),
          }
        : {}),
      ...(level ? { level } : {}),
    }
  }

  function saveOne(e: React.FormEvent) {
    e.preventDefault()
    if (!form.word.trim() || !form.meaning.trim()) {
      setNote('Cần nhập từ và nghĩa tiếng Việt.')
      return
    }
    addCustomCards([toCard(form, targetMeta.id, targetMeta.level)])
    playCorrect()
    setNote(`Đã lưu "${form.word.trim()}" vào "${targetMeta.title}".`)
    setForm(EMPTY_FORM)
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
      const f = { ...EMPTY_FORM, word, meaning, example }
      if (autoFill) {
        setBulkNote(`Đang tra ${n + 1}/${lines.length}: ${word}…`)
        const r = await lookupFullWord(word, { skipTranslate: !!meaning })
        if (r) {
          f.ipa = r.ipa
          f.ipaUs = r.ipaUs
          f.ipaUk = r.ipaUk
          f.audioUs = r.audioUs
          f.audioUk = r.audioUk
          f.pos = r.pos
          f.enDef = r.definition
          f.example = f.example || r.example
          f.synonyms = r.synonyms.join(', ')
          f.collocations = r.collocations.join(', ')
          if (!f.meaning) f.meaning = r.viMeaning || r.definition
        }
        await sleep(120)
      }
      if (!f.meaning) f.meaning = '(chưa có nghĩa)'
      cards.push(toCard(f, targetMeta.id, targetMeta.level))
    }
    addCustomCards(cards)
    playCorrect()
    setBusy(false)
    setBulk('')
    setBulkNote(`Đã thêm ${cards.length} từ vào "${targetMeta.title}".`)
  }

  async function handlePublishShared() {
    const sourceMeta = defaultTargets.find(d => d.id === (publishDeckId || targetMeta.id)) ?? targetMeta
    const sourceCards = customCards.filter(c => c.deckId === sourceMeta.id)
    if (sourceCards.length === 0) {
      setClassMsg('Bộ từ này chưa có thẻ nào để giao.')
      return
    }
    const deckMeta = customDecks.find(d => d.id === sourceMeta.id)
    const sharedId = `shared-${slug(sourceMeta.title) || sourceMeta.id}`
    const cardsForShared = sourceCards.map(c => ({
      ...c,
      id: `${sharedId}:${slug(c.word) || c.id}`,
      deckId: sharedId,
    }))
    setClassBusy(true)
    setClassMsg('')
    const err = await saveSharedDeck({
      id: sharedId,
      title: sourceMeta.title,
      description: deckMeta?.description || `Bài giáo viên giao (${TRACK_LABEL[sourceMeta.track]})`,
      track: sourceMeta.track,
      level: sourceMeta.level,
      icon: deckMeta?.icon || 'graduation-cap',
      cards: cardsForShared,
      assigned_user_ids: assignMode === 'all' ? [] : pickedStudents,
    })
    setClassBusy(false)
    if (err) setClassMsg(err)
    else {
      playCorrect()
      setClassMsg(`Đã giao "${sourceMeta.title}" (${cardsForShared.length} thẻ) xuống học sinh!`)
    }
  }

  return (
    <div className="space-y-6">
      <PageTitle sub="Tạo nhiều bộ từ riêng, tra tự động IPA/audio/nghĩa Việt, và quản lý bài giao cho học sinh.">
        Quản lý bộ từ & Lớp học
      </PageTitle>

      {/* Tabs */}
      <div className="inline-flex rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1.5">
        <button
          type="button"
          onClick={() => setTab('words')}
          className={cx(
            'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm cursor-pointer',
            tab === 'words'
              ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-sm'
              : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]',
          )}
        >
          <FolderPlus className="h-4 w-4" /> Bộ từ & Nhập từ
        </button>
        <button
          type="button"
          onClick={() => setTab('class')}
          className={cx(
            'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm cursor-pointer',
            tab === 'class'
              ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-sm'
              : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]',
          )}
        >
          <GraduationCap className="h-4 w-4" /> Lớp học & Giao bài
        </button>
      </div>

      {tab === 'words' ? (
        <div className="space-y-6">
          {/* Create new custom deck */}
          <section className={cx(panel, 'space-y-4')}>
            <h2 className="flex items-center gap-2 font-semibold">
              <Plus className="h-4 w-4 text-[var(--accent-teal-ink)]" /> Tạo bộ từ mới
            </h2>
            <form onSubmit={handleCreateDeck} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                className={field}
                value={newDeckTitle}
                onChange={e => setNewDeckTitle(e.target.value)}
                placeholder="Tên bộ (vd: Reading Cam 18)"
              />
              <input
                className={field}
                value={newDeckDesc}
                onChange={e => setNewDeckDesc(e.target.value)}
                placeholder="Mô tả ngắn..."
              />
              <div className="flex gap-2">
                <select
                  className={field}
                  value={newDeckTrack}
                  onChange={e => setNewDeckTrack(e.target.value as Track)}
                >
                  <option value="ielts">IELTS</option>
                  <option value="basic">Giao tiếp</option>
                </select>
                <select
                  className={field}
                  value={newDeckLevel}
                  onChange={e => setNewDeckLevel(e.target.value as CefrLevel)}
                >
                  {CEFR_ORDER.map(l => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--accent-teal-ink)]">
                  <DeckIcon name={newDeckIcon} className="h-4 w-4" />
                </span>
                <select
                  className={field}
                  value={newDeckIcon}
                  onChange={e => setNewDeckIcon(e.target.value)}
                  aria-label="Biểu tượng bộ từ"
                >
                  {DECK_ICONS.map(ic => (
                    <option key={ic.id} value={ic.id}>
                      {ic.label}
                    </option>
                  ))}
                </select>
                <button type="submit" disabled={!newDeckTitle.trim()} className={cx(btn.primary, 'shrink-0')}>
                  Tạo bộ
                </button>
              </div>
            </form>

            {customDecks.length > 0 && (
              <div className="grid gap-2 pt-2 sm:grid-cols-2">
                {customDecks.map(d => {
                  const count = customCards.filter(c => c.deckId === d.id).length
                  return (
                    <div
                      key={d.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm"
                    >
                      <a href={`#/deck/${d.id}`} className="flex min-w-0 flex-1 items-center gap-2.5 hover:text-[var(--accent-teal-ink)]">
                        <DeckIcon name={d.icon} className="h-4 w-4 shrink-0 text-[var(--accent-teal-ink)]" />
                        <span className="truncate font-semibold">{d.title}</span>
                        <CefrBadge level={d.level} />
                        <span className="font-mono-ipa text-xs text-[var(--ink-muted)]">({count})</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Xoá bộ "${d.title}" và ${count} từ bên trong?`)) deleteCustomDeck(d.id)
                        }}
                        className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--accent-rose-soft)] hover:text-[var(--accent-rose-ink)] cursor-pointer"
                        title="Xoá bộ từ"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          {/* Target Deck Selector */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-semibold text-[var(--ink-secondary)]">Đang thêm từ vào bộ:</span>
            <select
              value={targetMeta.id}
              onChange={e => setTargetDeckId(e.target.value)}
              className={cx(field, 'max-w-xs font-semibold')}
            >
              {defaultTargets.map(d => (
                <option key={d.id} value={d.id}>
                  {d.title} ({TRACK_LABEL[d.track]})
                </option>
              ))}
            </select>
          </div>

          {/* Add Single Word */}
          <form onSubmit={saveOne} className={cx(panel, 'space-y-3.5')}>
            <h2 className="font-semibold">Thêm từng từ (tự động lấy IPA, audio bản xứ & gợi ý nghĩa)</h2>
            <div className="flex flex-wrap items-end gap-2">
              <label className="min-w-[200px] flex-1">
                <span className={fieldLabel}>
                  Từ / cụm từ <span className="text-[var(--accent-rose)]">*</span>
                </span>
                <input
                  className={field}
                  value={form.word}
                  onChange={e => setForm(f => ({ ...f, word: e.target.value }))}
                  placeholder="vd: mitigate"
                />
              </label>
              <button
                type="button"
                onClick={lookup}
                disabled={busy || !form.word.trim()}
                className={btn.secondary}
              >
                <Search className="h-4 w-4" /> {busy ? 'Đang tra…' : 'Tra tự động'}
              </button>
            </div>

            {form.enDef && (
              <p className="rounded-xl bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs text-[var(--ink-secondary)]">
                <b>Định nghĩa (EN):</b> {form.enDef}
              </p>
            )}

            <div className="grid gap-3 sm:grid-cols-3">
              <label className="block">
                <span className={fieldLabel}>Phiên âm IPA</span>
                <input
                  className={field}
                  value={form.ipa}
                  onChange={e => setForm(f => ({ ...f, ipa: e.target.value }))}
                  placeholder="ˈmɪt.ɪ.ɡeɪt"
                />
              </label>
              <label className="block">
                <span className={fieldLabel}>Loại từ</span>
                <input
                  className={field}
                  value={form.pos}
                  onChange={e => setForm(f => ({ ...f, pos: e.target.value }))}
                  placeholder="v / n / adj"
                />
              </label>
              <label className="block">
                <span className={fieldLabel}>
                  Nghĩa tiếng Việt <span className="text-[var(--accent-rose)]">*</span>
                </span>
                <input
                  className={field}
                  value={form.meaning}
                  onChange={e => setForm(f => ({ ...f, meaning: e.target.value }))}
                  placeholder="giảm nhẹ"
                />
              </label>
            </div>

            <label className="block">
              <span className={fieldLabel}>Câu ví dụ</span>
              <input
                className={field}
                value={form.example}
                onChange={e => setForm(f => ({ ...f, example: e.target.value }))}
                placeholder="Trees help mitigate climate change."
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className={fieldLabel}>Từ đồng nghĩa (cách nhau dấu phẩy)</span>
                <input
                  className={field}
                  value={form.synonyms}
                  onChange={e => setForm(f => ({ ...f, synonyms: e.target.value }))}
                  placeholder="reduce, alleviate, lessen"
                />
              </label>
              <label className="block">
                <span className={fieldLabel}>Collocations</span>
                <input
                  className={field}
                  value={form.collocations}
                  onChange={e => setForm(f => ({ ...f, collocations: e.target.value }))}
                  placeholder="mitigate risk, mitigate impact"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button type="submit" className={btn.primary}>
                Lưu từ
              </button>
              {form.word.trim() && (
                <a
                  href={dictionaryUrl(form.word.trim(), targetMeta.track)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--accent-teal-ink)] hover:underline"
                >
                  Mở Cambridge ↗
                </a>
              )}
              {note && <span className="text-xs font-medium text-[var(--accent-teal-ink)]">{note}</span>}
            </div>
          </form>

          {/* Bulk import */}
          <section className={cx(panel, 'space-y-3')}>
            <h2 className="font-semibold">Nhập nhanh nhiều từ</h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Mỗi dòng một từ: <code className="rounded bg-[var(--bg-subtle)] px-1">từ | nghĩa | ví dụ</code>,{' '}
              <code className="rounded bg-[var(--bg-subtle)] px-1">từ - nghĩa</code>, hoặc dán thẳng từ Excel / Quizlet (cách bằng tab).
            </p>
            <textarea
              className={cx(field, 'min-h-[120px] font-mono-ipa text-xs')}
              value={bulk}
              onChange={e => setBulk(e.target.value)}
              placeholder={'alleviate | làm giảm bớt\nscarce - khan hiếm\nubiquitous: có mặt khắp nơi'}
            />
            <label className="flex items-center gap-2 text-xs text-[var(--ink-secondary)]">
              <input
                type="checkbox"
                checked={autoFill}
                onChange={e => setAutoFill(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent-teal)]"
              />
              Tự tra IPA, phát âm mp3, ví dụ & collocations online
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={importBulk} disabled={busy || !bulk.trim()} className={btn.primary}>
                Nhập {bulk.split('\n').filter(l => l.trim()).length || ''} từ
              </button>
              {bulkNote && <span className="text-xs font-medium text-[var(--ink-secondary)]">{bulkNote}</span>}
            </div>
          </section>

          {/* Cards in selected custom deck */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                Từ trong "{targetMeta.title}" ({mine.length})
              </h2>
              {mine.length > 0 && (
                <a
                  href={`#/deck/${targetMeta.id}`}
                  className="text-xs font-semibold text-[var(--accent-teal-ink)] hover:underline"
                >
                  Mở bộ để học →
                </a>
              )}
            </div>
            {mine.length === 0 ? (
              <p className="tactile-flat rounded-2xl p-6 text-center text-sm text-[var(--ink-muted)]">
                Chưa có từ nào trong bộ này.
              </p>
            ) : (
              <ul className="tactile-flat divide-y divide-[var(--border-hairline)] overflow-hidden rounded-2xl">
                {[...mine].reverse().map(c => (
                  <li
                    key={c.id}
                    onClick={() => openWord(c)}
                    className="flex items-center gap-3 p-3.5 hover:bg-[var(--bg-subtle)]/70 cursor-pointer"
                  >
                    <SpeakButton text={c.word} size="sm" audioUs={c.audioUs} audioUk={c.audioUk} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="font-semibold">{c.word}</span>
                        <IpaText ipa={c.ipa} className="text-xs" />
                      </div>
                      <p className="truncate text-xs text-[var(--ink-muted)]">{c.meaning}</p>
                    </div>
                    <button
                      type="button"
                      onClick={e => {
                        e.stopPropagation()
                        removeCustomCard(c.id)
                      }}
                      className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--accent-rose-soft)] hover:text-[var(--accent-rose-ink)] cursor-pointer"
                      title="Xoá từ"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      ) : (
        /* CLASSROOM & TEACHER-STUDENT TAB */
        <div className="space-y-6">
          {!configured || !user ? (
            <div className={cx(panel, 'space-y-2 text-center py-10')}>
              <Users className="mx-auto h-10 w-10 text-[var(--accent-teal-ink)]" />
              <h2 className="font-display text-xl font-bold">Chế độ Lớp học (Giáo viên & Học sinh)</h2>
              <p className="mx-auto max-w-md text-sm text-[var(--ink-muted)]">
                Hãy đăng nhập bằng tài khoản Supabase trong mục Cài đặt. Tài khoản đầu tiên sẽ tự nhận quyền Giáo viên để giao bộ từ và theo dõi tiến độ học sinh.
              </p>
              <a href="#/settings" className={cx(btn.primary, 'mt-2')}>
                Đi tới Đăng nhập →
              </a>
            </div>
          ) : !schemaReady ? (
            <div className="rounded-2xl border border-[var(--accent-amber)]/40 bg-[var(--accent-amber-soft)] p-5 text-sm text-[var(--accent-amber-ink)]">
              <p className="flex items-center gap-2 font-bold">
                <AlertTriangle className="h-4 w-4" /> Chưa kích hoạt bảng Lớp học trên Supabase
              </p>
              <p className="mt-1 text-xs leading-relaxed">
                Hãy mở Supabase Dashboard → <b>SQL Editor</b> → dán toàn bộ file <code>supabase/schema.sql</code> mới nhất và bấm <b>Run</b>. Sau đó bấm Làm mới bên dưới.
              </p>
              <button type="button" onClick={() => void refreshClass()} className={cx(btn.secondary, 'mt-3 py-1.5 text-xs')}>
                <RefreshCw className="h-3.5 w-3.5" /> Kiểm tra lại
              </button>
            </div>
          ) : role === 'teacher' ? (
            <>
              {/* Publish deck to students */}
              <section className={cx(panel, 'space-y-4')}>
                <h2 className="flex items-center gap-2 font-semibold">
                  <Send className="h-4 w-4 text-[var(--accent-teal-ink)]" /> Giao bộ từ cho học sinh
                </h2>
                <p className="text-xs text-[var(--ink-muted)]">
                  Chọn một bộ từ bạn đã soạn ở tab "Bộ từ & Nhập từ" để đẩy xuống tài khoản học sinh ngay lập tức.
                </p>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className={fieldLabel}>Chọn bộ từ nguồn</span>
                    <select
                      className={field}
                      value={publishDeckId || targetMeta.id}
                      onChange={e => setPublishDeckId(e.target.value)}
                    >
                      {defaultTargets.map(d => (
                        <option key={d.id} value={d.id}>
                          {d.title} ({customCards.filter(c => c.deckId === d.id).length} thẻ)
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <span className={fieldLabel}>Đối tượng nhận bài</span>
                    <select
                      className={field}
                      value={assignMode}
                      onChange={e => setAssignMode(e.target.value as 'all' | 'pick')}
                    >
                      <option value="all">Tất cả học sinh trong lớp</option>
                      <option value="pick">Chọn từng học sinh cụ thể</option>
                    </select>
                  </label>
                </div>

                {assignMode === 'pick' && students.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {students.map(st => {
                      const on = pickedStudents.includes(st.user_id)
                      return (
                        <button
                          key={st.user_id}
                          type="button"
                          onClick={() =>
                            setPickedStudents(prev =>
                              on ? prev.filter(x => x !== st.user_id) : [...prev, st.user_id],
                            )
                          }
                          className={cx(
                            'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer',
                            on
                              ? 'border-[var(--accent-teal)] bg-[var(--accent-teal-soft)] text-[var(--accent-teal-ink)]'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-muted)]',
                          )}
                        >
                          {on && <Check className="h-3 w-3" />}
                          {st.display_name || st.email}
                        </button>
                      )
                    })}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  <button type="button" onClick={handlePublishShared} disabled={classBusy} className={btn.primary}>
                    <Send className="h-4 w-4" /> {classBusy ? 'Đang gửi…' : 'Giao bài xuống lớp'}
                  </button>
                  {classMsg && <span className="text-xs font-medium text-[var(--accent-teal-ink)]">{classMsg}</span>}
                </div>

                {sharedDecks.length > 0 && (
                  <div className="space-y-2 border-t border-[var(--border-hairline)] pt-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                      Bộ đã giao ({sharedDecks.length})
                    </p>
                    {sharedDecks.map(sd => (
                      <div
                        key={sd.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm"
                      >
                        <a href={`#/deck/${sd.id}`} className="min-w-0 flex-1 hover:text-[var(--accent-teal-ink)]">
                          <span className="font-semibold">{sd.title}</span>{' '}
                          <span className="font-mono-ipa text-xs text-[var(--ink-muted)]">
                            ({sd.cards?.length ?? 0} thẻ ·{' '}
                            {sd.assigned_user_ids?.length ? `${sd.assigned_user_ids.length} bạn` : 'Cả lớp'})
                          </span>
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`Thu hồi bộ "${sd.title}"?`)) void deleteSharedDeck(sd.id)
                          }}
                          className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--accent-rose-soft)] hover:text-[var(--accent-rose-ink)] cursor-pointer"
                          title="Thu hồi bài"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Student Progress Dashboard */}
              <section className={cx(panel, 'space-y-4')}>
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 font-semibold">
                    <Users className="h-4 w-4 text-[var(--accent-amber)]" /> Bảng tiến độ học sinh ({students.length})
                  </h2>
                  <button type="button" onClick={() => void refreshClass()} className={cx(btn.secondary, 'py-1.5 text-xs')}>
                    <RefreshCw className="h-3.5 w-3.5" /> Làm mới
                  </button>
                </div>

                {students.length === 0 ? (
                  <p className="text-sm text-[var(--ink-muted)]">
                    Chưa có học sinh nào đăng nhập bằng tài khoản riêng. Khi học sinh tạo tài khoản và đăng nhập, tiến độ tự động xuất hiện ở đây.
                  </p>
                ) : (
                  <div className="grid gap-3.5 sm:grid-cols-2">
                    {students.map(st => (
                      <div
                        key={st.user_id}
                        className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[var(--ink-primary)]">
                              {st.display_name || st.email}
                            </p>
                            <p className="truncate text-xs text-[var(--ink-muted)]">{st.email}</p>
                          </div>
                          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-amber-soft)] px-2.5 py-0.5 font-mono-ipa text-xs font-semibold text-[var(--accent-amber-ink)]">
                            <Flame className="h-3 w-3" /> {st.summary?.streak ?? 0} ngày
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-2 text-center">
                          <div className="rounded-xl bg-[var(--bg-surface)] p-2">
                            <div className="font-mono-ipa text-base font-bold">{st.summary?.todayReviews ?? 0}</div>
                            <div className="text-[10px] text-[var(--ink-muted)]">Hôm nay</div>
                          </div>
                          <div className="rounded-xl bg-[var(--bg-surface)] p-2">
                            <div className="font-mono-ipa text-base font-bold">{st.summary?.weekReviews ?? 0}</div>
                            <div className="text-[10px] text-[var(--ink-muted)]">7 ngày</div>
                          </div>
                          <div className="rounded-xl bg-[var(--bg-surface)] p-2">
                            <div className="font-mono-ipa text-base font-bold text-[var(--accent-emerald-ink)]">
                              {st.summary?.mastered ?? 0}/{st.summary?.totalKnown ?? 0}
                            </div>
                            <div className="text-[10px] text-[var(--ink-muted)]">Thuộc</div>
                          </div>
                        </div>

                        {st.summary?.weakWords && st.summary.weakWords.length > 0 && (
                          <div>
                            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                              Từ hay quên (bấm để mở giảng trên lớp)
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {st.summary.weakWords.map(w => (
                                <button
                                  key={w.word}
                                  type="button"
                                  onClick={() => openLookup(w.word)}
                                  className="rounded-lg border border-[var(--accent-rose)]/30 bg-[var(--accent-rose-soft)] px-2 py-0.5 text-xs font-medium text-[var(--accent-rose-ink)] hover:brightness-95 cursor-pointer"
                                >
                                  {w.word} ({w.lapses})
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          ) : (
            /* STUDENT VIEW */
            <section className={cx(panel, 'space-y-4')}>
              <h2 className="flex items-center gap-2 font-semibold">
                <GraduationCap className="h-5 w-5 text-[var(--accent-teal-ink)]" /> Bài giáo viên giao ({sharedDecks.length})
              </h2>
              {sharedDecks.length === 0 ? (
                <p className="text-sm text-[var(--ink-muted)]">
                  Hiện chưa có bộ từ riêng nào từ giáo viên. Bạn vẫn có thể học toàn bộ bộ Giao tiếp Mỹ A1–B1 và Oxford 3000/5000 trong Kho từ.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {sharedDecks.map(sd => (
                    <a
                      key={sd.id}
                      href={`#/deck/${sd.id}`}
                      className="tactile-card rounded-2xl p-4 transition hover:-translate-y-0.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-semibold text-[var(--ink-primary)]">{sd.title}</h3>
                        <CefrBadge level={sd.level} />
                      </div>
                      <p className="mt-1 text-xs text-[var(--ink-muted)]">{sd.description}</p>
                      <p className="mt-3 font-mono-ipa text-xs font-semibold text-[var(--accent-teal-ink)]">
                        {sd.cards?.length ?? 0} thẻ →
                      </p>
                    </a>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  )
}
