import type { Book } from '@/lib/haven'
import { storeBooks } from '@/lib/books'
import type { CurrencyCode } from '@/lib/pricing'
import { COPYRIGHT, DEFAULT_SAMPLE_AUTHOR, isSampleBook } from '@/lib/stories'

export const STORE_BOOKS_KEY = 'haven-store-books'
export const STORE_REVIEWS_KEY = 'haven-store-reviews'
export const STORE_REPORTS_KEY = 'haven-reports'
export const STORE_STATS_KEY = 'haven-store-stats'

export type StoreCategory = 'Novel' | 'Poetry' | 'Journal' | 'List'
export type StoreAgeRating = 'All Ages' | '13+' | '18+'

export type ParsedChapter = {
  title: string
  content: string
}

export type PublishedStoreBook = {
  id: string
  title: string
  subtitle?: string
  author: string
  description: string
  category: StoreCategory
  tags: string[]
  priceUsd: number
  firstThreeFree: boolean
  ageRating: StoreAgeRating
  coverImage?: string
  coverGradient: string
  content: string
  chapters: ParsedChapter[]
  reads: number
  views: number
  sales: number
  createdAt: string
  isAuthorMe: boolean
  isOfficialHavenBook?: boolean
  isSample?: boolean
  status?: string
  copyright?: string
}

export type BookReview = {
  id: string
  bookId: string
  authorName: string
  rating: number
  comment: string
  createdAt: string
}

export type BookReport = {
  id: string
  bookId: string
  bookTitle: string
  reason: string
  createdAt: string
}

type BookCounters = {
  reads: number
  views: number
  sales: number
}

export const STORE_CATEGORIES: StoreCategory[] = [
  'Novel',
  'Poetry',
  'Journal',
  'List',
]

export const AUTO_COVER_GRADIENTS = [
  'linear-gradient(155deg, #4b2d83 0%, #8e69d9 52%, #dfc6fa 100%)',
  'linear-gradient(155deg, #2b1530 0%, #9b3759 50%, #f0b899 100%)',
  'linear-gradient(155deg, #162942 0%, #37669c 55%, #a7d0e8 100%)',
  'linear-gradient(155deg, #1b3f36 0%, #4b8a75 55%, #cbe0b8 100%)',
  'linear-gradient(155deg, #3c224f 0%, #6f46a8 52%, #d8a6e6 100%)',
  'linear-gradient(155deg, #15141f 0%, #342f4d 55%, #7568a6 100%)',
]

export function pickCoverGradient(seed: string): string {
  let hash = 0
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  }
  return AUTO_COVER_GRADIENTS[hash % AUTO_COVER_GRADIENTS.length]
}

// Currency rates aligned with Pricing page ($39 / £29 / R699)
export function convertUsdAmount(amountUsd: number, currency: CurrencyCode): number {
  if (currency === 'GBP') return Math.round(amountUsd * 0.75 * 100) / 100
  if (currency === 'ZAR') return Math.round(amountUsd * 18 * 100) / 100
  return Math.round(amountUsd * 100) / 100
}

export function formatCurrencyAmount(amountUsd: number, currency: CurrencyCode): string {
  const converted = convertUsdAmount(amountUsd, currency)
  const symbol = currency === 'GBP' ? '£' : currency === 'ZAR' ? 'R' : '$'
  const formatted = Number.isInteger(converted)
    ? converted.toLocaleString('en-US')
    : converted.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  return `${symbol}${formatted}`
}

export function formatStoreBookPrice(priceUsd: number, currency: CurrencyCode): string {
  if (priceUsd <= 0) return 'FREE'
  return formatCurrencyAmount(priceUsd, currency)
}

export function splitBookIntoChapters(rawText: string, fallbackTitle = 'Chapter 1'): ParsedChapter[] {
  const normalized = rawText.replace(/\r\n/g, '\n').trim()
  if (!normalized) {
    return [{ title: fallbackTitle, content: 'Start reading this HaVen Store release.' }]
  }

  const lines = normalized.split('\n')
  const chapters: ParsedChapter[] = []
  let currentTitle = ''
  let currentLines: string[] = []

  const chapterHeadingRegex = /^(chapter\s+[^\n]*)$/i

  for (const line of lines) {
    const trimmed = line.trim()
    if (chapterHeadingRegex.test(trimmed)) {
      if (currentTitle || currentLines.some((l) => l.trim().length > 0)) {
        chapters.push({
          title: currentTitle || `Chapter ${chapters.length + 1}`,
          content: currentLines.join('\n').trim(),
        })
      }
      currentTitle = trimmed
      currentLines = []
    } else {
      currentLines.push(line)
    }
  }

  if (currentTitle || currentLines.some((l) => l.trim().length > 0)) {
    chapters.push({
      title: currentTitle || (chapters.length === 0 ? fallbackTitle : `Chapter ${chapters.length + 1}`),
      content: currentLines.join('\n').trim(),
    })
  }

  return chapters.length > 0
    ? chapters
    : [{ title: fallbackTitle, content: normalized }]
}

