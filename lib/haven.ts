import { COPYRIGHT, I_SCREAM_PAGES, MY_POETRY_PAGES } from '@/lib/stories'

export type View = 'library' | 'store' | 'write' | 'bookmarks' | 'reader' | 'stats' | 'settings'

export type Book = {
  id: string
  title: string
  subtitle?: string
  author: string
  category: string
  progress: number
  chapter: number
  chapters: number
  page: number
  pages: number
  status: 'Reading' | 'Want to Read' | 'Finished' | 'DNF' | 'Sample'
  cover: string
  age: 'All ages' | '18+'
  added?: boolean
  isFree?: boolean
  isSample?: boolean
  price?: number
  description?: string
  isShortStory?: boolean
  copyright?: string
  chapterTitles?: string[]
}

export type Bookmark = {
  id: string
  bookId: string
  page: number
  quote: string
  date: string
  type: 'Highlight' | 'Note' | 'Prayer Note' | 'Verse'
}

export const I_SCREAM_NOVEL_BOOK: Book = {
  id: 'i-scream-novel',
  title: 'I Scream — Novel Sample',
  subtitle: 'Novel Sample',
  author: 'Zoë S.M Lawrence',
  category: 'Fiction',
  progress: 8,
  chapter: 1,
  chapters: 10,
  page: 1,
  pages: I_SCREAM_PAGES.length,
  status: 'Reading',
  cover: 'cover-scream',
  age: '18+',
  isFree: true,
  isSample: true,
  price: 0,
  description:
    'A free sample of my horror novel I Scream. Chapters ONE, TWO & THREE free; full novel coming soon.',
  copyright: COPYRIGHT,
  chapterTitles: ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN'],
}

export const BEYOND_WORDS_BOOK: Book = {
  id: 'my-poetry',
  title: 'Beyond Words — Sample',
  subtitle: 'Poetry Sample by Zoë S.M Lawrence',
  author: 'Zoë S.M Lawrence',
  category: 'Fiction',
  progress: 0,
  chapter: 1,
  chapters: MY_POETRY_PAGES.length,
  page: 1,
  pages: MY_POETRY_PAGES.length,
  status: 'Reading',
  cover: 'cover-lilac',
  age: 'All ages',
  isFree: true,
  isSample: true,
  price: 0,
  description:
    'A free sample of my poetry. Poems like Footprint, Garlic, Fiasco Flesh Parade, and more. The full collection Beyond Words is coming soon.',
  copyright: COPYRIGHT,
  chapterTitles: [
    'Footprint',
    'What does one say?',
    'Garlic',
    'A song of Praise for my Stupidity',
    'Fiasco Flesh Parade',
    'Artificial Living',
  ],
}

export const ALLOWED_STORE_BOOK_IDS = new Set([
  'i-scream-novel',
  'my-poetry',
])

export const demoBooks: Book[] = [
  I_SCREAM_NOVEL_BOOK,
  BEYOND_WORDS_BOOK,
]

export const demoBookmarks: Bookmark[] = [
  { id: 'mark-1', bookId: 'i-scream-novel', page: 2, quote: 'The room held its breath.', date: 'Today, 2:14 PM', type: 'Highlight' },
  { id: 'mark-2', bookId: 'i-scream-novel', page: 4, quote: "Ek wil 'n chommie he, he whispered. I want a friend.", date: 'Today', type: 'Note' },
]

export const chapterNames = [
  'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN',
]
