import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { lookupFullWord } from '../lib/dictionary'
import type { Card } from '../types'

interface AppUI {
  drawerCard: Card | null
  searchOpen: boolean
  openWord: (card: Card) => void
  openLookup: (word: string, contextSentence?: string) => void
  closeWord: () => void
  openSearch: () => void
  closeSearch: () => void
}

const AppUIContext = createContext<AppUI | null>(null)

export function AppUIProvider({
  cardsById,
  children,
}: {
  cardsById: Map<string, Card>
  children: ReactNode
}) {
  const [drawerCard, setDrawerCard] = useState<Card | null>(null)
  const [searchOpen, setSearchOpen] = useState(false)

  const openWord = useCallback((card: Card) => {
    setDrawerCard(card)
  }, [])

  const openLookup = useCallback(
    (word: string, contextSentence?: string) => {
      const clean = word.trim()
      if (!clean) return
      const lower = clean.toLowerCase()
      for (const c of cardsById.values()) {
        if (c.word.toLowerCase() === lower) {
          setDrawerCard(contextSentence && !c.example ? { ...c, example: contextSentence } : c)
          return
        }
      }
      const placeholder: Card = {
        id: `lookup:${lower}`,
        deckId: 'lookup',
        word: clean,
        ipa: '',
        pos: '',
        meaning: 'Đang tra từ điển...',
        example: contextSentence ?? '',
        synonyms: [],
      }
      setDrawerCard(placeholder)
      void lookupFullWord(clean).then(res => {
        setDrawerCard(cur => {
          if (!cur || cur.word.toLowerCase() !== lower) return cur
          if (!res) {
            return {
              ...cur,
              meaning: 'Chưa tìm thấy nghĩa tự động. Bạn có thể tự nhập khi lưu.',
            }
          }
          return {
            ...cur,
            ipa: res.ipa,
            ipaUs: res.ipaUs,
            ipaUk: res.ipaUk,
            audioUs: res.audioUs,
            audioUk: res.audioUk,
            pos: res.pos,
            enDef: res.definition,
            meaning: res.viMeaning || res.definition || 'Chưa có nghĩa tiếng Việt',
            example: cur.example || res.example,
            synonyms: res.synonyms,
            collocations: res.collocations,
          }
        })
      })
    },
    [cardsById],
  )

  const closeWord = useCallback(() => setDrawerCard(null), [])
  const openSearch = useCallback(() => setSearchOpen(true), [])
  const closeSearch = useCallback(() => setSearchOpen(false), [])

  return (
    <AppUIContext.Provider
      value={{ drawerCard, searchOpen, openWord, openLookup, closeWord, openSearch, closeSearch }}
    >
      {children}
    </AppUIContext.Provider>
  )
}

export function useAppUI() {
  const ctx = useContext(AppUIContext)
  if (!ctx) throw new Error('useAppUI must be used inside AppUIProvider')
  return ctx
}