export function getOfficialHavenStoreBooks(): PublishedStoreBook[] {
  const statsMap = loadBookStatsMap()
  const baseDefaults: Record<
    string,
    {
      category: StoreCategory
      tags: string[]
      gradient: string
      reads: number
      views: number
      createdAt: string
    }
  > = {
    'my-poetry': {
      category: 'Poetry',
      tags: ['poetry', 'emotions', 'sample', 'haven'],
      gradient: 'linear-gradient(155deg, #7564aa 0%, #c9a7eb 50%, #f0d9e4 100%)',
      reads: 42,
      views: 128,
      createdAt: '2026-01-10T10:00:00.000Z',
    },
    'i-scream-novel': {
      category: 'Novel',
      tags: ['horror', 'thriller', 'novel', 'sample'],
      gradient: 'linear-gradient(155deg, #3a1630 0%, #b44a6a 46%, #f3c9a6 100%)',
      reads: 64,
      views: 195,
      createdAt: '2026-01-12T10:00:00.000Z',
    },
  }

  const mappedOfficial: PublishedStoreBook[] = storeBooks.map((book) => {
    const meta = baseDefaults[book.id] ?? {
      category: 'Novel' as StoreCategory,
      tags: ['haven'],
      gradient: pickCoverGradient(book.id),
      reads: 10,
      views: 25,
      createdAt: '2026-01-15T10:00:00.000Z',
    }
    const extra = statsMap[book.id]
    return {
      id: book.id,
      title: book.title,
      subtitle: book.subtitle,
      author: book.author,
      description: book.description,
      category: meta.category,
      tags: meta.tags,
      priceUsd: book.price,
      firstThreeFree: true,
      ageRating: book.age === '18+' ? '18+' : 'All Ages',
      coverGradient: meta.gradient,
      content: '',
      chapters: (book.chapterTitles ?? ['Chapter 1']).map((title) => ({
        title,
        content: '',
      })),
      reads: meta.reads + (extra?.reads ?? 0),
      views: meta.views + (extra?.views ?? 0),
      sales: extra?.sales ?? 0,
      createdAt: meta.createdAt,
      isAuthorMe: false,
      isOfficialHavenBook: true,
      isSample: true,
      status: 'Sample',
      copyright: COPYRIGHT,
    }
  })

  return mappedOfficial
}

export function loadPublishedStoreBooks(): PublishedStoreBook[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORE_BOOKS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return (parsed as Partial<PublishedStoreBook>[])
      .filter((item) => Boolean(item && typeof item.id === 'string' && item.id.startsWith('store-')))
      .map((item) => {
        const sampleFlag = isSampleBook(item) || item.firstThreeFree === true || (item.priceUsd ?? 0) <= 0
        const rawCat = item.category as string | undefined
        const normalizedCategory: StoreCategory =
          rawCat === 'Poetry' || rawCat === 'Journal' || rawCat === 'List' ? rawCat : 'Novel'
        return {
          ...(item as PublishedStoreBook),
          category: normalizedCategory,
          author: item.author?.trim() || DEFAULT_SAMPLE_AUTHOR,
          isSample: item.isSample ?? sampleFlag,
          copyright: item.copyright || (sampleFlag ? COPYRIGHT : undefined),
        }
      })
  } catch {
    return []
  }
}

export function savePublishedStoreBooks(books: PublishedStoreBook[]): boolean {
  if (typeof window === 'undefined') return true
  try {
    window.localStorage.setItem(STORE_BOOKS_KEY, JSON.stringify(books))
    window.dispatchEvent(new Event('haven-store-change'))
    return true
  } catch {
    return false
  }
}

export function loadAllStoreBooks(): PublishedStoreBook[] {
  const userBooks = loadPublishedStoreBooks()
  const officialBooks = getOfficialHavenStoreBooks()
  return [...userBooks, ...officialBooks]
}

