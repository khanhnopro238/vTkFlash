/**
 * Tra từ điển, collocations và gợi ý nghĩa tiếng Việt 100% miễn phí (không cần API key):
 * - Free Dictionary API (dictionaryapi.dev): IPA US/UK, audio .mp3 bản xứ, ví dụ, đồng nghĩa
 * - Datamuse API: Collocations & từ liên quan
 * - MyMemory Translation API: Gợi ý nghĩa tiếng Việt nhanh khi từ chưa có trong kho tĩnh
 */
export interface LookupResult {
  word: string
  ipa: string
  ipaUs: string
  ipaUk: string
  audioUs: string
  audioUk: string
  pos: string
  definition: string
  example: string
  synonyms: string[]
  collocations: string[]
  viMeaning: string
}

const POS: Record<string, string> = {
  noun: 'n',
  verb: 'v',
  adjective: 'adj',
  adverb: 'adv',
  preposition: 'prep',
  conjunction: 'conj',
  interjection: 'interj',
  pronoun: 'pron',
}

interface ApiPhonetic {
  text?: string
  audio?: string
}
interface ApiDefinition {
  definition: string
  example?: string
  synonyms?: string[]
}
interface ApiMeaning {
  partOfSpeech: string
  definitions: ApiDefinition[]
  synonyms?: string[]
}
interface ApiEntry {
  phonetic?: string
  phonetics?: ApiPhonetic[]
  meanings?: ApiMeaning[]
}

const CACHE_KEY = 'wta.dictCache.v1'
const MAX_CACHE = 250
const memCache = new Map<string, LookupResult>()
let cacheLoaded = false

function loadCache() {
  if (cacheLoaded) return
  cacheLoaded = true
  try {
    if (typeof localStorage === 'undefined') return
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return
    const parsed = JSON.parse(raw) as [string, LookupResult][]
    if (Array.isArray(parsed)) {
      for (const [k, v] of parsed) memCache.set(k, v)
    }
  } catch {
    // ignore storage errors
  }
}

function saveCache(key: string, value: LookupResult) {
  loadCache()
  memCache.delete(key)
  memCache.set(key, value)
  while (memCache.size > MAX_CACHE) {
    const oldest = memCache.keys().next().value
    if (oldest !== undefined) memCache.delete(oldest)
    else break
  }
  try {
    if (typeof localStorage === 'undefined') return
    localStorage.setItem(CACHE_KEY, JSON.stringify([...memCache.entries()]))
  } catch {
    // ignore quota errors
  }
}

export function getCachedLookup(word: string): LookupResult | null {
  loadCache()
  return memCache.get(word.trim().toLowerCase()) ?? null
}

function normalizeAudioUrl(raw?: string): string {
  const s = (raw ?? '').trim()
  if (!s) return ''
  if (s.startsWith('//')) return `https:${s}`
  return s
}

function stripSlashes(s?: string): string {
  return (s ?? '').trim().replace(/^[\/\[]|[\/\]]$/g, '')
}

function isUkAudio(url: string): boolean {
  return /(-uk\.|_gb_|\/uk\/|-gb\.)/i.test(url)
}

function isUsAudio(url: string): boolean {
  return /(-us\.|_us_|\/us\/)/i.test(url)
}

