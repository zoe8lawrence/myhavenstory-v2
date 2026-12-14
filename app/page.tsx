'use client'

// TODO Week 2: Connect to Supabase
import { ChangeEvent, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, BarChart3, Bell, BookOpen, Bookmark, Check, ChevronDown, Download, FileText, Flame, FolderPlus, Headphones, Library, Menu, MoreHorizontal, PenLine, Plus, Quote, Share2, Sparkles, Store, Trash2, Upload, X } from 'lucide-react'
import { PRICE, LAUNCH_LIMIT, FULL_PRICE } from '@/src/config'
import { BookmarkCard } from '@/components/BookmarkCard'
import { BookCard } from '@/components/BookCard'
import { HavenHeader } from '@/components/HavenHeader'
import { HavenSidebar } from '@/components/HavenSidebar'
import { ReaderView } from '@/components/ReaderView'
import { StorageSettingsView } from '@/components/StorageSettingsView'
import { StoreView } from '@/components/StoreView'
import { WriterUnlockModal } from '@/components/WriterUnlockModal'
import { HaVenWriteView } from '@/components/write/HaVenWriteView'
import { StoreBook, toLibraryBook } from '@/lib/books'
import { ALLOWED_STORE_BOOK_IDS, BEYOND_WORDS_BOOK, Bookmark as BookmarkType, Book, demoBooks, demoBookmarks, I_SCREAM_NOVEL_BOOK, View } from '@/lib/haven'
import { DEFAULT_STORAGE_USED_GB, getStorageTier, STORAGE_PLAN_KEY, type StorageTier, type StorageTierId } from '@/lib/storage'
import { findStoreBookById, toReaderBookFromPublished } from '@/lib/storeCatalog'
import { getBookChapterMap } from '@/lib/stories'
import { loadJournalStudioPages, type JournalStudioPage } from '@/lib/journalStudio'

const filters = ['All', 'Reading', 'Want to Read', 'Finished', 'DNF']