export function findStoreBookById(id: string): PublishedStoreBook | undefined {
  return loadAllStoreBooks().find((b) => b.id === id)
}

export function upsertPublishedBook(book: PublishedStoreBook): boolean {
  const sampleFlag = isSampleBook(book) || book.firstThreeFree === true || book.priceUsd <= 0
  const normalizedBook: PublishedStoreBook = {
    ...book,
    author: book.author?.trim() || DEFAULT_SAMPLE_AUTHOR,
    isSample: book.isSample ?? sampleFlag,
    copyright: book.copyright?.trim() || (sampleFlag ? COPYRIGHT : undefined),
  }
  const existing = loadPublishedStoreBooks()
  const idx = existing.findIndex((item) => item.id === normalizedBook.id)
  const next =
    idx >= 0
      ? existing.map((item) => (item.id === normalizedBook.id ? normalizedBook : item))
      : [normalizedBook, ...existing]
  return savePublishedStoreBooks(next)
}

export function deletePublishedBook(bookId: string): void {
  const existing = loadPublishedStoreBooks()
  const next = existing.filter((item) => item.id !== bookId)
  savePublishedStoreBooks(next)
}

export function isBookOwned(bookId: string): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(`haven-owned-${bookId}`) === 'true'
  } catch {
    return false
  }
}

export function markBookOwnedDemo(book: PublishedStoreBook): void {
  if (typeof window === 'undefined') return
  try {
    const alreadyOwned = isBookOwned(book.id)
    window.localStorage.setItem(`haven-owned-${book.id}`, 'true')

    if (!alreadyOwned) {
      if (book.isOfficialHavenBook) {
        incrementOfficialBookStat(book.id, 'sales')
      } else {
        const list = loadPublishedStoreBooks()
        const updated = list.map((item) =>
          item.id === book.id ? { ...item, sales: (item.sales ?? 0) + 1 } : item
        )
        savePublishedStoreBooks(updated)
      }
    }

    // Unlock full book directly in Library (haven-books)
    const rawLib = window.localStorage.getItem('haven-books')
    const currentLib: Book[] = rawLib ? (JSON.parse(rawLib) as Book[]) : []
    if (Array.isArray(currentLib) && !currentLib.some((b) => b.id === book.id)) {
      const libBook = toReaderBookFromPublished(book)
      window.localStorage.setItem('haven-books', JSON.stringify([libBook, ...currentLib]))
    }
    window.dispatchEvent(new Event('haven-store-change'))
  } catch {
    // ignore storage errors
  }
}

function loadBookStatsMap(): Record<string, BookCounters> {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(STORE_STATS_KEY)
    return raw ? (JSON.parse(raw) as Record<string, BookCounters>) : {}
  } catch {
    return {}
  }
}

function incrementOfficialBookStat(bookId: string, field: keyof BookCounters): void {
  if (typeof window === 'undefined') return
  try {
    const map = loadBookStatsMap()
    const current = map[bookId] ?? { reads: 0, views: 0, sales: 0 }
    map[bookId] = { ...current, [field]: current[field] + 1 }
    window.localStorage.setItem(STORE_STATS_KEY, JSON.stringify(map))
  } catch {
    // ignore
  }
}

export function recordBookView(bookId: string): void {
  if (typeof window === 'undefined') return
  const userBooks = loadPublishedStoreBooks()
  if (userBooks.some((b) => b.id === bookId)) {
    const updated = userBooks.map((b) =>
      b.id === bookId ? { ...b, views: (b.views ?? 0) + 1 } : b
    )
    savePublishedStoreBooks(updated)
  } else {
    incrementOfficialBookStat(bookId, 'views')
  }
}

export function recordBookRead(bookId: string): void {
  if (typeof window === 'undefined') return
  const userBooks = loadPublishedStoreBooks()
  if (userBooks.some((b) => b.id === bookId)) {
    const updated = userBooks.map((b) =>
      b.id === bookId ? { ...b, reads: (b.reads ?? 0) + 1 } : b
    )
    savePublishedStoreBooks(updated)
  } else {
    incrementOfficialBookStat(bookId, 'reads')
  }
}

export function loadAllReviews(): BookReview[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORE_REVIEWS_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? (parsed as BookReview[]) : []
  } catch {
    return []
  }
}

export function getBookReviews(bookId: string): BookReview[] {
  return loadAllReviews().filter((r) => r.bookId === bookId)
}

