/** Tra từ miễn phí qua https://dictionaryapi.dev (không cần API key). */
export interface LookupResult {
  ipa: string
  pos: string
  definition: string
  example: string
  synonyms: string[]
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
  phonetics?: { text?: string }[]
  meanings?: ApiMeaning[]
}

export async function lookupWord(word: string): Promise<LookupResult | null> {
  const w = word.trim().toLowerCase()
  if (!w) return null
  try {
    const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(w)}`)
    if (!res.ok) return null
    const entries = (await res.json()) as ApiEntry[]
    const first = entries[0]
    if (!first) return null
    const rawIpa = first.phonetic || entries.flatMap(e => e.phonetics ?? []).find(p => p.text)?.text || ''
    const meanings = entries.flatMap(e => e.meanings ?? [])
    const m = meanings[0]
    const defs = meanings.flatMap(x => x.definitions)
    const synonyms = [
      ...new Set(meanings.flatMap(x => [...(x.synonyms ?? []), ...x.definitions.flatMap(d => d.synonyms ?? [])])),
    ].slice(0, 5)
    return {
      ipa: rawIpa.replace(/^[\/\[]|[\/\]]$/g, ''),
      pos: m ? (POS[m.partOfSpeech] ?? m.partOfSpeech) : '',
      definition: m?.definitions[0]?.definition ?? '',
      example: defs.find(d => d.example)?.example ?? '',
      synonyms,
    }
  } catch {
    return null
  }
}