export default function Home() {
  const [view, setView] = useState<View>('library')
  const [books, setBooks] = useState<Book[]>(demoBooks)
  const [bookmarks, setBookmarks] = useState<BookmarkType[]>(demoBookmarks)
  const [pages, setPages] = useState<Record<string, number>>({})
  const [selectedBook, setSelectedBook] = useState<Book>(demoBooks[0])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [filter, setFilter] = useState('All')
  const [bookmarkFilter, setBookmarkFilter] = useState('All Bookmarks')
  const [lowData, setLowData] = useState(false)
  const [ageFilter, setAgeFilter] = useState(false)
  const [shelves, setShelves] = useState(['Read later', 'Favorites'])
  const [shelfBooks, setShelfBooks] = useState<Record<string, string[]>>({})
  const [droppedBook, setDroppedBook] = useState<Book | null>(null)
  const [toast, setToast] = useState('')
  const [payOpen, setPayOpen] = useState(false)
  const [addOpen, setAddOpen] = useState(false)
  const [shareQuote, setShareQuote] = useState('')
  const [fileName, setFileName] = useState('')
  const [sort, setSort] = useState('Recently Read')
  const [ready, setReady] = useState(false)
  const [bedtime, setBedtime] = useState(false)
  const [storagePlanId, setStoragePlanId] = useState<StorageTierId>('2gb')
  const [storageNotice, setStorageNotice] = useState('')
  const [openedFromBoard, setOpenedFromBoard] = useState<{ boardId: string; cardTitle: string } | null>(null)
  const [readerSampleOnly, setReaderSampleOnly] = useState(false)
  const [readerFromStore, setReaderFromStore] = useState(false)

  useEffect(() => {
    let resolvedBooks: Book[] = demoBooks
    let resolvedPages: Record<string, number> = {}
    try {
      const storedBooks = localStorage.getItem('haven-books')
      const storedBookmarks = localStorage.getItem('haven-bookmarks')
      const storedPages = localStorage.getItem('haven-pages')
      const storedShelves = localStorage.getItem('haven-shelves')
      const storedShelfBooks = localStorage.getItem('haven-shelf-books')
      const storedStoragePlan = localStorage.getItem(STORAGE_PLAN_KEY)
      if (storedBooks) {
        const parsedBooks = JSON.parse(storedBooks) as Book[]
        // Migrate old IDs (my-poetry -> Beyond Words — Sample, i-scream -> I Scream — Sample Novel) and strip dummy books
        const migratedById = new Map<string, Book>()
        for (const b of parsedBooks) {
          if (b.id === 'i-scream' || b.id === 'i-scream-novel') {
            migratedById.set('i-scream-novel', {
              ...I_SCREAM_NOVEL_BOOK,
              progress: b.progress ?? I_SCREAM_NOVEL_BOOK.progress,
              page: b.page ?? 1,
              chapter: b.chapter || 1,
              status: b.status ?? 'Reading',
            })
          } else if (b.id === 'my-poetry') {
            migratedById.set('my-poetry', {
              ...BEYOND_WORDS_BOOK,
              progress: b.progress ?? 0,
              page: b.page ?? 1,
              chapter: b.chapter ?? 1,
              status: b.status ?? 'Reading',
            })
          } else if (
            b.id.startsWith('upload-') ||
            b.id.startsWith('write-') ||
            b.id.startsWith('store-')
          ) {
            migratedById.set(b.id, b)
          }
        }
        // Ensure both official Free Samples exist in Library: 1) I Scream — Novel Sample, 2) Beyond Words — Sample
        if (!migratedById.has('i-scream-novel')) {
          migratedById.set('i-scream-novel', I_SCREAM_NOVEL_BOOK)
        }
        if (!migratedById.has('my-poetry')) {
          migratedById.set('my-poetry', BEYOND_WORDS_BOOK)
        }
        const cleanedBooks = Array.from(migratedById.values())
        const finalBooks = cleanedBooks.length ? cleanedBooks : demoBooks
        resolvedBooks = finalBooks
        setBooks(finalBooks)
        setSelectedBook(finalBooks[0])
      }
      if (storedBookmarks) {
        const parsedMarks = JSON.parse(storedBookmarks) as BookmarkType[]
        const cleanedMarks = parsedMarks
          .map((m) => (m.bookId === 'i-scream' ? { ...m, bookId: 'i-scream-novel' } : m))
          .filter(
            (m) =>
              ALLOWED_STORE_BOOK_IDS.has(m.bookId) ||
              m.bookId.startsWith('upload-') ||
              m.bookId.startsWith('write-')
          )
        setBookmarks(cleanedMarks)
      }
      if (storedPages) {
        const parsedPages = JSON.parse(storedPages) as Record<string, number>
        if (parsedPages['i-scream'] && !parsedPages['i-scream-novel']) {
          parsedPages['i-scream-novel'] = parsedPages['i-scream']
          delete parsedPages['i-scream']
        }
        resolvedPages = parsedPages
        setPages(parsedPages)
      }
      if (storedShelves) setShelves(JSON.parse(storedShelves) as string[])
      if (storedShelfBooks) setShelfBooks(JSON.parse(storedShelfBooks) as Record<string, string[]>)
      if (storedStoragePlan) setStoragePlanId(getStorageTier(storedStoragePlan).id)
      setLowData(localStorage.getItem('haven-low-data') === 'true')
      setAgeFilter(localStorage.getItem('haven-age-filter') === 'true')
    } catch {
      setToast('Your library is ready')
    }

    // Handle deep link from HaVen Boards ("Open in Book"), Store, or /read/[id]
    try {
      const params = new URLSearchParams(window.location.search)
      const pathMatch = window.location.pathname.match(/^\/read\/([^/]+)/)
      const readBookId = (pathMatch ? decodeURIComponent(pathMatch[1]) : null) || params.get('read')
      if (readBookId) {
        const isSample = params.get('sample') === '1'
        const isFromStore = params.get('fromStore') === '1'
        const fallbackCatalog = [I_SCREAM_NOVEL_BOOK, BEYOND_WORDS_BOOK]
        let targetBook =
          resolvedBooks.find((b) => b.id === readBookId) ??
          fallbackCatalog.find((b) => b.id === readBookId)

        if (!targetBook) {
          const published = findStoreBookById(readBookId)
          if (published) {
            targetBook = toReaderBookFromPublished(published, isSample)
          }
        }

        if (targetBook) {
          const requestedChapter = (params.get('chapter') ?? '').trim()
          const chapterMap = getBookChapterMap(targetBook.id, isSample)
          const totalPages = Math.max(1, chapterMap.pages.length)
          let targetPage = 1

          if (requestedChapter && targetBook.chapterTitles?.length) {
            const normalizedReq = requestedChapter.toLowerCase().replace(/^chapter\s+/i, '').trim()
            const chapterIdx = targetBook.chapterTitles.findIndex((title) => {
              const normalizedTitle = title.toLowerCase().replace(/^chapter\s+/i, '').trim()
              return normalizedTitle === normalizedReq || title.toLowerCase() === requestedChapter.toLowerCase()
            })
            if (chapterIdx >= 0) {
              const anchored = chapterMap.chapterStartPages[chapterIdx]
              targetPage =
                typeof anchored === 'number'
                  ? Math.max(1, Math.min(totalPages, anchored))
                  : Math.max(
                      1,
                      Math.min(
                        totalPages,
                        Math.floor((chapterIdx / Math.max(1, targetBook.chapters)) * totalPages) + 1
                      )
                    )
            }
          }

          setSelectedBook(targetBook)
          setPages({ ...resolvedPages, [targetBook.id]: targetPage })
          setReaderSampleOnly(isSample)
          setReaderFromStore(isFromStore)
          setView('reader')

          const fromBoard = params.get('fromBoard')
          if (fromBoard) {
            setOpenedFromBoard({
              boardId: fromBoard,
              cardTitle: params.get('card') || targetBook.title,
            })
          }
        }
      } else {
        const requestedView = params.get('view')
        if (
          requestedView === 'library' ||
          requestedView === 'bookmarks' ||
          requestedView === 'reader' ||
          requestedView === 'stats' ||
          requestedView === 'settings' ||
          requestedView === 'write'
        ) {
          if (requestedView === 'reader') {
            const defaultReading =
              resolvedBooks.find((b) => b.id === 'i-scream-novel') ??
              resolvedBooks.find((b) => b.status === 'Reading') ??
              resolvedBooks[0]
            if (defaultReading) {
              setSelectedBook(defaultReading)
            }
          }
          setView(requestedView)
        }
      }
    } catch {
      // ignore invalid URL params
    }

    setBedtime(new Date().getHours() >= 21)
    setReady(true)
  }, [])

  useEffect(() => { if (ready) localStorage.setItem('haven-books', JSON.stringify(books)) }, [books, ready])
  useEffect(() => { if (ready) localStorage.setItem('haven-bookmarks', JSON.stringify(bookmarks)) }, [bookmarks, ready])
  useEffect(() => { if (ready) localStorage.setItem('haven-pages', JSON.stringify(pages)) }, [pages, ready])
  useEffect(() => { if (ready) { localStorage.setItem('haven-low-data', String(lowData)); localStorage.setItem('haven-age-filter', String(ageFilter)) } }, [lowData, ageFilter, ready])
  useEffect(() => { if (ready) { localStorage.setItem('haven-shelves', JSON.stringify(shelves)); localStorage.setItem('haven-shelf-books', JSON.stringify(shelfBooks)) } }, [shelves, shelfBooks, ready])
  useEffect(() => { if (ready) localStorage.setItem(STORAGE_PLAN_KEY, storagePlanId) }, [storagePlanId, ready])
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(''), 2600); return () => window.clearTimeout(timer) }, [toast])

  const showToast = (message: string) => setToast(message)
  const openBook = (book: Book, targetPage?: number) => { setOpenedFromBoard(null); setReaderSampleOnly(false); setReaderFromStore(false); setSelectedBook(book); setPages((current) => ({ ...current, [book.id]: targetPage ?? current[book.id] ?? book.page })); setView('reader') }
  const currentPage = pages[selectedBook.id] ?? selectedBook.page
  const filteredBooks = useMemo(() => books.filter((book) => {
    const matchesSearch = `${book.title} ${book.subtitle ?? ''} ${book.author}`.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = category === 'All' || book.category === category
    const matchesStatus = filter === 'All' || book.status === filter
    const matchesAge = !ageFilter || book.age !== '18+'
    return matchesSearch && matchesCategory && matchesStatus && matchesAge
  }).sort((a, b) => sort === 'Title' ? a.title.localeCompare(b.title) : sort === 'Progress' ? b.progress - a.progress : b.progress - a.progress), [books, search, category, filter, ageFilter, sort])

  const currentBookmarkFilter = bookmarkFilter === 'All Bookmarks' ? bookmarks : bookmarks.filter((bookmark) => bookmark.type === bookmarkFilter.replace('s', ''))
  const activeBookmarks = currentBookmarkFilter.length ? currentBookmarkFilter : bookmarks
  const getBook = (id: string) => books.find((book) => book.id === id) ?? demoBooks[0]

  const handleBookmark = () => {
    const existing = bookmarks.some((bookmark) => bookmark.bookId === selectedBook.id && bookmark.page === currentPage)
    if (existing) { showToast('Already bookmarked'); return }
    setBookmarks((current) => [{ id: `mark-${Date.now()}`, bookId: selectedBook.id, page: currentPage, quote: 'A quiet page worth returning to.', date: 'Just now', type: 'Highlight' }, ...current])
    showToast('Bookmarked')
  }

  const handleHighlight = () => {
    setBookmarks((current) => [{ id: `highlight-${Date.now()}`, bookId: selectedBook.id, page: currentPage, quote: 'The quiet stillness felt like something real.', date: 'Just now', type: 'Highlight' }, ...current])
    showToast('Highlighted in lavender')
  }

  const handleAddBook = () => {
    if (!fileName) { showToast('Choose an EPUB or PDF first'); return }
    const title = fileName.replace(/\.(epub|pdf)$/i, '') || 'Untitled Book'
    const added: Book = { id: `upload-${Date.now()}`, title, author: 'Added to HaVen', category: 'Non-Fiction', progress: 0, chapter: 1, chapters: 12, page: 1, pages: 180, status: 'Want to Read', cover: 'cover-lilac', age: 'All ages', added: true }
    setBooks((current) => [added, ...current])
    setFileName('')
    setAddOpen(false)
    showToast(`${title} added to My Books`)
  }

  const handleCreateShelf = () => {
    const name = window.prompt('Name your new shelf')
    if (name?.trim()) { setShelves((current) => [...current, name.trim()]); showToast('Shelf created') }
  }

  const handleDropBook = (shelf: string) => {
    if (!droppedBook) return
    setShelfBooks((current) => ({ ...current, [shelf]: [...(current[shelf] ?? []), droppedBook.id] }))
    showToast(`${droppedBook.title} added to ${shelf}`)
    setDroppedBook(null)
  }

  const handleFile = (event: ChangeEvent<HTMLInputElement>) => setFileName(event.target.files?.[0]?.name ?? '')
  const handleDownload = (book: Book) => { localStorage.setItem(`haven-offline-${book.id}`, 'true'); showToast(`${book.title} is ready offline`) }
  const handleDeleteBookmark = (id: string) => { setBookmarks((current) => current.filter((bookmark) => bookmark.id !== id)); showToast('Bookmark deleted') }
  const handleEditBookmark = (bookmark: BookmarkType) => { const updated = window.prompt('Edit your note', bookmark.quote); if (updated?.trim()) setBookmarks((current) => current.map((item) => item.id === bookmark.id ? { ...item, quote: updated.trim() } : item)) }
  const handleShareImage = (quote: string) => setShareQuote(quote)
  const libraryBookIds = useMemo(() => new Set(books.map((book) => book.id)), [books])
  const handleAddFreeStoreBook = (storeBook: StoreBook) => {
    if (books.some((book) => book.id === storeBook.id)) {
      showToast(`${storeBook.title} is already in My Books`)
      return
    }
    setBooks((current) => [toLibraryBook(storeBook), ...current])
    showToast(`${storeBook.title} added to My Books`)
  }
  const handleReadStoreBook = (storeBook: StoreBook) => {
    const existing = books.find((book) => book.id === storeBook.id)
    if (existing) {
      openBook(existing)
      return
    }
    const added = toLibraryBook(storeBook)
    setBooks((current) => [added, ...current])
    showToast(`${storeBook.title} added to My Books`)
    openBook(added)
  }
  const handleOpenStoreLibraryBook = (bookId: string) => {
    const existing = books.find((book) => book.id === bookId)
    if (existing) openBook(existing)
  }
  const activeStorageTier = getStorageTier(storagePlanId)
  const handleSelectStorageTier = (tier: StorageTier) => {
    setStoragePlanId(tier.id)
    try { localStorage.setItem(STORAGE_PLAN_KEY, tier.id) } catch {}
    if (tier.isFree) {
      setStorageNotice('')
      showToast('Switched to 2GB included storage')
      return
    }
    const message = 'Coming soon — +10GB one-time pack ($19 / £15 / R349) will unlock when checkout opens.'
    setStorageNotice(message)
    showToast(message)
  }

  if (view === 'write') {
    return <>
      <HaVenWriteView onBackToLibrary={() => setView('library')} onOpenSettings={() => setView('settings')} onToast={showToast} />
      {toast && <div className="toast"><Check size={16} />{toast}</div>}
    </>
  }

  return <div className="min-h-screen bg-[#F3F0FF] text-[#4A3B7A]">
    <HavenHeader view={view} setView={setView} search={search} setSearch={setSearch} onPay={() => setPayOpen(true)} onNotify={() => showToast('You are all caught up')} onProfile={() => setView('settings')} />
    {bedtime && view !== 'reader' && <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 border-b border-[#DDD5F7] bg-[#E6E0FF] px-4 py-2 text-xs font-bold text-[#4A3B7A] sm:px-8"><span><Flame size={14} className="mr-1 inline" />It’s 9pm, switch to Night Mode?</span><button onClick={() => { setView('reader'); setBedtime(false) }} className="rounded-lg bg-[#4A3B7A] px-3 py-1.5 text-[11px] font-bold text-white">Open reader</button></div>}
    {view === 'reader' ? (
      <div>
        <div className="border-b border-[#DDD5F7] bg-[#E6E0FF]/70 px-4 py-2.5 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#4A3B7A]">
            <span className="flex items-center gap-2">
              <BookOpen size={15} className="text-[#4A3B7A]" />
              <span>Continue Reading: {selectedBook.title}</span>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-[#4A3B7A]">
                {selectedBook.progress}% complete
              </span>
            </span>
            <button
              type="button"
              onClick={() => setView('library')}
              className="rounded-lg border border-[#B8A9E6] bg-white px-3 py-1 text-[11px] font-bold text-[#4A3B7A] hover:bg-[#F3F0FF]"
            >
              Back to My Books
            </button>
          </div>
        </div>
        <ReaderView book={selectedBook} page={currentPage} onPageChange={(page) => setPages((current) => ({ ...current, [selectedBook.id]: page }))} onBack={() => { setOpenedFromBoard(null); setReaderSampleOnly(false); setReaderFromStore(false); setView('library') }} onToast={showToast} onBookmark={handleBookmark} onHighlight={handleHighlight} onShare={handleShareImage} storageUsedGb={DEFAULT_STORAGE_USED_GB} storageLimitGb={activeStorageTier.capacityGb} openedFromBoard={openedFromBoard} sampleOnly={readerSampleOnly} fromStore={readerFromStore} />
      </div>
    ) : <div className="app-shell"><HavenSidebar category={category} setCategory={setCategory} lowData={lowData} setLowData={setLowData} ageFilter={ageFilter} setAgeFilter={setAgeFilter} shelves={shelves} onCreateShelf={handleCreateShelf} onDropBook={handleDropBook} droppedBook={droppedBook} storageUsedGb={DEFAULT_STORAGE_USED_GB} storageLimitGb={activeStorageTier.capacityGb} onOpenStorage={() => setView('settings')} /><main className="min-w-0 flex-1">
      {view === 'library' && <LibraryView books={filteredBooks} allBooks={books} filter={filter} setFilter={setFilter} sort={sort} setSort={setSort} lowData={lowData} onOpen={openBook} onAddShelf={(book) => setDroppedBook(book)} onDownload={handleDownload} onDragStart={setDroppedBook} onAddBook={() => setAddOpen(true)} onToast={showToast} />}
      {view === 'store' && <StoreView libraryBookIds={libraryBookIds} search={search} category={category} ageFilter={ageFilter} lowData={lowData} onAddFree={handleAddFreeStoreBook} onReadBook={handleReadStoreBook} onOpenLibraryBook={handleOpenStoreLibraryBook} />}
      {view === 'bookmarks' && <BookmarksView bookmarks={activeBookmarks} getBook={getBook} bookmarkFilter={bookmarkFilter} setBookmarkFilter={setBookmarkFilter} onOpen={(bookmark) => openBook(getBook(bookmark.bookId), bookmark.page)} onDelete={handleDeleteBookmark} onEdit={handleEditBookmark} />}
      {view === 'stats' && <StatsView books={books} onOpen={openBook} />}
      {view === 'settings' && <StorageSettingsView selectedTierId={storagePlanId} usedGb={DEFAULT_STORAGE_USED_GB} upgradeNotice={storageNotice} onSelectTier={handleSelectStorageTier} onBack={() => setView('library')} />}
    </main></div>}
    <MobileTabs view={view} setView={setView} />
    {toast && <div className="toast"><Check size={16} />{toast}</div>}
    <WriterUnlockModal open={payOpen} featureName="Writer Studio" onClose={() => setPayOpen(false)} />
    {addOpen && <Modal onClose={() => setAddOpen(false)} title="Add a book"><div className="rounded-2xl border-2 border-dashed border-[#B8A9E6] bg-[#F3F0FF] p-7 text-center"><Upload className="mx-auto text-[#4A3B7A]" size={28} /><p className="mt-3 text-sm font-extrabold text-[#4A3B7A]">Bring your next read</p><p className="mt-1 text-xs font-semibold text-[#6B5B9A]">EPUB or PDF · stored privately in this browser</p><label className="mt-4 inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-[#E6E0FF] px-4 text-sm font-extrabold text-[#4A3B7A]">Choose file<input type="file" accept=".epub,.pdf" onChange={handleFile} className="hidden" /></label>{fileName && <p className="mt-3 truncate text-xs font-bold text-[#4A3B7A]">{fileName}</p>}</div><button onClick={handleAddBook} className="mt-5 h-10 w-full rounded-xl bg-[#4A3B7A] px-4 text-sm font-extrabold text-white hover:bg-[#3A2D63]">Add to My Books</button></Modal>}
    {shareQuote && <Modal onClose={() => setShareQuote('')} title="Share your page"><div className="share-card"><Sparkles size={22} className="text-[#4A3B7A]" /><p className="mt-5 text-center text-xl font-extrabold leading-8 text-[#4A3B7A]">“{shareQuote}”</p><p className="mt-5 text-center text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#6B5B9A]">My Haven Story · a page worth keeping</p></div><button onClick={() => showToast('Share image ready to save')} className="mt-5 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#4A3B7A] px-4 text-sm font-extrabold text-white"><Download size={16} />Download image</button></Modal>}
  </div>
}

function LibraryView({ books, allBooks, filter, setFilter, sort, setSort, lowData, onOpen, onAddShelf, onDownload, onDragStart, onAddBook, onToast }: { books: Book[]; allBooks: Book[]; filter: string; setFilter: (value: string) => void; sort: string; setSort: (value: string) => void; lowData: boolean; onOpen: (book: Book) => void; onAddShelf: (book: Book) => void; onDownload: (book: Book) => void; onDragStart: (book: Book) => void; onAddBook: () => void; onToast: (message: string) => void }) {
  const [librarySection, setLibrarySection] = useState<'books' | 'journals'>('books')
  const [savedJournals, setSavedJournals] = useState<JournalStudioPage[]>([])

  useEffect(() => {
    const syncJournals = () => setSavedJournals(loadJournalStudioPages())
    syncJournals()
    window.addEventListener('haven-journals-updated', syncJournals)
    window.addEventListener('storage', syncJournals)
    return () => {
      window.removeEventListener('haven-journals-updated', syncJournals)
      window.removeEventListener('storage', syncJournals)
    }
  }, [])

  const readingBook = allBooks.find((book) => book.status === 'Reading') ?? allBooks[0]
  const readingChapterLabel = readingBook
    ? readingBook.chapterTitles?.[Math.max(0, readingBook.chapter - 1)] ?? `Chapter ${readingBook.chapter || 1}`
    : ''
  return <div className="mx-auto grid max-w-[1500px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:px-8 xl:grid-cols-[minmax(0,1fr)_320px]"><section className="min-w-0">
    {/* Library Section Switcher: My Books | My Journals */}
    <div className="mb-5 inline-flex items-center gap-1 rounded-xl border border-[#DDD5F7] bg-[#E6E0FF] p-1">
      <button
        type="button"
        onClick={() => setLibrarySection('books')}
        className={`h-9 rounded-lg px-4 text-xs font-extrabold transition ${librarySection === 'books' ? 'bg-white text-[#4A3B7A] shadow-sm' : 'text-[#6B5B9A] hover:text-[#4A3B7A]'}`}
      >
        My Books ({allBooks.length})
      </button>
      <button
        type="button"
        onClick={() => setLibrarySection('journals')}
        className={`h-9 rounded-lg px-4 text-xs font-extrabold transition ${librarySection === 'journals' ? 'bg-white text-[#4A3B7A] shadow-sm' : 'text-[#6B5B9A] hover:text-[#4A3B7A]'}`}
      >
        My Journals ({savedJournals.length})
      </button>
    </div>

    {librarySection === 'books' ? (
      <>
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="eyebrow">Your reading room</p><h1 className="font-serif-brand mt-1 text-[28px] font-bold leading-tight text-[#4A3B7A]">My Books</h1><p className="mt-1 text-sm font-semibold text-[#6B5B9A]">Continue your reading journey — {allBooks.filter((book) => book.status === 'Reading').length} books in progress</p></div><button onClick={onAddBook} className="button-secondary self-start"><Plus size={16} />Add Book</button></div><div className="mb-5 flex flex-wrap items-center gap-2"><div className="no-scrollbar flex min-w-0 flex-1 gap-1 overflow-x-auto rounded-xl bg-[#E6E0FF] p-1">{filters.map((item) => <button key={item} onClick={() => setFilter(item)} className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-extrabold transition ${filter === item ? 'bg-white text-[#4A3B7A] shadow-sm' : 'text-[#6B5B9A] hover:text-[#4A3B7A]'}`}>{item}</button>)}</div><select value={sort} onChange={(event) => setSort(event.target.value)} className="select-control"><option>Recently Read</option><option>Title</option><option>Progress</option></select></div>{books.length ? <div className="book-grid">{books.map((book) => <BookCard key={book.id} book={book} lowData={lowData} onOpen={onOpen} onAddShelf={onAddShelf} onDownload={onDownload} onDragStart={onDragStart} />)}</div> : <EmptyState onReset={() => setFilter('All')} />}
      </>
    ) : (
      <>
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">HaVen Journal Studio</p>
            <h1 className="font-serif-brand mt-1 text-[28px] font-bold leading-tight text-[#4A3B7A]">My Journals</h1>
            <p className="mt-1 text-sm font-semibold text-[#6B5B9A]">Visual journal spreads saved from HaVen Journal Studio</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/journal" className="button-secondary">All Journals</Link>
            <Link href="/journal/studio" className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#4A3B7A] px-4 text-xs font-bold text-white transition hover:bg-[#3A2D63]"><Plus size={15} />Open Studio</Link>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {savedJournals.map((sp) => (
            <article key={sp.id} className="flex flex-col justify-between rounded-2xl border border-[#DDD5F7] bg-white p-5 shadow-sm">
              <div>
                <span className="inline-flex rounded-full bg-[#E6E0FF] px-2.5 py-0.5 text-[10px] font-bold text-[#4A3B7A]">
                  {sp.template === 'flourish' ? 'Quick Junk Journal' : sp.template === 'happydownloads' ? 'Travel Highlight Spread' : 'Studio Spread'}
                </span>
                <h2 className="font-serif-brand mt-2.5 text-[18px] font-bold text-[#4A3B7A]">{sp.title}</h2>
                <p className="mt-1 text-xs font-medium text-[#6B5B9A]">
                  {sp.images.length} stickers/photos · {sp.texts.length} notes · {sp.shapes.length} highlight blocks
                </p>
              </div>
              <Link href={`/journal/studio?id=${encodeURIComponent(sp.id)}`} className="mt-4 inline-flex h-10 items-center justify-center rounded-xl bg-[#4A3B7A] px-4 text-xs font-bold text-white transition hover:bg-[#3A2D63]">
                Open in Journal Studio →
              </Link>
            </article>
          ))}
        </div>
      </>
    )}
  </section><aside className="space-y-5">{readingBook && <div className="rounded-2xl border border-[#DDD5F7] bg-[#E6E0FF] p-5"><div className="flex items-center justify-between"><p className="eyebrow">Pick up where you left off</p><BookOpen size={17} className="text-[#4A3B7A]" /></div><div className="mt-4 flex gap-3"><div className={`${readingBook.cover} cover-art h-28 w-20 shrink-0 rounded-xl`}><span className="sr-only">{readingBook.title}</span></div><div className="min-w-0"><h2 className="line-clamp-2 text-[16px] font-extrabold text-[#4A3B7A]">{readingBook.title}</h2><p className="mt-1 text-xs font-semibold text-[#6B5B9A]">by {readingBook.author}</p><p className="mt-4 text-xs font-extrabold text-[#4A3B7A]">{readingChapterLabel}</p><p className="mt-1 text-xs font-bold text-[#6B5B9A]">{readingBook.progress}% complete</p></div></div><button onClick={() => onOpen(readingBook)} className="mt-4 h-10 w-full rounded-xl bg-[#4A3B7A] px-3 text-sm font-bold text-white transition hover:bg-[#3A2D63]">Continue Reading</button></div>}<div className="rounded-2xl border border-[#DDD5F7] bg-white p-5"><div className="flex items-center justify-between"><h2 className="text-[16px] font-extrabold text-[#4A3B7A]">Notes & Highlights</h2><Quote size={17} className="text-[#B8A9E6]" /></div><p className="mt-4 text-sm font-semibold italic leading-6 text-[#5E4E8E]">“The room held its breath.”</p><p className="mt-3 text-xs font-extrabold text-[#4A3B7A]">2 highlights · 1 note</p></div><div className="rounded-2xl border border-[#DDD5F7] bg-white p-5"><div className="flex items-center justify-between"><h2 className="text-[16px] font-extrabold text-[#4A3B7A]">Recently Finished</h2><ArrowUpRight size={16} className="text-[#7E6DB0]" /></div><div className="mt-4 grid grid-cols-2 gap-3">{allBooks.filter((book) => book.status === 'Finished').slice(0, 2).map((book) => <button key={book.id} onClick={() => onOpen(book)} className="text-left"><div className={`${book.cover} cover-art h-20 rounded-xl`} /><p className="mt-2 line-clamp-1 text-xs font-extrabold text-[#4A3B7A]">{book.title}</p><p className="mt-1 text-[10px] font-bold text-[#7E6DB0]">Finished</p></button>)}</div></div><div className="grid grid-cols-2 gap-2"><button onClick={onAddBook} className="button-secondary"><Plus size={15} />Add Book</button><button onClick={() => onToast('Audiobook controls are ready for your next title')} className="button-secondary"><Headphones size={15} />Listen</button></div></aside></div>
}

function BookmarksView({ bookmarks, getBook, bookmarkFilter, setBookmarkFilter, onOpen, onDelete, onEdit }: { bookmarks: BookmarkType[]; getBook: (id: string) => Book; bookmarkFilter: string; setBookmarkFilter: (value: string) => void; onOpen: (bookmark: BookmarkType) => void; onDelete: (id: string) => void; onEdit: (bookmark: BookmarkType) => void }) {
  const preview = bookmarks[0] ?? demoBookmarks[0]
  const previewBook = getBook(preview.bookId)
  const filters = ['All Bookmarks', 'Highlights', 'Notes', 'Prayer Notes', 'Verses']
  return <div className="mx-auto grid max-w-[1500px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[180px_minmax(0,1fr)] lg:px-8 xl:grid-cols-[210px_minmax(0,1fr)_280px]"><aside className="hidden lg:block"><p className="eyebrow">Collections</p><h1 className="font-serif-brand mt-1 text-[20px] font-bold text-[#4A3B7A]">Bookmarks</h1><div className="mt-5 space-y-1">{filters.map((item) => <button key={item} onClick={() => setBookmarkFilter(item)} className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-extrabold transition ${bookmarkFilter === item ? 'bg-[#E6E0FF] text-[#4A3B7A]' : 'text-[#6B5B9A] hover:bg-[#E6E0FF]/50'}`}>{item}<span className="text-[10px] text-[#7E6DB0]">{item === 'All Bookmarks' ? 6 : item === 'Highlights' ? 3 : 1}</span></button>)}</div><div className="mt-8 border-t border-[#DDD5F7] pt-5"><p className="eyebrow">By book</p><div className="mt-3 space-y-3">{Array.from(new Set(bookmarks.map((bookmark) => bookmark.bookId))).slice(0, 4).map((id) => <button key={id} onClick={() => setBookmarkFilter('All Bookmarks')} className="flex w-full items-center gap-2 text-left"><div className={`${getBook(id).cover} cover-art h-9 w-7 shrink-0 rounded-md`} /><span className="line-clamp-2 text-xs font-bold text-[#4A3B7A]">{getBook(id).title}</span></button>)}</div></div></aside><section className="min-w-0"><div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="eyebrow">Saved for later</p><h1 className="font-serif-brand mt-1 text-[28px] font-bold leading-tight text-[#4A3B7A]">{bookmarks.length} Bookmarks</h1><p className="mt-1 text-sm font-semibold text-[#6B5B9A]">A gentle trail through your favourite pages.</p></div><select className="select-control self-start"><option>Most Recent</option><option>By Book</option><option>By Type</option></select></div><div className="no-scrollbar mb-5 flex gap-1 overflow-x-auto rounded-xl bg-[#E6E0FF] p-1 lg:hidden">{filters.map((item) => <button key={item} onClick={() => setBookmarkFilter(item)} className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-extrabold ${bookmarkFilter === item ? 'bg-white text-[#4A3B7A]' : 'text-[#6B5B9A]'}`}>{item}</button>)}</div>{bookmarks.length ? <div className="bookmark-grid">{bookmarks.map((bookmark) => <BookmarkCard key={bookmark.id} bookmark={bookmark} book={getBook(bookmark.bookId)} onOpen={onOpen} onDelete={onDelete} onEdit={onEdit} />)}</div> : <EmptyState onReset={() => setBookmarkFilter('All Bookmarks')} />}</section><aside className="hidden rounded-2xl border border-[#DDD5F7] bg-[#E6E0FF] p-5 xl:block"><p className="eyebrow">Preview · Page {preview.page}</p><div className={`${previewBook.cover} cover-art mt-4 h-44 rounded-xl`} /><h2 className="mt-4 text-[18px] font-extrabold text-[#4A3B7A]">{previewBook.title}</h2><p className="mt-1 text-xs font-bold text-[#6B5B9A]">{previewBook.author}</p><p className="mt-5 text-sm font-semibold italic leading-6 text-[#4A3B7A]">“{preview.quote}”</p><button onClick={() => onOpen(preview)} className="mt-6 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#4A3B7A] px-3 text-sm font-bold text-white"><BookOpen size={16} />Jump to Page</button><button onClick={() => window.print()} className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#B8A9E6] bg-white px-3 text-xs font-bold text-[#4A3B7A]"><Download size={15} />Export Notes as PDF</button></aside></div>
}

function StatsView({ books, onOpen }: { books: Book[]; onOpen: (book: Book) => void }) {
  const bars = [38, 62, 47, 80, 55, 92, 68]
  const inProgressBooks = books.filter((book) => book.status === 'Reading')
  const recentlyRead = [...books].sort((a, b) => b.progress - a.progress)
  const averageProgress = books.length
    ? Math.round(books.reduce((sum, b) => sum + (b.progress || 0), 0) / books.length)
    : 0

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Your rhythm</p>
          <h1 className="font-serif-brand mt-1 text-[28px] font-bold leading-tight text-[#4A3B7A]">
            Your Reading Stats
          </h1>
          <p className="mt-1 text-sm font-semibold text-[#6B5B9A]">
            Small pages add up to a meaningful month.
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#E6E0FF] px-3.5 py-2 text-xs font-bold text-[#4A3B7A]">
          <Sparkles size={14} />
          Top genre: Fiction
        </span>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-3">
        <StatCard label="Books in progress" value={String(inProgressBooks.length)} detail={`${books.length} books in library`} icon={<Library size={18} />} />
        <StatCard label="Average % complete" value={`${averageProgress}%`} detail="Across your reading list" icon={<BookOpen size={18} />} />
        <StatCard label="Time reading" value="18 hrs" detail="4,200 pages read this month" icon={<Flame size={18} />} />
      </div>

      {/* Recently Read & % Complete */}
      <section className="mt-5 rounded-2xl border border-[#DDD5F7] bg-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif-brand text-[20px] font-bold text-[#4A3B7A]">Recently Read</h2>
            <p className="mt-0.5 text-xs font-semibold text-[#7E6DB0]">Books in progress and completion percentage</p>
          </div>
          <span className="rounded-full bg-[#E6E0FF] px-3 py-1 text-xs font-bold text-[#4A3B7A]">
            {inProgressBooks.length} in progress
          </span>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {recentlyRead.map((book) => (
            <div key={book.id} className="flex items-center justify-between gap-3 rounded-2xl border border-[#DDD5F7] bg-[#F3F0FF]/60 p-4">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-extrabold text-[#4A3B7A]">{book.title}</p>
                <p className="text-xs font-semibold text-[#6B5B9A]">by {book.author}</p>
                <div className="mt-2.5 flex items-center gap-2">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#E6E0FF]">
                    <div
                      className="h-full rounded-full bg-[#4A3B7A]"
                      style={{ width: `${Math.max(4, book.progress)}%` }}
                    />
                  </div>
                  <span className="text-xs font-extrabold text-[#4A3B7A]">{book.progress}% complete</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpen(book)}
                className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-[#4A3B7A] px-3.5 text-xs font-bold text-white transition hover:bg-[#3A2D63]"
              >
                Continue
              </button>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <section className="rounded-2xl border border-[#DDD5F7] bg-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif-brand text-[20px] font-bold text-[#4A3B7A]">Pages read</h2>
              <p className="mt-1 text-xs font-semibold text-[#7E6DB0]">Last 7 days</p>
            </div>
            <BarChart3 className="text-[#4A3B7A]" size={21} />
          </div>
          <div className="mt-8 flex h-48 items-end justify-between gap-2 border-b border-[#E6E0FF] pb-0">
            {bars.map((height, index) => (
              <div key={height + index} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <div className="w-full max-w-11 rounded-t-lg bg-[#B8A9E6] transition hover:bg-[#4A3B7A]" style={{ height: `${height}%` }} />
                <span className="text-[10px] font-bold text-[#7E6DB0]">{['M', 'T', 'W', 'T', 'F', 'S', 'S'][index]}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[#DDD5F7] bg-[#E6E0FF] p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif-brand text-[20px] font-bold text-[#4A3B7A]">Reading streak</h2>
              <p className="mt-1 text-xs font-semibold text-[#6B5B9A]">Keep the pages turning softly.</p>
            </div>
            <Flame className="text-[#4A3B7A]" size={21} />
          </div>
          <div className="mt-6 grid grid-cols-7 gap-2">
            {Array.from({ length: 28 }, (_, index) => (
              <div key={index} className={`aspect-square rounded-lg ${index % 7 === 0 || index % 5 === 0 || index > 20 ? 'bg-[#4A3B7A]' : 'bg-[#D3C8F7]'}`} />
            ))}
          </div>
          <div className="mt-5 flex items-center justify-between">
            <p className="text-2xl font-extrabold text-[#4A3B7A]">5 days</p>
            <p className="text-xs font-bold text-[#6B5B9A]">Longest streak: 12</p>
          </div>
        </section>
      </div>
    </div>
  )
}

function StatCard({ label, value, detail, icon }: { label: string; value: string; detail: string; icon: React.ReactNode }) { return <div className="rounded-2xl border border-[#DDD5F7] bg-white p-5"><div className="flex items-center justify-between"><p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#7E6DB0]">{label}</p><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#E6E0FF] text-[#4A3B7A]">{icon}</span></div><p className="mt-4 text-3xl font-extrabold text-[#4A3B7A]">{value}</p><p className="mt-1 text-xs font-bold text-[#6B5B9A]">{detail}</p></div> }
function EmptyState({ onReset }: { onReset: () => void }) { return <div className="rounded-2xl border border-dashed border-[#B8A9E6] bg-[#F3F0FF] p-12 text-center"><FileText className="mx-auto text-[#B8A9E6]" size={28} /><h2 className="mt-3 text-lg font-extrabold text-[#4A3B7A]">Nothing here yet</h2><p className="mt-1 text-sm font-semibold text-[#6B5B9A]">Try a different filter to bring your pages back.</p><button onClick={onReset} className="mt-4 h-10 rounded-xl bg-[#4A3B7A] px-4 text-xs font-bold text-white">Show everything</button></div> }
function MobileTabs({ view, setView }: { view: View; setView: (view: View) => void }) { return <nav className="mobile-tabs">{([{ id: 'library', label: 'Books', icon: Library }, { id: 'store', label: 'Store', icon: Store }, { id: 'write', label: 'Write', icon: PenLine }, { id: 'bookmarks', label: 'Saved', icon: Bookmark }, { id: 'reader', label: 'Reader', icon: BookOpen }, { id: 'stats', label: 'Stats', icon: BarChart3 }] as const).map(({ id, label, icon: Icon }) => <button key={id} onClick={() => setView(id)} className={view === id ? 'mobile-tab-active' : ''}><Icon size={19} /><span>{label}</span></button>)}</nav> }
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) { return <div className="modal-backdrop"><div className="modal-card"><div className="flex items-center justify-between"><h2 className="text-[20px] font-bold text-[#4A3B7A]">{title}</h2><button onClick={onClose} className="rounded-lg p-2 text-[#6B5B9A] hover:bg-[#E6E0FF]" aria-label="Close"><X size={18} /></button></div>{children}</div></div> }