export function getBookAverageRating(bookId: string, isOfficial?: boolean): {
  average: number
  count: number
} {
  const reviews = getBookReviews(bookId)
  if (reviews.length === 0) {
    return isOfficial ? { average: 4.9, count: 12 } : { average: 0, count: 0 }
  }
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0)
  return {
    average: Math.round((sum / reviews.length) * 10) / 10,
    count: reviews.length,
  }
}

export function addBookReview(
  bookId: string,
  rating: number,
  comment: string,
  authorName = 'HaVen Reader'
): BookReview[] {
  const entry: BookReview = {
    id: `rev-${Date.now().toString(36)}`,
    bookId,
    authorName: authorName.trim() || 'HaVen Reader',
    rating: Math.max(1, Math.min(5, Math.round(rating))),
    comment: comment.trim(),
    createdAt: new Date().toISOString(),
  }
  const all = [entry, ...loadAllReviews()]
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORE_REVIEWS_KEY, JSON.stringify(all))
    } catch {
      // ignore
    }
  }
  return all.filter((r) => r.bookId === bookId)
}

export function saveBookReport(bookId: string, bookTitle: string, reason: string): void {
  if (typeof window === 'undefined') return
  const entry: BookReport = {
    id: `rep-${Date.now().toString(36)}`,
    bookId,
    bookTitle,
    reason: reason.trim() || 'Reported by reader',
    createdAt: new Date().toISOString(),
  }
  try {
    const raw = window.localStorage.getItem(STORE_REPORTS_KEY)
    const existing: BookReport[] = raw ? (JSON.parse(raw) as BookReport[]) : []
    const list = Array.isArray(existing) ? existing : []
    window.localStorage.setItem(STORE_REPORTS_KEY, JSON.stringify([entry, ...list]))
  } catch {
    // ignore
  }
}

export function toReaderBookFromPublished(
  book: PublishedStoreBook,
  sampleOnly = false
): Book {
  const chapterList =
    book.chapters && book.chapters.length > 0
      ? sampleOnly && book.firstThreeFree
        ? book.chapters.slice(0, 3)
        : book.chapters
      : splitBookIntoChapters(book.content, book.title)

  const sampleFlag = sampleOnly || isSampleBook(book) || book.priceUsd <= 0
  return {
    id: book.id,
    title: sampleOnly && book.priceUsd > 0 ? `${book.title} (Sample)` : book.title,
    subtitle: book.subtitle ?? `${book.category} · HaVen Store`,
    author: book.author?.trim() || DEFAULT_SAMPLE_AUTHOR,
    category: book.category,
    progress: 0,
    chapter: 1,
    chapters: Math.max(1, chapterList.length),
    page: 1,
    pages: Math.max(1, chapterList.length),
    status: sampleFlag ? 'Sample' : 'Reading',
    cover: 'cover-lilac',
    age: book.ageRating === '18+' ? '18+' : 'All ages',
    added: true,
    isFree: book.priceUsd <= 0,
    isSample: sampleFlag,
    price: book.priceUsd,
    description: book.description,
    copyright: book.copyright || (sampleFlag ? COPYRIGHT : undefined),
    chapterTitles: chapterList.map((c) => c.title),
  }
}

export function createStoreBookId(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36)
  return `store-${slug || 'book'}-${Date.now().toString(36)}`
}

export function cropImageTo2by3(dataUrl: string, targetWidth = 480): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const targetHeight = Math.round((targetWidth * 3) / 2) // 2:3 aspect ratio
      const targetRatio = 2 / 3
      const srcW = img.naturalWidth
      const srcH = img.naturalHeight
      const srcRatio = srcW / Math.max(1, srcH)

      let sx = 0
      let sy = 0
      let sw = srcW
      let sh = srcH

      if (srcRatio > targetRatio) {
        sw = Math.round(srcH * targetRatio)
        sx = Math.round((srcW - sw) / 2)
      } else {
        sh = Math.round(srcW / targetRatio)
        sy = Math.round((srcH - sh) / 2)
      }

      const canvas = document.createElement('canvas')
      canvas.width = targetWidth
      canvas.height = targetHeight
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve(dataUrl)
        return
      }
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetWidth, targetHeight)
      resolve(canvas.toDataURL('image/jpeg', 0.85))
    }
    img.onerror = () => resolve(dataUrl)
    img.src = dataUrl
  })
}
