import type { Book } from '@/lib/haven'
import { COPYRIGHT, I_SCREAM_PAGES, MY_POETRY_PAGES } from '@/lib/stories'

export type StoreBook = {
  id: string
  title: string
  subtitle: string
  author: string
  category: string
  pages: number
  chapters: number
  cover: string
  age: 'All ages' | '18+'
  isFree: boolean
  isSample?: boolean
  price: number
  description: string
  isShortStory?: boolean
  copyright?: string
  chapterTitles?: string[]
}

export const BEYOND_WORDS_CHAPTER_TITLES = [
  'Footprint',
  'What does one say?',
  'Garlic',
  'A song of Praise for my Stupidity',
  'Fiasco Flesh Parade',
  'Artificial Living',
]

export const I_SCREAM_CHAPTER_TITLES = [
  'ONE',
  'TWO',
  'THREE',
  'FOUR',
  'FIVE',
  'SIX',
  'SEVEN',
  'EIGHT',
  'NINE',
  'TEN',
]

export const storeBooks: StoreBook[] = [
  {
    id: 'i-scream-novel',
    title: 'I Scream — Novel Sample',
    subtitle: 'Novel Sample',
    author: 'Zoë S.M Lawrence',
    category: 'Fiction',
    pages: I_SCREAM_PAGES.length,
    chapters: I_SCREAM_CHAPTER_TITLES.length,
    cover: 'cover-scream',
    age: '18+',
    isFree: true,
    isSample: true,
    price: 0,
    description:
      'A free sample of my horror novel I Scream. Chapters ONE, TWO & THREE free; full novel coming soon.',
    copyright: COPYRIGHT,
    chapterTitles: I_SCREAM_CHAPTER_TITLES,
  },
  {
    id: 'my-poetry',
    title: 'Beyond Words — Sample',
    subtitle: 'Poetry Sample by Zoë S.M Lawrence',
    author: 'Zoë S.M Lawrence',
    category: 'Fiction',
    pages: MY_POETRY_PAGES.length,
    chapters: BEYOND_WORDS_CHAPTER_TITLES.length,
    cover: 'cover-lilac',
    age: 'All ages',
    isFree: true,
    isSample: true,
    price: 0,
    description:
      'A free sample of my poetry. Poems like Footprint, Garlic, Fiasco Flesh Parade, and more. The full collection Beyond Words is coming soon.',
    copyright: COPYRIGHT,
    chapterTitles: BEYOND_WORDS_CHAPTER_TITLES,
  },
]

export function formatUsdPrice(price: number): string {
  return `$${price.toFixed(2)}`
}

export function toLibraryBook(storeBook: StoreBook): Book {
  return {
    id: storeBook.id,
    title: storeBook.title,
    subtitle: storeBook.subtitle,
    author: storeBook.author || 'Zoë S.M Lawrence',
    category: storeBook.category,
    progress: 0,
    chapter: 1,
    chapters: storeBook.chapters,
    page: 1,
    pages: storeBook.pages,
    status: 'Reading',
    cover: storeBook.cover,
    age: storeBook.age,
    added: true,
    isFree: storeBook.isFree,
    isSample: storeBook.isSample ?? true,
    price: storeBook.price,
    description: storeBook.description,
    isShortStory: storeBook.isShortStory,
    copyright: storeBook.copyright ?? COPYRIGHT,
    chapterTitles: storeBook.chapterTitles,
  }
}
