#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const RAW_URL = 'https://raw.githubusercontent.com/dnizfor/vocabulary-flashcard-dataset/main/data/data.json'
const OUT_DIR = path.resolve(process.cwd(), 'public', 'data', 'oxford')

const POS_MAP = {
  noun: 'n',
  verb: 'v',
  adjective: 'adj',
  adverb: 'adv',
  preposition: 'prep',
  conjunction: 'conj',
  pronoun: 'pron',
  interjection: 'interj',
  exclamation: 'interj',
  determiner: 'det',
  'modal verb': 'v',
  'auxiliary verb': 'v',
  'phrasal verb': 'phr v',
  number: 'num',
}

function slug(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function mapPos(rawType) {
  if (!rawType) return ''
  const parts = String(rawType)
    .toLowerCase()
    .split(/[,/]/)
    .map(p => p.trim())
    .filter(Boolean)
    .map(p => POS_MAP[p] ?? p)
  return [...new Set(parts)].join('/')
}

function loadRawData() {
  const idx = process.argv.indexOf('--input')
  const localPath = idx !== -1 ? process.argv[idx + 1] : null
  if (localPath && fs.existsSync(localPath)) {
    return JSON.parse(fs.readFileSync(localPath, 'utf8'))
  }
  const tmpFile = path.join(OUT_DIR, '_raw.tmp.json')
  fs.mkdirSync(OUT_DIR, { recursive: true })
  execFileSync('curl.exe', ['-4', '-L', '--max-time', '120', '-o', tmpFile, RAW_URL], { stdio: 'inherit' })
  const data = JSON.parse(fs.readFileSync(tmpFile, 'utf8'))
  fs.unlinkSync(tmpFile)
  return data
}

const raw = loadRawData()
if (!Array.isArray(raw)) throw new Error('Expected array in Oxford dataset')

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1']
const buckets = Object.fromEntries(LEVELS.map(l => [l, []]))
const seenIds = Object.fromEntries(LEVELS.map(l => [l, new Set()]))
const seenWordsPerLevel = Object.fromEntries(LEVELS.map(l => [l, new Map()]))

let skipped = 0

for (const item of raw) {
  const word = String(item.word || '').trim()
  const level = String(item.level || '').trim().toUpperCase()
  if (!word || !buckets[level]) {
    skipped++
    continue
  }
  const viObj = Array.isArray(item.translations)
    ? item.translations.find(t => String(t.language || '').toLowerCase() === 'vi')
    : null
  const meaning = String(viObj?.translation || '').trim()
  if (!meaning) {
    skipped++
    continue
  }
  const pos = mapPos(item.type)
  const enDef = String(item.mean || '').trim()
  const deckId = `oxford-${level.toLowerCase()}`
  const wordKey = word.toLowerCase()

  // Merge duplicate lemma within same CEFR level cleanly if same word appears multiple times
  const existing = seenWordsPerLevel[level].get(wordKey)
  if (existing) {
    if (pos && !existing.pos.split('/').includes(pos)) {
      existing.pos = existing.pos ? `${existing.pos}/${pos}` : pos
    }
    if (meaning && !existing.meaning.toLowerCase().includes(meaning.toLowerCase())) {
      existing.meaning = `${existing.meaning}; ${meaning}`
    }
    if (!existing.enDef && enDef) existing.enDef = enDef
    continue
  }

  let id = `${deckId}:${slug(word)}`
  while (seenIds[level].has(id)) id += '_'
  seenIds[level].add(id)

  const card = {
    id,
    deckId,
    word,
    ipa: '',
    pos,
    meaning,
    enDef,
    example: '',
    synonyms: [],
    level,
  }
  seenWordsPerLevel[level].set(wordKey, card)
  buckets[level].push(card)
}

fs.mkdirSync(OUT_DIR, { recursive: true })

const manifest = {
  source: 'dnizfor/vocabulary-flashcard-dataset (MIT)',
  generatedAt: new Date().toISOString(),
  totalWords: 0,
  levels: {},
}

for (const level of LEVELS) {
  const list = buckets[level].sort((a, b) => a.word.localeCompare(b.word))
  const fileName = `oxford-${level.toLowerCase()}.json`
  const filePath = path.join(OUT_DIR, fileName)
  fs.writeFileSync(filePath, JSON.stringify(list))
  const sizeKb = Math.round(fs.statSync(filePath).size / 1024)
  manifest.totalWords += list.length
  manifest.levels[level] = {
    deckId: `oxford-${level.toLowerCase()}`,
    file: fileName,
    count: list.length,
    sizeKb,
    samples: list.slice(0, 6).map(c => c.word),
  }
}

fs.writeFileSync(path.join(OUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2))
console.log('Oxford dataset built:', JSON.stringify(manifest, null, 2))
console.log('Skipped entries:', skipped)