export async function lookupWord(word: string): Promise<LookupResult | null> {
  const w = word.trim().toLowerCase()
  if (!w) return null
  const cached = getCachedLookup(w)
  if (cached) return cached

  try {
    const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(w)}`)
    if (!res.ok) return null
    const entries = (await res.json()) as ApiEntry[]
    const first = entries[0]
    if (!first) return null

    const phonetics = entries.flatMap(e => e.phonetics ?? [])
    let audioUs = ''
    let audioUk = ''
    let ipaUs = ''
    let ipaUk = ''

    for (const p of phonetics) {
      const audio = normalizeAudioUrl(p.audio)
      const text = stripSlashes(p.text)
      if (audio) {
        if (isUsAudio(audio) && !audioUs) {
          audioUs = audio
          if (text && !ipaUs) ipaUs = text
        } else if (isUkAudio(audio) && !audioUk) {
          audioUk = audio
          if (text && !ipaUk) ipaUk = text
        }
      }
    }

    // Fallback audio if URL lacked explicit us/uk suffix
    if (!audioUs && !audioUk) {
      const anyAudio = phonetics.map(p => normalizeAudioUrl(p.audio)).find(Boolean) ?? ''
      if (anyAudio) audioUs = anyAudio
    }

    const fallbackIpa = stripSlashes(first.phonetic) || stripSlashes(phonetics.find(p => p.text)?.text)
    const ipa = ipaUk || ipaUs || fallbackIpa

    const meanings = entries.flatMap(e => e.meanings ?? [])
    const m = meanings[0]
    const defs = meanings.flatMap(x => x.definitions)
    const synonyms = [
      ...new Set(meanings.flatMap(x => [...(x.synonyms ?? []), ...x.definitions.flatMap(d => d.synonyms ?? [])])),
    ].slice(0, 6)

    const result: LookupResult = {
      word: w,
      ipa,
      ipaUs: ipaUs || fallbackIpa,
      ipaUk: ipaUk || fallbackIpa,
      audioUs,
      audioUk,
      pos: m ? (POS[m.partOfSpeech] ?? m.partOfSpeech) : '',
      definition: m?.definitions[0]?.definition ?? '',
      example: defs.find(d => d.example)?.example ?? '',
      synonyms,
      collocations: [],
      viMeaning: '',
    }
    saveCache(w, result)
    return result
  } catch {
    return null
  }
}

export async function fetchCollocations(word: string): Promise<string[]> {
  const w = word.trim().toLowerCase()
  if (!w || /\s/.test(w)) return []
  try {
    const [adjRes, nounRes] = await Promise.allSettled([
      fetch(`https://api.datamuse.com/words?rel_jjb=${encodeURIComponent(w)}&max=4`),
      fetch(`https://api.datamuse.com/words?rel_jja=${encodeURIComponent(w)}&max=4`),
    ])
    const list: string[] = []
    if (adjRes.status === 'fulfilled' && adjRes.value.ok) {
      const data = (await adjRes.value.json()) as { word: string }[]
      for (const item of data) list.push(`${item.word} ${w}`)
    }
    if (nounRes.status === 'fulfilled' && nounRes.value.ok) {
      const data = (await nounRes.value.json()) as { word: string }[]
      for (const item of data) list.push(`${w} ${item.word}`)
    }
    return [...new Set(list)].slice(0, 6)
  } catch {
    return []
  }
}

export async function translateEnToVi(text: string): Promise<string> {
  const q = text.trim()
  if (!q) return ''
  try {
    const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=en|vi`)
    if (!res.ok) return ''
    const data = (await res.json()) as { responseData?: { translatedText?: string } }
    const out = (data.responseData?.translatedText ?? '').trim()
    if (!out || /MYMEMORY WARNING/i.test(out) || out.toLowerCase() === q.toLowerCase()) return ''
    return out
  } catch {
    return ''
  }
}

export async function lookupFullWord(
  word: string,
  opts?: { skipTranslate?: boolean },
): Promise<LookupResult | null> {
  const w = word.trim().toLowerCase()
  if (!w) return null
  const existing = getCachedLookup(w)
  if (existing && (existing.collocations.length > 0 || opts?.skipTranslate || existing.viMeaning)) {
    return existing
  }

  const [dictRes, collRes, viRes] = await Promise.allSettled([
    lookupWord(w),
    fetchCollocations(w),
    opts?.skipTranslate ? Promise.resolve('') : translateEnToVi(w),
  ])

  const base = dictRes.status === 'fulfilled' ? dictRes.value : null
  const collocations = collRes.status === 'fulfilled' ? collRes.value : []
  const viMeaning = viRes.status === 'fulfilled' ? viRes.value : ''

  if (!base && !viMeaning) return null
  const merged: LookupResult = base
    ? {
        ...base,
        collocations: collocations.length ? collocations : base.collocations,
        viMeaning: viMeaning || base.viMeaning,
      }
    : {
        word: w,
        ipa: '',
        ipaUs: '',
        ipaUk: '',
        audioUs: '',
        audioUk: '',
        pos: '',
        definition: '',
        example: '',
        synonyms: [],
        collocations,
        viMeaning,
      }
  saveCache(w, merged)
  return merged
}
