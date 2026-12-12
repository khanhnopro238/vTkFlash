import { basicDecks } from './basic'
import { commB1Decks } from './comm-b1'
import { ieltsDecks } from './ielts'
import { ieltsAdvancedDecks } from './ielts-advanced'

export const builtinDecks = [
  ...ieltsDecks,
  ...ieltsAdvancedDecks,
  ...basicDecks,
  ...commB1Decks,
]
