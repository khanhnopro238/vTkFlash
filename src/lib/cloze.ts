export interface ClozeQuestion {
  before: string
  answer: string
  after: string
  hint: string
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function buildHint(answer: string): string {
  const clean = answer.trim()
  if (clean.length <= 2) return clean[0] + ' _'
  const first = clean[0]
  const last = clean[clean.length - 1]
  const middle = clean
    .slice(1, -1)
    .split('')
    .map(ch => (ch === ' ' || ch === '-' ? ch : '_'))
    .join(' ')
  return `${first} ${middle} ${last}`.replace(/\s+/g, ' ').trim()
}

function findWordRegex(word: string): RegExp | null {
  const clean = word.trim()
  if (!clean || /[?.!]$/.test(clean)) return null
  const tokens = clean.split(/\s+/).filter(Boolean)
  if (!tokens.length) return null

  if (tokens.length === 1) {
    const w = tokens[0]
    // Match exact word OR common inflected endings (s, es, ed, d, ing, er, est, ly, y->ies/ied)
    const variants: string[] = [escapeRe(w) + "[a-z']*"]
    if (w.length > 3) {
      const stem = w.endsWith('e') ? w.slice(0, -1) : w.endsWith('y') ? w.slice(0, -1) : w
      variants.push(escapeRe(stem) + "[a-z']*")
    }
    return new RegExp(`\\b(${variants.join('|')})\\b`, 'i')
  }

  // Multi-word phrase / phrasal verb: allow first verb token to inflect (e.g. "phase out" -> "phased out")
  const [first, ...rest] = tokens
  const firstStem = first.length > 3 ? (first.endsWith('e') || first.endsWith('y') ? first.slice(0, -1) : first) : first
  const firstPart = `${escapeRe(firstStem)}[a-z']*`
  const restPart = rest.map(t => escapeRe(t)).join('\\s+')
  return new RegExp(`\\b(${firstPart}\\s+${restPart})\\b`, 'i')
}

/**
 * Tạo câu hỏi điền khuyết (Cloze) từ câu ví dụ và từ vựng gốc.
 * Tự nhận diện dạng chia động từ / số nhiều (analyse -> analysed, phase out -> phased out).
 */
export function makeCloze(sentence: string, word: string): ClozeQuestion | null {
  if (!sentence.trim() || !word.trim()) return null
  const re = findWordRegex(word)
  if (!re) return null
  const m = re.exec(sentence)
  if (!m || m.index === undefined) return null
  const answer = m[1]
  const before = sentence.slice(0, m.index)
  const after = sentence.slice(m.index + answer.length)
  return {
    before,
    answer,
    after,
    hint: buildHint(answer),
  }
}
