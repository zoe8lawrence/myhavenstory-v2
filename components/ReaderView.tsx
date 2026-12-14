'use client'

import { CSSProperties, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  BookOpen,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Flame,
  Globe,
  Highlighter,
  List,
  Lock,
  Maximize2,
  MessageSquare,
  Minus,
  Pause,
  Plus,
  Search,
  Share2,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from 'lucide-react'
import { getBoardHrefForBook } from '@/lib/boards'
import { getWriterEntitlement, loadSavedCurrency } from '@/lib/pricing'
import { WaitlistModal } from '@/components/WaitlistModal'
import { WriterUnlockModal } from '@/components/WriterUnlockModal'
import { chapterNames } from '@/lib/haven'
import type { Book } from '@/lib/haven'
import {
  HIGHLIGHT_COLORS,
  HIGHLIGHT_PALETTE,
  getHighlightSwatch,
  loadBookHighlights,
  renderWithHighlights,
  saveBookHighlights,
  type HighlightColorKey,
  type HighlightMark,
} from '@/lib/readerHighlights'
import {
  looksAfrikaans,
  READER_LANGUAGES,
  readerDefine,
  readerTranslate,
  type ReaderDictResult,
  type ReaderTranslateResult,
} from '@/lib/readerTools'
import {
  COPYRIGHT,
  EMPTY_POEM_PLACEHOLDER,
  I_SCREAM_LOCKED_CTA,
  I_SCREAM_LOCKED_TEASER,
  READER_PAGE_FOOTER_COPYRIGHT,
  getBookChapterMap,
  getStoryQuote,
  isSampleBook,
  type PageBlock,
} from '@/lib/stories'

export { HIGHLIGHT_COLORS }

type ReaderViewProps = {
  book: Book
  page: number
  onPageChange: (page: number) => void
  onBack: () => void
  onToast: (message: string) => void
  onBookmark: () => void
  onHighlight: () => void
  onShare: (quote: string) => void
  storageUsedGb?: number
  storageLimitGb?: number
  openedFromBoard?: { boardId: string; cardTitle: string } | null
  sampleOnly?: boolean
  fromStore?: boolean
}

type ThemeName = 'white' | 'sepia' | 'dark'
type FontName = 'normal' | 'serif' | 'dyslexia'
type ToolMode = 'translate' | 'dictionary'

type ReaderNote = {
  id: string
  page: number
  text: string
}

const FOCUS_STORAGE_KEY = 'haven-reader-focus-mode'
const THEME_STORAGE_KEY = 'haven-reader-theme'

const THEMES: Record<
  ThemeName,
  {
    page: string
    text: string
    outside: string
    focusOutside: string
    border: string
    edge: string
    shadow: string
  }
> = {
  white: {
    page: '#fdfbf5',
    text: '#1a1a1a',
    outside: '#e8e0d0',
    focusOutside: '#f2f2f2',
    border: '#ded5c5',
    edge: '#cfc4b0',
    shadow: 'rgba(42, 32, 20, 0.22)',
  },
  sepia: {
    page: '#f5e6c8',
    text: '#3a2e1f',
    outside: '#2b2118',
    focusOutside: '#2b2118',
    border: '#d9c39b',
    edge: '#c4ab7e',
    shadow: 'rgba(0, 0, 0, 0.45)',
  },
  dark: {
    page: '#2a2a2a',
    text: '#e8e0d0',
    outside: '#0f0f0f',
    focusOutside: '#0f0f0f',
    border: '#3d3d3d',
    edge: '#4d4d4d',
    shadow: 'rgba(0, 0, 0, 0.65)',
  },
}

const FONTS: Record<FontName, string> = {
  normal: 'Georgia, "Times New Roman", serif',
  serif: 'Georgia, "Palatino Linotype", "Book Antiqua", serif',
  dyslexia: 'Verdana, Arial, sans-serif',
}

export function ReaderView({
  book,
  page,
  onPageChange,
  onBack,
  onToast,
  onBookmark,
  onHighlight,
  onShare,
  storageUsedGb = 1.2,
  storageLimitGb = 2,
  openedFromBoard = null,
  sampleOnly = false,
  fromStore = false,
}: ReaderViewProps) {
  const chapterMap = useMemo(() => getBookChapterMap(book.id, sampleOnly), [book.id, sampleOnly])
  const storyPages = chapterMap.pages
  const totalPages = Math.max(1, storyPages.length)

  const [currentPage, setCurrentPage] = useState(() => Math.max(1, Math.min(totalPages, page || book.page || 1)))
  const [fontSize, setFontSize] = useState(15)
  const [fontFamily, setFontFamily] = useState<FontName>('normal')
  const [lineSpacing, setLineSpacing] = useState(1.7)
  const [theme, setTheme] = useState<ThemeName>('white')
  const [isFocusMode, setIsFocusMode] = useState(false)
  const [prefsLoaded, setPrefsLoaded] = useState(false)

  const [searchInside, setSearchInside] = useState('')
  const [noteInput, setNoteInput] = useState('')
  const [notes, setNotes] = useState<ReaderNote[]>([
    { id: 'note-seed', page: 1, text: 'A quiet reminder to keep choosing the next page.' },
  ])
  const [prayerNote, setPrayerNote] = useState('')
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [bookmarkedPages, setBookmarkedPages] = useState<number[]>([])
  const [activeHighlightColor, setActiveHighlightColor] = useState<HighlightColorKey>('lavender')
  const [highlights, setHighlights] = useState<HighlightMark[]>([])
  const [pendingSelection, setPendingSelection] = useState<{
    text: string
    x: number
    y: number
    page: number
  } | null>(null)
  const [mobilePanel, setMobilePanel] = useState<'none' | 'chapters' | 'notes'>('none')

  // Load persisted highlights for this book from localStorage haven_highlights_{bookId}
  useEffect(() => {
    const stored = loadBookHighlights(book.id)
    setHighlights(stored)
  }, [book.id])

  // Floating Translate / Dictionary card state (works in both Normal & Focus Mode)
  const [toolOpen, setToolOpen] = useState<ToolMode | null>(null)
  const [toolInput, setToolInput] = useState('')
  const [fromLang, setFromLang] = useState('en')
  const [toLang, setToLang] = useState('af')
  const [toolLoading, setToolLoading] = useState(false)
  const [toolError, setToolError] = useState('')
  const [translateResult, setTranslateResult] = useState<ReaderTranslateResult | null>(null)
  const [dictResult, setDictResult] = useState<ReaderDictResult | null>(null)
  const [copiedTool, setCopiedTool] = useState(false)
  const [isWriter, setIsWriter] = useState(false)
  const [unlockFeature, setUnlockFeature] = useState<string | null>(null)
  const [buyBookWaitlistOpen, setBuyBookWaitlistOpen] = useState(false)

  useEffect(() => {
    const sync = () => setIsWriter(getWriterEntitlement().isWriter)
    sync()
    window.addEventListener('storage', sync)
    window.addEventListener('haven-entitlement-change', sync)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('haven-entitlement-change', sync)
    }
  }, [])

  const speech = useRef<SpeechSynthesisUtterance | null>(null)
  const spreadRef = useRef<HTMLDivElement | null>(null)
  const capturedSelectionRef = useRef('')

  // Load persisted theme + focus mode from localStorage
  useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY)
      if (savedTheme === 'white' || savedTheme === 'sepia' || savedTheme === 'dark') {
        setTheme(savedTheme)
      }
      const savedFocus = window.localStorage.getItem(FOCUS_STORAGE_KEY)
      if (savedFocus === 'true') {
        setIsFocusMode(true)
      }
    } catch {
      // ignore storage errors
    }
    setPrefsLoaded(true)
  }, [])

  useEffect(() => {
    if (!prefsLoaded) return
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme)
      window.localStorage.setItem(FOCUS_STORAGE_KEY, String(isFocusMode))
    } catch {
      // ignore storage errors
    }
  }, [theme, isFocusMode, prefsLoaded])

  useEffect(() => {
    setCurrentPage(Math.max(1, Math.min(totalPages, page || book.page || 1)))
  }, [book.id, book.page, page, totalPages])

  const currentChapter = book.isShortStory
    ? 0
    : (chapterMap.pageToChapter[currentPage - 1] ??
        Math.min(book.chapters, Math.max(1, Math.ceil((currentPage / totalPages) * book.chapters) || 1)))
  const chapterProgress = Math.round((currentPage / totalPages) * 100)
  const chapterTitle = book.isShortStory
    ? 'Short Story'
    : (book.chapterTitles?.[currentChapter - 1] ?? chapterNames[currentChapter - 1] ?? `Chapter ${currentChapter}`)

  const isBookmarked = bookmarkedPages.includes(currentPage)
  const atFirstPage = currentPage <= 1
  const atLastPage = currentPage >= totalPages
  const leftCopy = storyPages[currentPage - 1] ?? []
  const nextPageSameChapter =
    currentPage < totalPages &&
    chapterMap.pageToChapter[currentPage] === chapterMap.pageToChapter[currentPage - 1]
  const hasRightPage = !isFocusMode && nextPageSameChapter
  const rightCopy = hasRightPage ? (storyPages[currentPage] ?? []) : []
  const pageHighlights = useMemo(() => {
    const exact = highlights.filter((item) => item.page === currentPage)
    const chapterMatch = highlights.filter(
      (item) => item.page !== currentPage && (!item.chapter || item.chapter === chapterTitle)
    )
    return [...exact, ...chapterMatch]
  }, [highlights, currentPage, chapterTitle])

  const nextPageHighlights = useMemo(() => {
    const rightPageNum = currentPage + 1
    const exact = highlights.filter((item) => item.page === rightPageNum)
    const chapterMatch = highlights.filter(
      (item) => item.page !== rightPageNum && (!item.chapter || item.chapter === chapterTitle)
    )
    return [...exact, ...chapterMatch]
  }, [highlights, currentPage, chapterTitle])

  const bookIsSample = sampleOnly || isSampleBook(book)
  const bookCopyright = book.copyright || COPYRIGHT
  const themeColors = THEMES[theme]
  const readingText = useMemo(() => [...leftCopy, ...rightCopy].map((block) => block.text).join(' '), [leftCopy, rightCopy])
  const storagePercent = Math.min(100, Math.max(4, Math.round((storageUsedGb / Math.max(1, storageLimitGb)) * 100)))

  const goToPage = (next: number) => {
    const clamped = Math.max(1, Math.min(totalPages, next))
    setCurrentPage(clamped)
    onPageChange(clamped)
    setPendingSelection(null)
  }

  const goToChapter = (chapter: number) => {
    const anchoredPage = chapterMap.chapterStartPages[chapter - 1]
    const firstPage =
      typeof anchoredPage === 'number'
        ? Math.max(1, Math.min(totalPages, anchoredPage))
        : Math.max(1, Math.min(totalPages, Math.floor(((chapter - 1) / Math.max(1, book.chapters)) * totalPages) + 1))
    goToPage(firstPage)
    const label = book.chapterTitles?.[chapter - 1] ?? chapterNames[chapter - 1] ?? ''
    onToast(`Chapter ${chapter}: ${label}`)
    setMobilePanel('none')
  }

  const toggleFocus = (next?: boolean) => {
    setIsFocusMode((value) => (typeof next === 'boolean' ? next : !value))
    setPendingSelection(null)
    setMobilePanel('none')
  }

  useEffect(() => {
    document.body.classList.toggle('reader-focus-mode', isFocusMode)
    return () => document.body.classList.remove('reader-focus-mode')
  }, [isFocusMode])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)

      if (event.key === 'Escape') {
        if (toolOpen) {
          event.preventDefault()
          setToolOpen(null)
          return
        }
        if (pendingSelection) {
          setPendingSelection(null)
          return
        }
        if (mobilePanel !== 'none') {
          setMobilePanel('none')
          return
        }
        if (isFocusMode) {
          event.preventDefault()
          toggleFocus(false)
        }
        return
      }

      if (typing) return

      if (event.key === 'f' || event.key === 'F') {
        event.preventDefault()
        toggleFocus()
        return
      }

      if (event.key === 'ArrowRight') goToPage(currentPage + 1)
      if (event.key === 'ArrowLeft') goToPage(currentPage - 1)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isFocusMode, pendingSelection, toolOpen, mobilePanel, currentPage, totalPages])

  useEffect(() => () => {
    window.speechSynthesis?.cancel()
  }, [])

  const handleListen = () => {
    if (!isWriter) {
      setUnlockFeature('Text-to-Speech (Read Aloud)')
      return
    }
    if (isSpeaking) {
      window.speechSynthesis?.cancel()
      setIsSpeaking(false)
      onToast('Paused')
      return
    }

    setIsSpeaking(true)
    onToast('Listening')

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(readingText)
    utterance.rate = speed
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)
    speech.current = utterance
    window.speechSynthesis.speak(utterance)
  }

  const handleBookmarkToggle = () => {
    if (isBookmarked) {
      setBookmarkedPages((current) => current.filter((item) => item !== currentPage))
      onToast('Bookmark removed')
      return
    }
    setBookmarkedPages((current) => [...current, currentPage])
    onBookmark()
    onToast('Page bookmarked')
  }

  const saveHighlight = (
    text: string,
    color: HighlightColorKey = activeHighlightColor,
    targetPage = currentPage
  ) => {
    const trimmed = text.trim()
    if (!trimmed) return
    const targetChapterNum = chapterMap.pageToChapter[Math.max(0, targetPage - 1)] ?? currentChapter
    const targetChapterLabel = book.isShortStory
      ? 'Short Story'
      : (book.chapterTitles?.[targetChapterNum - 1] ?? chapterNames[targetChapterNum - 1] ?? chapterTitle)
    setActiveHighlightColor(color)
    setHighlights((current) => {
      const existingIndex = current.findIndex(
        (item) => item.page === targetPage && item.text === trimmed
      )
      const next: HighlightMark[] =
        existingIndex >= 0
          ? current.map((item, idx) => (idx === existingIndex ? { ...item, color } : item))
          : [
              {
                id: `hl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                bookId: book.id,
                chapter: targetChapterLabel,
                page: targetPage,
                text: trimmed,
                color,
              },
              ...current,
            ]
      saveBookHighlights(book.id, next)
      return next
    })
    onHighlight()
    onToast(`Highlighted in ${getHighlightSwatch(color).label}`)
    setPendingSelection(null)
    window.getSelection()?.removeAllRanges()
  }

  const deleteHighlight = (highlightId: string) => {
    setHighlights((current) => {
      const next = current.filter((item) => item.id !== highlightId)
      saveBookHighlights(book.id, next)
      return next
    })
    onToast('Highlight removed')
  }

  const handleHighlightButton = () => {
    const selected = window.getSelection()?.toString().trim()
    saveHighlight(
      selected || getStoryQuote(book.id, currentPage),
      activeHighlightColor,
      pendingSelection?.page ?? currentPage
    )
  }

  const handleAddNote = () => {
    const trimmed = noteInput.trim()
    if (!trimmed) {
      onToast('Write a note first')
      return
    }
    setNotes((current) => [{ id: `note-${Date.now()}`, page: currentPage, text: trimmed }, ...current])
    setNoteInput('')
    onToast('Note added')
  }

  const handleTextSelect = () => {
    const selection = window.getSelection()
    const text = selection?.toString().trim() ?? ''
    if (!text || text.length < 2 || !spreadRef.current) {
      setPendingSelection(null)
      return
    }
    const range = selection?.rangeCount ? selection.getRangeAt(0) : null
    const rect = range?.getBoundingClientRect()
    const parent = spreadRef.current.getBoundingClientRect()

    // Detect exact page (left page vs right page) where user selected text!
    let detectedPage = currentPage
    const anchorNode = selection?.anchorNode
    const anchorEl =
      anchorNode?.nodeType === Node.ELEMENT_NODE
        ? (anchorNode as HTMLElement)
        : anchorNode?.parentElement
    const pageEl = anchorEl?.closest('[data-reader-page]') as HTMLElement | null
    if (pageEl) {
      const parsed = Number(pageEl.getAttribute('data-reader-page'))
      if (Number.isFinite(parsed) && parsed >= 1) {
        detectedPage = parsed
      }
    }

    setPendingSelection({
      text,
      page: detectedPage,
      x: Math.min(Math.max((rect?.left ?? 0) - parent.left + (rect?.width ?? 0) / 2, 110), parent.width - 110),
      y: Math.max((rect?.top ?? 0) - parent.top - 10, 44),
    })
  }

  const captureCurrentSelection = () => {
    capturedSelectionRef.current = window.getSelection()?.toString().trim() ?? ''
  }

  const runTranslateLookup = async (text: string, srcLang: string, dstLang: string) => {
    const cleaned = text.trim()
    if (!cleaned) return
    setToolLoading(true)
    setToolError('')
    setTranslateResult(null)
    setDictResult(null)
    setCopiedTool(false)
    const { result, error } = await readerTranslate(cleaned, srcLang, dstLang)
    if (error) setToolError(error)
    if (result) setTranslateResult(result)
    setToolLoading(false)
  }

  const runDictionaryLookup = async (word: string) => {
    const cleaned = word.trim()
    if (!cleaned) return
    setToolLoading(true)
    setToolError('')
    setDictResult(null)
    setTranslateResult(null)
    setCopiedTool(false)
    const { result, error } = await readerDefine(cleaned)
    if (error) setToolError(error)
    if (result) setDictResult(result)
    setToolLoading(false)
  }

  const openTranslateTool = (preselected?: string) => {
    const text = (preselected ?? capturedSelectionRef.current ?? window.getSelection()?.toString().trim() ?? '').trim()
    capturedSelectionRef.current = ''
    setPendingSelection(null)
    setToolOpen('translate')
    setToolError('')
    setDictResult(null)
    setTranslateResult(null)
    setToolInput(text)

    if (text) {
      const afDetected = looksAfrikaans(text)
      const nextFrom = afDetected ? 'af' : 'en'
      const nextTo = afDetected ? 'en' : toLang === 'en' ? 'af' : toLang
      setFromLang(nextFrom)
      setToLang(nextTo)
      void runTranslateLookup(text, nextFrom, nextTo)
    }
  }

  const openDictionaryTool = (preselected?: string) => {
    const raw = (preselected ?? capturedSelectionRef.current ?? window.getSelection()?.toString().trim() ?? '').trim()
    capturedSelectionRef.current = ''
    setPendingSelection(null)
    const firstWord = raw.split(/\s+/)[0]?.replace(/^[^a-zA-Z]+|[^a-zA-Z'-]+$/g, '') ?? raw
    setToolOpen('dictionary')
    setToolError('')
    setTranslateResult(null)
    setDictResult(null)
    setToolInput(firstWord)
    if (firstWord) {
      void runDictionaryLookup(firstWord)
    }
  }

  const handleCopySelection = async (text: string) => {
    try {
      await navigator.clipboard?.writeText(text)
      onToast('Copied')
    } catch {
      onToast('Copied')
    }
    setPendingSelection(null)
  }

  const handleCopyToolResult = async () => {
    const payload = translateResult
      ? `${translateResult.translated}${translateResult.pronunciation ? `\n${translateResult.pronunciation}` : ''}`
      : dictResult
        ? `${dictResult.word}: ${dictResult.meanings.map((m) => `(${m.partOfSpeech}) ${m.definitions[0]?.definition ?? ''}`).join(' | ')}`
        : ''
    if (!payload) return
    try {
      await navigator.clipboard?.writeText(payload)
      setCopiedTool(true)
      window.setTimeout(() => setCopiedTool(false), 1800)
    } catch {
      // ignore clipboard errors
    }
  }

  const renderPageBlocks = (blocks: PageBlock[], activeHighlights: HighlightMark[], pageNum: number) => {
    if (!blocks.length) {
      return <p className="italic text-[#7b6e91]">{EMPTY_POEM_PLACEHOLDER}</p>
    }
    const hasBodyContent = blocks.some(
      (b) => b.kind !== 'heading' && typeof b.text === 'string' && b.text.trim().length > 0
    )
    const isFirstPageOfBook = pageNum === 1
    const isLastPageOfBook = pageNum === totalPages

    return (
      <>
        {/* Centered Copyright on FIRST page before Chapter ONE / Poem 1 */}
        {bookIsSample && isFirstPageOfBook && (
          <div className="mb-5 rounded-xl border border-[#e5e7eb] bg-[#f9fafb]/90 px-3.5 py-2.5 text-center font-sans text-[11px] font-medium leading-4 text-[#6b7280]">
            {bookCopyright}
          </div>
        )}

        {blocks.map((block, index) => {
          const blockText = block?.text ?? ''
          if (block.kind === 'heading') {
            return (
              <h3
                key={index}
                data-chapter={block.chapter ?? blockText}
                className="story-heading text-center"
              >
                {renderWithHighlights(blockText, activeHighlights)}
              </h3>
            )
          }
          if (block.kind === 'copyright') {
            return (
              <p key={index} className="copyright-block">
                {renderWithHighlights(blockText, activeHighlights)}
              </p>
            )
          }
          if (block.kind === 'poem') {
            if (!blockText.trim()) {
              return (
                <p key={index} data-chapter={block.chapter} className="italic text-[#7b6e91]">
                  {EMPTY_POEM_PLACEHOLDER}
                </p>
              )
            }
            return (
              <div key={index} data-chapter={block.chapter} className="whitespace-pre-line">
                {renderWithHighlights(blockText, activeHighlights)}
              </div>
            )
          }
          if (block.kind === 'locked') {
            return (
              <div
                key={index}
                data-chapter={block.chapter}
                className="my-8 rounded-2xl border-2 border-[#c9a7eb] bg-[#f8f3fd] p-6 text-center font-sans shadow-sm"
              >
                <p className="text-sm font-semibold italic text-[#4e3b73]">
                  &ldquo;{blockText || I_SCREAM_LOCKED_TEASER}&rdquo;
                </p>
                <button
                  type="button"
                  onClick={() => setBuyBookWaitlistOpen(true)}
                  className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-[#7c5cd6] px-5 py-3 text-xs font-extrabold text-white shadow-[0_8px_20px_rgba(124,92,214,0.25)] transition hover:-translate-y-0.5 hover:bg-[#6848c2]"
                >
                  {I_SCREAM_LOCKED_CTA}
                </button>
                <p className="mt-3 text-[11px] font-bold text-[#8f7fa5]">
                  Chapters ONE, TWO &amp; THREE are free to read in Sample Mode.
                </p>
                {bookIsSample && (
                  <p className="mt-4 border-t border-[#e2d4f4] pt-3 text-[10px] font-medium leading-4 text-[#6b7280]">
                    {bookCopyright}
                  </p>
                )}
              </div>
            )
          }
          return (
            <p key={index} data-chapter={block.chapter}>
              {renderWithHighlights(blockText, activeHighlights)}
            </p>
          )
        })}
        {!hasBodyContent && !blocks.some((b) => b.kind === 'poem') && (
          <p className="italic text-[#7b6e91]">{EMPTY_POEM_PLACEHOLDER}</p>
        )}

        {/* Copyright footer on LAST page */}
        {bookIsSample && isLastPageOfBook && !blocks.some((b) => b.kind === 'locked') && (
          <div className="mt-6 border-t border-[#e5e7eb] pt-3 text-center font-sans text-[10px] font-medium leading-4 text-[#6b7280]">
            {bookCopyright}
          </div>
        )}
      </>
    )
  }

  const rootStyle: CSSProperties = {
    background: isFocusMode ? themeColors.focusOutside : themeColors.outside,
  }

  const bookStyle = {
    fontSize: `${fontSize}px`,
    lineHeight: lineSpacing,
    fontFamily: FONTS[fontFamily],
    background: themeColors.page,
    color: themeColors.text,
    letterSpacing: fontFamily === 'dyslexia' ? '0.03em' : undefined,
    '--book-paper': themeColors.page,
    '--book-border': themeColors.border,
    '--book-edge': themeColors.edge,
    '--book-shadow': themeColors.shadow,
  } as CSSProperties

  const chaptersPanelContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-extrabold text-[#2a1a4a]">Chapters</h2>
        <span className="text-xs font-bold text-[#7c5cd6]">
          {book.chapters > 0 ? `${currentChapter}/${book.chapters}` : `${currentPage}/${totalPages}`}
        </span>
      </div>
      <p className="mt-2 line-clamp-2 text-sm font-extrabold text-[#2a1a4a]">{book.title}</p>
      <p className="mt-0.5 text-xs font-semibold text-[#6d6275]">by {book.author}</p>
      <p className="mt-2 text-xs font-extrabold text-[#6848c2]">
        {book.chapters > 0
          ? `Chapter ${currentChapter} of ${book.chapters} • ${chapterProgress}%`
          : `Page ${currentPage} of ${totalPages} • ${chapterProgress}%`}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#d8cbe6]">
        <div className="h-full rounded-full bg-[#7c5cd6] transition-all" style={{ width: `${chapterProgress}%` }} />
      </div>

      <div className="mt-4 max-h-[420px] flex-1 space-y-1 overflow-y-auto pr-1">
        {book.chapters > 0 ? (
          Array.from({ length: book.chapters }, (_, index) => {
            const chapter = index + 1
            const isActive = chapter === currentChapter
            const isLockedChapter = chapterMap.lockedChapters?.includes(chapter) ?? false
            return (
              <button
                type="button"
                key={chapter}
                onClick={() => goToChapter(chapter)}
                className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-bold transition ${
                  isActive
                    ? 'bg-[#7c5cd6] text-white shadow-[0_4px_12px_rgba(124,92,214,0.28)]'
                    : 'text-[#4e435c] hover:bg-[#f6f0fc]'
                }`}
              >
                {isLockedChapter ? (
                  <Lock size={13} className={isActive ? 'text-white' : 'text-[#8f7fa5]'} />
                ) : chapter < currentChapter ? (
                  <Check size={14} className={isActive ? 'text-white' : 'text-[#6a4ac2]'} />
                ) : (
                  <span className={`w-[14px] text-center text-[10px] ${isActive ? 'text-white/90' : 'text-[#8f7fa5]'}`}>
                    {chapter}
                  </span>
                )}
                <span className="truncate">{book.chapterTitles?.[index] ?? chapterNames[index] ?? `Chapter ${chapter}`}</span>
              </button>
            )
          })
        ) : (
          <div className="rounded-xl bg-[#f7f2fc] px-3 py-2.5 text-xs font-bold text-[#6848c2]">
            {`${totalPages} pages · Short Story`}
          </div>
        )}
      </div>

      {/* Storage bar at bottom of Chapters panel */}
      <div className="mt-5 border-t border-[#d8cae6] pt-4">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-xs font-extrabold text-[#4e435c]">Storage</span>
          <span className="text-xs font-bold text-[#7c5cd6]">
            {storageUsedGb} / {storageLimitGb} GB
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-[#d8cbe6]">
          <div className="h-full rounded-full bg-[#7c5cd6]" style={{ width: `${storagePercent}%` }} />
        </div>
      </div>
    </div>
  )

  const notesPanelContent = (
    <div className="flex flex-col">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-extrabold text-[#2a1a4a]">Notes &amp; Highlights</h2>
        <Sparkles size={17} className="text-[#7c5cd6]" />
      </div>

      {/* Quote card with matching pastel tint & left border */}
      {(() => {
        const topHighlight = highlights[0]
        const swatch = getHighlightSwatch(topHighlight?.color)
        return (
          <div
            className="mt-3 rounded-xl border p-3.5 shadow-[0_6px_16px_rgba(42,26,74,0.06)]"
            style={{
              backgroundColor: swatch.tint,
              borderColor: swatch.border,
              borderLeftWidth: '4px',
              borderLeftColor: swatch.border,
              color: swatch.text,
            }}
          >
            <div className="flex items-center justify-between gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.08em]">
              <span className="inline-flex items-center gap-1.5">
                <Highlighter size={13} />
                Saved Quote
              </span>
              <span
                className="h-3 w-3 rounded-full border border-black/10"
                style={{ backgroundColor: swatch.hex }}
                title={swatch.label}
              />
            </div>
            <p className="mt-2 text-xs font-semibold italic leading-5">
              “{topHighlight?.text ?? 'Highlight any sentence on the page to keep it here.'}”
            </p>
            <p className="mt-1.5 text-[10px] font-bold opacity-80">
              Page {topHighlight?.page ?? currentPage} · {swatch.label}
            </p>
          </div>
        )
      })()}

      {/* My Notes + Add Note */}
      <div className="mt-4">
        <span className="flex items-center gap-1.5 text-xs font-extrabold text-[#2a1a4a]">
          <MessageSquare size={14} className="text-[#7c5cd6]" />
          My Notes
        </span>
        <div className="mt-2 space-y-2">
          {notes.slice(0, 3).map((item) => (
            <div key={item.id} className="rounded-xl border border-[#dfd2ef] bg-white p-2.5 text-xs font-semibold leading-5 text-[#4e435c]">
              <p>{item.text}</p>
              <span className="mt-1 block text-[10px] font-bold text-[#8f7fa5]">p. {item.page}</span>
            </div>
          ))}
        </div>
        <textarea
          value={noteInput}
          onChange={(event) => setNoteInput(event.target.value)}
          placeholder="Write a note for this page..."
          className="mt-2 min-h-[60px] w-full resize-none rounded-xl border border-[#d8cae6] bg-white p-2.5 text-xs font-semibold leading-5 text-[#2a1a4a] outline-none placeholder:text-[#9b8bad] focus:border-[#7c5cd6]"
        />
        <button
          type="button"
          onClick={handleAddNote}
          className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#7c5cd6] px-3 py-2 text-xs font-extrabold text-white transition hover:bg-[#6848c2]"
        >
          <Plus size={14} />
          Add Note
        </button>
      </div>

      {/* Highlights (X) */}
      <div className="mt-4 border-t border-[#d8cae6] pt-4">
        <p className="text-xs font-extrabold text-[#2a1a4a]">Highlights ({highlights.length})</p>
        <div className="mt-2 max-h-[200px] space-y-2 overflow-y-auto pr-1 text-xs font-semibold leading-5">
          {highlights.length === 0 ? (
            <p className="rounded-lg bg-white/70 px-2.5 py-2 text-[11px] font-semibold text-[#7b6e91]">
              Select any text on a page and pick a pastel colour to paint it.
            </p>
          ) : (
            highlights.map((item) => {
              const swatch = getHighlightSwatch(item.color)
              return (
                <div
                  key={item.id}
                  style={{
                    backgroundColor: swatch.tint,
                    borderLeftWidth: '4px',
                    borderLeftColor: swatch.border,
                    color: swatch.text,
                  }}
                  className="flex items-start gap-1.5 rounded-lg px-2.5 py-1.5"
                >
                  <button
                    type="button"
                    onClick={() => goToPage(item.page)}
                    className="min-w-0 flex-1 text-left transition hover:opacity-85"
                  >
                    <span className="line-clamp-2 block">“{item.text}”</span>
                    <span className="mt-0.5 flex items-center justify-between text-[10px] font-bold opacity-75">
                      <span>
                        p. {item.page}
                        {item.chapter ? ` · ${item.chapter}` : ''}
                      </span>
                      <span>{swatch.label}</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteHighlight(item.id)}
                    title="Delete highlight"
                    aria-label="Delete highlight"
                    className="mt-0.5 shrink-0 rounded-md p-1 opacity-65 transition hover:bg-black/10 hover:opacity-100"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              )
            })
          )}
        </div>
      </div>

      {/* Prayer Note */}
      <label className="mt-4 block border-t border-[#d8cae6] pt-4">
        <span className="flex items-center gap-1.5 text-xs font-extrabold text-[#2a1a4a]">
          <Flame size={14} className="text-[#7c5cd6]" />
          Prayer Note <span className="text-[10px] font-bold text-[#8f7fa5]">private</span>
        </span>
        <textarea
          value={prayerNote}
          onChange={(event) => setPrayerNote(event.target.value)}
          placeholder="A thought to return to..."
          className="mt-1.5 min-h-[52px] w-full resize-none rounded-xl border border-[#d8cae6] bg-white p-2.5 text-xs font-semibold leading-5 text-[#4e435c] outline-none placeholder:text-[#9b8bad] focus:border-[#7c5cd6]"
        />
      </label>

      <button
        type="button"
        onClick={() => onShare(highlights[0]?.text ?? 'The quiet stillness felt like something real.')}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#c9a7eb] px-3 py-2.5 text-xs font-extrabold text-[#2a1a4a] transition hover:bg-[#b891e2]"
      >
        <Share2 size={14} />
        Share as Image
      </button>
    </div>
  )

  const selectionToolbarPopover = pendingSelection && (
    <div
      className="highlight-popover flex flex-wrap items-center justify-center gap-1.5 !rounded-2xl !px-3 !py-2"
      style={{ left: pendingSelection.x, top: pendingSelection.y }}
      onMouseDown={(event) => event.preventDefault()}
    >
      <button
        type="button"
        onClick={() => void handleCopySelection(pendingSelection.text)}
        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold text-white transition hover:bg-white/15"
      >
        <Copy size={12} />
        Copy
      </button>
      <span className="h-3.5 w-px bg-white/20" />
      <button
        type="button"
        onClick={() => openTranslateTool(pendingSelection.text)}
        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold text-[#e4c9ff] transition hover:bg-white/15"
      >
        <Globe size={12} />
        Translate
      </button>
      <span className="h-3.5 w-px bg-white/20" />
      <button
        type="button"
        onClick={() => {
          if (!isWriter) {
            setPendingSelection(null)
            setUnlockFeature('Dictionary')
            return
          }
          openDictionaryTool(pendingSelection.text)
        }}
        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold text-[#e4c9ff] transition hover:bg-white/15"
      >
        {!isWriter ? <Lock size={11} /> : <BookOpen size={12} />}
        Dictionary
      </button>
      <span className="h-3.5 w-px bg-white/20" />
      <div className="flex items-center gap-1.5" role="group" aria-label="Pastel highlight colors">
        {HIGHLIGHT_PALETTE.map((swatch) => (
          <button
            key={swatch.id}
            type="button"
            onClick={() => saveHighlight(pendingSelection.text, swatch.id, pendingSelection.page)}
            title={swatch.label}
            aria-label={`Highlight in ${swatch.label}`}
            className="inline-flex items-center gap-1 rounded-full border border-white/40 px-2 py-0.5 text-[10px] font-extrabold text-[#2a1a4a] transition hover:scale-105"
            style={{ backgroundColor: swatch.hex }}
          >
            <span
              className="h-2.5 w-2.5 rounded-full border border-black/15"
              style={{ backgroundColor: swatch.hex }}
            />
            <span>{swatch.label}</span>
          </button>
        ))}
      </div>
    </div>
  )

  return (
    <div className={`reader-root ${isFocusMode ? 'reader-is-focus' : ''}`} style={rootStyle}>
      {/* Focus Mode Exit button (top-right corner) */}
      {isFocusMode && (
        <button
          type="button"
          onClick={() => toggleFocus(false)}
          className="exit-focus-btn"
          aria-label="Exit focus mode"
        >
          <X size={14} />
          Exit Focus
        </button>
      )}

      {/* Normal Mode top back/header strip */}
      <div className="reader-chrome mx-auto w-full max-w-[1560px] px-4 pt-3 pb-2 sm:px-6 lg:px-8">
        {openedFromBoard && (
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#c9a7eb] bg-[#f4ecfd] px-3.5 py-2 text-xs font-extrabold text-[#4e2fa1] shadow-sm">
            <span>
              Opened from Board: <strong>{openedFromBoard.cardTitle}</strong>
            </span>
            <Link
              href={`/boards/${openedFromBoard.boardId}`}
              className="inline-flex items-center gap-1 rounded-lg bg-[#7c5cd6] px-3 py-1 text-xs font-extrabold text-white transition hover:bg-[#6848c2]"
            >
              Back to Board ←
            </Link>
          </div>
        )}

        {fromStore && (
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#c9a7eb] bg-[#f4ecfd] px-3.5 py-2 text-xs font-extrabold text-[#4e2fa1] shadow-sm">
            <span>
              {sampleOnly
                ? 'Reading Free Sample (First 3 Chapters) from HaVen Store'
                : 'Opened from HaVen Store'}
            </span>
            <Link
              href={`/store/book/${book.id}`}
              className="inline-flex items-center gap-1 rounded-lg bg-[#7c5cd6] px-3 py-1 text-xs font-extrabold text-white transition hover:bg-[#6848c2]"
            >
              Back to Store Book ←
            </Link>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-extrabold text-[#5f42b5] shadow-sm transition hover:bg-white"
            >
              <ArrowLeft size={15} />
              Back to library
            </button>

            <Link
              href={getBoardHrefForBook(book.id)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#ede6f7] px-3 py-1.5 text-xs font-extrabold text-[#5b3bb3] shadow-sm transition hover:bg-[#7c5cd6] hover:text-white"
            >
              🗺️ See on Board
            </Link>
          </div>

          {/* Mobile toggles for Chapters + Notes */}
          <div className="flex items-center gap-1.5 lg:hidden">
            <button
              type="button"
              onClick={() => setMobilePanel((p) => (p === 'chapters' ? 'none' : 'chapters'))}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-extrabold shadow-sm ${
                mobilePanel === 'chapters' ? 'bg-[#7c5cd6] text-white' : 'bg-white/90 text-[#5f42b5]'
              }`}
            >
              <List size={14} />
              Chapters
            </button>
            <button
              type="button"
              onClick={() => setMobilePanel((p) => (p === 'notes' ? 'none' : 'notes'))}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-extrabold shadow-sm ${
                mobilePanel === 'notes' ? 'bg-[#7c5cd6] text-white' : 'bg-white/90 text-[#5f42b5]'
              }`}
            >
              <MessageSquare size={14} />
              Notes
            </button>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <p
              className="text-xs font-extrabold"
              style={{ color: theme === 'white' ? '#4a4035' : '#e8e0d0' }}
            >
              {book.title} · by {book.author}
            </p>
            {bookIsSample && (
              <span className="rounded-full bg-[#ede6f7] px-2.5 py-0.5 text-[10px] font-extrabold text-[#5f42b5]">
                Sample
              </span>
            )}
          </div>
        </div>

        {/* Mobile slide-down Chapters / Notes drawer */}
        {mobilePanel !== 'none' && (
          <div className="mt-3 rounded-2xl border border-[#d8cae6] bg-[#ede6f7] p-4 shadow-lg lg:hidden">
            <div className="mb-2 flex justify-end">
              <button
                type="button"
                onClick={() => setMobilePanel('none')}
                className="rounded-lg p-1 text-[#5f42b5] hover:bg-white/60"
                aria-label="Close panel"
              >
                <X size={16} />
              </button>
            </div>
            {mobilePanel === 'chapters' ? chaptersPanelContent : notesPanelContent}
          </div>
        )}
      </div>

      {/* Main Reader Body — Single Clean Book Reader Mode */}
      <div className="reader-layout mx-auto grid w-full max-w-[1560px] flex-1 gap-5 px-4 pb-6 sm:px-6 lg:grid-cols-[230px_minmax(0,1fr)_280px] lg:px-8">
        {/* LEFT: Chapters Panel */}
        <aside className="reader-chrome hidden rounded-2xl border border-[#dfd2ef] bg-[#ede6f7] p-4 shadow-[0_8px_24px_rgba(42,26,74,0.08)] lg:flex lg:min-h-[670px] lg:flex-col">
          {chaptersPanelContent}
        </aside>

        {/* CENTER: Top Toolbar + Physical Open Book */}
        <main className="reader-book-stage min-w-0">
          {/* White Top Toolbar above Book */}
          <div className="reader-chrome mx-auto mb-4 flex max-w-[900px] flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e4dced] bg-white px-3 py-2 shadow-[0_6px_18px_rgba(42,26,74,0.08)]">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-0.5 rounded-lg border border-[#ebe3f4] px-1">
                <button
                  type="button"
                  onClick={() => setFontSize((v) => Math.max(12, v - 1))}
                  className="reader-control"
                  aria-label="Decrease font size"
                >
                  <Minus size={14} />
                </button>
                <span className="px-1 text-xs font-extrabold text-[#5f42b5]">{fontSize}px</span>
                <button
                  type="button"
                  onClick={() => setFontSize((v) => Math.min(26, v + 1))}
                  className="reader-control"
                  aria-label="Increase font size"
                >
                  <Plus size={14} />
                </button>
              </div>

              <select
                value={fontFamily}
                onChange={(event) => setFontFamily(event.target.value as FontName)}
                className="reader-select"
                aria-label="Font family"
              >
                <option value="normal">Font: Normal</option>
                <option value="serif">Font: Serif</option>
                <option value="dyslexia">Font: Dyslexia</option>
              </select>

              <select
                value={String(lineSpacing)}
                onChange={(event) => setLineSpacing(Number(event.target.value))}
                className="reader-select"
                aria-label="Line spacing"
              >
                <option value="1.5">Tight spacing</option>
                <option value="1.7">Line spacing</option>
                <option value="1.95">Loose spacing</option>
              </select>

              {/* Paper Theme Dots: White / Cream (Sepia) / Black (Dark) */}
              <div className="flex items-center gap-1.5 pl-1">
                {(
                  [
                    { id: 'white', label: 'Light paper theme', bg: '#fdfbf5' },
                    { id: 'sepia', label: 'Sepia paper theme', bg: '#f5e6c8' },
                    { id: 'dark', label: 'Dark paper theme', bg: '#2a2a2a' },
                  ] as const
                ).map((tone) => (
                  <button
                    type="button"
                    key={tone.id}
                    onClick={() => setTheme(tone.id)}
                    style={{ backgroundColor: tone.bg }}
                    className={`h-6 w-6 rounded-full border-2 transition ${
                      theme === tone.id ? 'scale-110 border-[#7c5cd6] ring-2 ring-[#c9a7eb]' : 'border-[#c7bccf]'
                    }`}
                    aria-label={tone.label}
                    title={tone.label}
                  />
                ))}
              </div>
            </div>

            {/* Right controls: Translate | Dictionary | Focus */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onMouseDown={captureCurrentSelection}
                onClick={() => openTranslateTool()}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-extrabold transition ${
                  toolOpen === 'translate'
                    ? 'border-[#7c5cd6] bg-[#ede6f7] text-[#5f42b5]'
                    : 'border-[#e4dced] bg-[#faf7fe] text-[#5a5566] hover:bg-[#f1e9fb] hover:text-[#5f42b5]'
                }`}
              >
                <Globe size={13} />
                Translate
              </button>
              <button
                type="button"
                onMouseDown={captureCurrentSelection}
                onClick={() => {
                  if (!isWriter) {
                    setUnlockFeature('Dictionary')
                    return
                  }
                  openDictionaryTool()
                }}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-extrabold transition ${
                  toolOpen === 'dictionary'
                    ? 'border-[#7c5cd6] bg-[#ede6f7] text-[#5f42b5]'
                    : 'border-[#e4dced] bg-[#faf7fe] text-[#5a5566] hover:bg-[#f1e9fb] hover:text-[#5f42b5]'
                }`}
              >
                {!isWriter ? <Lock size={12} /> : <BookOpen size={13} />}
                Dictionary
              </button>
              <button
                type="button"
                onClick={() => toggleFocus(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#7c5cd6] px-3 py-1.5 text-xs font-extrabold text-white transition hover:bg-[#6848c2]"
                aria-label="Enter focus mode"
                title="Focus mode (F)"
              >
                <Maximize2 size={13} />
                Focus
              </button>
            </div>
          </div>

          {/* Physical Open Book Container */}
          <div className="relative mx-auto w-full" style={{ maxWidth: isFocusMode ? '760px' : '900px' }}>
            {/* Focus Mode hover Prev / Next arrows */}
            {isFocusMode && (
              <>
                <button
                  type="button"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={atFirstPage}
                  aria-label="Previous page"
                  className="focus-nav-arrow focus-nav-prev"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={atLastPage}
                  aria-label="Next page"
                  className="focus-nav-arrow focus-nav-next"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}

            <div
              ref={spreadRef}
              className={`book-spread ${isFocusMode ? 'is-single' : 'is-spread'}`}
              style={bookStyle}
              onMouseUp={handleTextSelect}
            >
              {/* Center Spine / Binding Fold (two-page spread only, hidden in Focus Mode & mobile) */}
              <div className="book-spine" aria-hidden="true" />

              {/* Left Page (or Single Page in Focus Mode / Mobile) */}
              <article className="book-page book-page-left" data-reader-page={currentPage}>
                <p className="page-kicker">PAGE {currentPage}</p>
                {renderPageBlocks(leftCopy, pageHighlights, currentPage)}
                <span className="page-number">{currentPage}</span>
                <span className="page-copyright-footer">{READER_PAGE_FOOTER_COPYRIGHT}</span>
              </article>

              {/* Right Page (visible >=768px in Normal Mode; hidden in Focus Mode & mobile) */}
              <article className="book-page book-page-right" data-reader-page={currentPage + 1}>
                {hasRightPage ? (
                  <>
                    <p className="page-kicker">PAGE {currentPage + 1}</p>
                    {renderPageBlocks(rightCopy, nextPageHighlights, currentPage + 1)}
                    <span className="page-number">{currentPage + 1}</span>
                    <span className="page-copyright-footer">{READER_PAGE_FOOTER_COPYRIGHT}</span>
                  </>
                ) : (
                  <>
                    <div className="flex h-full flex-col items-center justify-center text-center opacity-40">
                      <BookOpen size={24} />
                      <p className="mt-2 font-sans text-xs font-bold uppercase tracking-[0.16em]">End of section</p>
                    </div>
                    <span className="page-copyright-footer">{READER_PAGE_FOOTER_COPYRIGHT}</span>
                  </>
                )}
              </article>

              {/* Floating Selection Toolbar: Copy | Translate | Dictionary | 6 Pastel Highlight Swatches */}
              {selectionToolbarPopover}
            </div>
          </div>

          {/* Search inside book */}
          <div className="reader-chrome mx-auto mt-4 flex max-w-[900px] items-center gap-2 rounded-xl border border-[#e4dced] bg-white/95 p-2 shadow-sm">
            <Search size={15} className="ml-2 text-[#8f7fa5]" />
            <input
              value={searchInside}
              onChange={(event) => setSearchInside(event.target.value)}
              placeholder="Find in book"
              className="min-w-0 flex-1 bg-transparent text-xs font-semibold text-[#2a1a4a] outline-none"
            />
            {searchInside && (
              <span className="pr-2 text-[11px] font-bold text-[#7c5cd6]">
                {readingText.toLowerCase().includes(searchInside.toLowerCase()) ? 'Match on page' : 'No matches'}
              </span>
            )}
          </div>
        </main>

        {/* RIGHT: Notes & Highlights Panel */}
        <aside className="reader-chrome hidden rounded-2xl border border-[#dfd2ef] bg-[#ede6f7] p-4 shadow-[0_8px_24px_rgba(42,26,74,0.08)] lg:block">
          {notesPanelContent}
        </aside>
      </div>

      {/* Floating Translate / Dictionary Card over Page (works in Normal Mode AND Focus Mode!) */}
      {toolOpen && (
        <div className="fixed inset-x-4 bottom-20 z-[95] mx-auto w-full max-w-[430px] rounded-2xl border border-[#c9a7eb] bg-white p-4 text-[#2a1a4a] shadow-[0_22px_55px_rgba(42,26,74,0.28)] sm:right-6 sm:left-auto sm:mx-0">
          <div className="flex items-center justify-between gap-2 border-b border-[#efe7f9] pb-2.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setToolOpen('translate')
                  setToolError('')
                  setDictResult(null)
                }}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold transition ${
                  toolOpen === 'translate' ? 'bg-[#c9a7eb] text-[#2a1a4a]' : 'text-[#6d6275] hover:bg-[#f4eefb]'
                }`}
              >
                <Globe size={13} />
                Translate
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!isWriter) {
                    setToolOpen(null)
                    setUnlockFeature('Dictionary')
                    return
                  }
                  setToolOpen('dictionary')
                  setToolError('')
                  setTranslateResult(null)
                }}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold transition ${
                  toolOpen === 'dictionary' ? 'bg-[#c9a7eb] text-[#2a1a4a]' : 'text-[#6d6275] hover:bg-[#f4eefb]'
                }`}
              >
                {!isWriter ? <Lock size={12} /> : <BookOpen size={13} />}
                Dictionary
              </button>
            </div>
            <button
              type="button"
              onClick={() => setToolOpen(null)}
              className="rounded-lg p-1 text-[#8f7fa5] hover:bg-[#f4eefb] hover:text-[#2a1a4a]"
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>

          <div className="mt-3 space-y-2.5">
            <input
              value={toolInput}
              onChange={(event) => setToolInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  if (toolOpen === 'translate') void runTranslateLookup(toolInput, fromLang, toLang)
                  else void runDictionaryLookup(toolInput)
                }
              }}
              placeholder="Enter word/phrase"
              className="w-full rounded-xl border border-[#dcc8f3] bg-[#faf7fe] px-3 py-2 text-xs font-semibold text-[#2a1a4a] outline-none focus:border-[#7c5cd6] focus:bg-white"
            />

            {toolOpen === 'translate' ? (
              <div className="grid grid-cols-[1fr_1fr_auto] items-end gap-1.5">
                <label className="block">
                  <span className="mb-0.5 block text-[10px] font-extrabold text-[#8f7fa5]">From</span>
                  <select
                    value={fromLang}
                    onChange={(event) => setFromLang(event.target.value)}
                    className="w-full rounded-lg border border-[#dcc8f3] bg-white px-2 py-1.5 text-[11px] font-bold text-[#2a1a4a] outline-none"
                  >
                    {READER_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>{l.label}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-0.5 block text-[10px] font-extrabold text-[#8f7fa5]">To</span>
                  <select
                    value={toLang}
                    onChange={(event) => setToLang(event.target.value)}
                    className="w-full rounded-lg border border-[#dcc8f3] bg-white px-2 py-1.5 text-[11px] font-bold text-[#2a1a4a] outline-none"
                  >
                    {READER_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>{l.label}</option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  disabled={toolLoading || !toolInput.trim()}
                  onClick={() => void runTranslateLookup(toolInput, fromLang, toLang)}
                  className="rounded-lg bg-[#7c5cd6] px-3 py-1.5 text-xs font-extrabold text-white transition hover:bg-[#6848c2] disabled:opacity-50"
                >
                  Translate
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={toolLoading || !toolInput.trim()}
                onClick={() => void runDictionaryLookup(toolInput)}
                className="w-full rounded-lg bg-[#7c5cd6] px-3 py-2 text-xs font-extrabold text-white transition hover:bg-[#6848c2] disabled:opacity-50"
              >
                Define
              </button>
            )}

            {toolLoading && (
              <p className="text-xs font-bold text-[#6848c2]">
                {toolOpen === 'translate' ? 'Translating...' : 'Looking up...'}
              </p>
            )}

            {toolError && <p className="text-xs font-bold text-[#b42318]">{toolError}</p>}

            {translateResult && (
              <div className="space-y-1.5 rounded-xl border border-[#c9a7eb] bg-[#f4eefb] p-3">
                <p className="text-[11px] font-bold text-[#6d6275]">
                  Original ({translateResult.fromLabel}): <span className="text-[#2a1a4a]">{translateResult.original}</span>
                </p>
                <p className="text-sm font-extrabold text-[#2a1a4a]">
                  {translateResult.translated}
                </p>
                {translateResult.pronunciation && (
                  <p className="text-[11px] font-bold text-[#6848c2]">{translateResult.pronunciation}</p>
                )}
                <div className="flex items-center gap-2 pt-1.5">
                  <button
                    type="button"
                    onClick={() => void handleCopyToolResult()}
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#5f42b5] shadow-sm hover:bg-[#ede6f7]"
                  >
                    {copiedTool ? <Check size={12} /> : <Copy size={12} />}
                    {copiedTool ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
                      window.speechSynthesis.cancel()
                      const u = new SpeechSynthesisUtterance(translateResult.translated)
                      u.lang = translateResult.speechLang
                      window.speechSynthesis.speak(u)
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#5f42b5] shadow-sm hover:bg-[#ede6f7]"
                  >
                    <Volume2 size={12} />
                    Listen
                  </button>
                  <button
                    type="button"
                    onClick={() => setToolOpen(null)}
                    className="ml-auto rounded-lg px-2.5 py-1 text-[11px] font-extrabold text-[#6d6275] hover:bg-white"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}

            {dictResult && (
              <div className="max-h-56 space-y-2 overflow-y-auto rounded-xl border border-[#c9a7eb] bg-[#f4eefb] p-3">
                <div className="flex flex-wrap items-baseline gap-1.5 border-b border-[#dfd2ef] pb-1.5">
                  <span className="text-sm font-extrabold text-[#2a1a4a]">{dictResult.word}</span>
                  {dictResult.pronunciation && (
                    <span className="text-xs font-semibold text-[#7c5cd6]">{dictResult.pronunciation}</span>
                  )}
                </div>
                {dictResult.meanings.map((m, idx) => (
                  <div key={`${m.partOfSpeech}-${idx}`} className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className="inline-block rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold text-[#5f42b5]">
                        {m.partOfSpeech}
                      </span>
                      {m.isOldOrRare && <span className="text-[10px] font-bold text-[#8f7fa5]">(Old / Rare)</span>}
                    </div>
                    {m.definitions.map((d, dIdx) => (
                      <div key={dIdx} className="space-y-0.5">
                        <p className="text-xs font-semibold leading-5 text-[#2a1a4a]">{d.definition}</p>
                        {d.example && (
                          <p className="border-l-2 border-[#a98ce3] pl-2 text-[11px] italic text-[#5a5566]">
                            “{d.example}”
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ))}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => void handleCopyToolResult()}
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#5f42b5] shadow-sm hover:bg-[#ede6f7]"
                  >
                    {copiedTool ? <Check size={12} /> : <Copy size={12} />}
                    {copiedTool ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setToolOpen(null)}
                    className="ml-auto rounded-lg px-2.5 py-1 text-[11px] font-extrabold text-[#6d6275] hover:bg-white"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* BOTTOM PURPLE TOOLBAR */}
      <div className="reader-chrome sticky bottom-0 z-20 border-t border-[#b897e6] bg-[#7c5cd6] px-3 py-3 shadow-[0_-6px_24px_rgba(42,26,74,0.16)] sm:px-6">
        <div className="mx-auto flex max-w-[1040px] flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => goToPage(currentPage - 1)}
            disabled={atFirstPage}
            className="reader-pill-btn"
            aria-label="Previous Page"
          >
            <ChevronLeft size={16} />
            <span className="hidden sm:inline">Previous Page</span>
          </button>

          <button
            type="button"
            onClick={handleBookmarkToggle}
            className={`reader-pill-btn ${isBookmarked ? 'is-active' : ''}`}
            aria-label="Bookmark"
          >
            <Bookmark size={15} fill={isBookmarked ? 'currentColor' : 'none'} />
            <span className="hidden sm:inline">{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
          </button>

          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-extrabold text-white">
            Page {currentPage} of {totalPages}
          </span>

          <button
            type="button"
            onClick={handleHighlightButton}
            className="reader-pill-btn"
            aria-label="Highlight"
          >
            <Highlighter size={15} />
            <span className="hidden sm:inline">Highlight</span>
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleListen}
              className={`reader-pill-btn ${isSpeaking ? 'is-active' : ''}`}
              aria-label={isSpeaking ? 'Pause' : 'Listen'}
            >
              {!isWriter ? <Lock size={14} /> : isSpeaking ? <Pause size={15} /> : <Volume2 size={15} />}
              <span className="hidden sm:inline">{isSpeaking ? 'Pause' : 'Listen'}</span>
            </button>
            <select
              value={speed}
              onChange={(event) => setSpeed(Number(event.target.value))}
              className="hidden h-9 rounded-full border border-white/40 bg-white/90 px-2 text-[11px] font-extrabold text-[#4f359e] md:block"
              aria-label="Listening speed"
            >
              <option value={0.75}>0.75x</option>
              <option value={1}>1x</option>
              <option value={1.5}>1.5x</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => goToPage(currentPage + 1)}
            disabled={atLastPage}
            className="reader-pill-btn"
            aria-label="Next Page"
          >
            <span className="hidden sm:inline">Next Page</span>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
      <WriterUnlockModal
        open={unlockFeature !== null}
        featureName={unlockFeature ?? undefined}
        onClose={() => setUnlockFeature(null)}
      />

      <WaitlistModal
        open={buyBookWaitlistOpen}
        planLabel="I Scream Full Book — $10"
        currency={loadSavedCurrency()}
        onClose={() => setBuyBookWaitlistOpen(false)}
      />
    </div>
  )
}
