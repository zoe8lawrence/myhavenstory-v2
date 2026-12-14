'use client'

import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  BookOpen,
  FileText,
  Image as ImageIcon,
  Lock,
  Sparkles,
  Upload,
} from 'lucide-react'
import {
  getActiveWriterPrice,
  getWriterEntitlement,
  loadSavedCurrency,
  saveCurrency,
  type CurrencyCode,
} from '@/lib/pricing'
import {
  STORE_CATEGORIES,
  createStoreBookId,
  cropImageTo2by3,
  findStoreBookById,
  formatCurrencyAmount,
  pickCoverGradient,
  splitBookIntoChapters,
  upsertPublishedBook,
  type PublishedStoreBook,
  type StoreAgeRating,
  type StoreCategory,
} from '@/lib/storeCatalog'
import { COPYRIGHT, DEFAULT_SAMPLE_AUTHOR } from '@/lib/stories'
import { StoreNav } from '@/components/store/StoreNav'

const MAX_DESC_CHARS = 500
const MAX_COVER_BYTES = 5 * 1024 * 1024

export function PublishBookView() {
  const router = useRouter()
  const [currency, setCurrency] = useState<CurrencyCode>('USD')
  const [isWriter, setIsWriter] = useState(false)
  const [founderCount, setFounderCount] = useState(0)
  const [ready, setReady] = useState(false)

  // Editing existing book support (?edit=id)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [existingBookMeta, setExistingBookMeta] = useState<PublishedStoreBook | null>(null)

  // Form fields (Books only)
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState(DEFAULT_SAMPLE_AUTHOR)
  const [coverImage, setCoverImage] = useState<string | undefined>(undefined)
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<StoreCategory>('Novel')
  const [tagsText, setTagsText] = useState('')
  const [priceUsd, setPriceUsd] = useState<number>(10)
  const [firstThreeFree, setFirstThreeFree] = useState(true)
  const [content, setContent] = useState('')
  const [ageRating, setAgeRating] = useState<StoreAgeRating>('All Ages')
  const [errorMsg, setErrorMsg] = useState('')

  const coverInputRef = useRef<HTMLInputElement | null>(null)
  const txtInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    const sync = () => {
      const ent = getWriterEntitlement()
      setIsWriter(ent.isWriter)
      setFounderCount(ent.founderCount)
      setCurrency(loadSavedCurrency())
    }
    sync()

    try {
      const params = new URLSearchParams(window.location.search)
      const editId = params.get('edit')
      if (editId) {
        const found = findStoreBookById(editId)
        if (found && found.isAuthorMe) {
          setEditingId(found.id)
          setExistingBookMeta(found)
          setTitle(found.title)
          setAuthor(found.author || DEFAULT_SAMPLE_AUTHOR)
          setCoverImage(found.coverImage)
          setDescription(found.description)
          setCategory(found.category)
          setTagsText(found.tags.join(', '))
          setPriceUsd(found.priceUsd)
          setFirstThreeFree(found.firstThreeFree)
          setContent(found.content)
          setAgeRating(found.ageRating)
        }
      }
    } catch {
      // ignore invalid query
    }

    setReady(true)
    window.addEventListener('storage', sync)
    window.addEventListener('haven-entitlement-change', sync)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('haven-entitlement-change', sync)
    }
  }, [])

  function handleCurrencyChange(next: CurrencyCode) {
    setCurrency(next)
    saveCurrency(next)
  }

  const parsedTags = useMemo(
    () =>
      tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 5),
    [tagsText]
  )

  const detectedChapters = useMemo(
    () => splitBookIntoChapters(content, title.trim() || 'Chapter 1'),
    [content, title]
  )

  const previewGradient = useMemo(
    () => pickCoverGradient(title.trim() || 'HaVen Store Book'),
    [title]
  )

  const writerShareUsd = Math.round(priceUsd * 0.85 * 100) / 100
  const havenShareUsd = Math.round(priceUsd * 0.15 * 100) / 100
  const activeWriterPrice = getActiveWriterPrice(currency, founderCount)

  function handleCoverUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setErrorMsg('Please choose a JPG, PNG, or WEBP cover image.')
      return
    }
    if (file.size > MAX_COVER_BYTES) {
      setErrorMsg('Cover image must be 5MB or smaller.')
      return
    }
    setErrorMsg('')
    const reader = new FileReader()
    reader.onload = async () => {
      const raw = typeof reader.result === 'string' ? reader.result : ''
      if (!raw) return
      const cropped = await cropImageTo2by3(raw, 480)
      setCoverImage(cropped)
    }
    reader.readAsDataURL(file)
  }

  function handleTxtUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setContent(reader.result)
      }
    }
    reader.readAsText(file)
  }

  function handlePublish(event: FormEvent) {
    event.preventDefault()
    setErrorMsg('')

    const cleanTitle = title.trim()
    if (!cleanTitle) {
      setErrorMsg('Please enter a Book Title.')
      return
    }

    if (!content.trim()) {
      setErrorMsg('Book content cannot be empty — paste your chapters before publishing.')
      return
    }

    const chapters = splitBookIntoChapters(content, cleanTitle)
    if (chapters.some((ch) => !ch.content.trim())) {
      setErrorMsg('Every chapter or poem must have non-empty content before publishing.')
      return
    }

    const clampedPrice = Math.max(0, Math.min(29, Number(priceUsd) || 0))
    const isSamplePublish = clampedPrice <= 0 || firstThreeFree || /sample/i.test(cleanTitle)

    const book: PublishedStoreBook = {
      id: editingId ?? createStoreBookId(cleanTitle),
      title: cleanTitle,
      author: author.trim() || DEFAULT_SAMPLE_AUTHOR,
      description:
        description.trim().slice(0, MAX_DESC_CHARS) ||
        'A book published on HaVen Store.',
      category,
      tags: parsedTags,
      priceUsd: clampedPrice,
      firstThreeFree,
      ageRating,
      coverImage,
      coverGradient: existingBookMeta?.coverGradient ?? previewGradient,
      content: content.trim(),
      chapters,
      reads: existingBookMeta?.reads ?? 0,
      views: existingBookMeta?.views ?? 0,
      sales: existingBookMeta?.sales ?? 0,
      createdAt: existingBookMeta?.createdAt ?? new Date().toISOString(),
      isAuthorMe: true,
      isSample: isSamplePublish,
      copyright: isSamplePublish ? COPYRIGHT : existingBookMeta?.copyright,
    }

    const ok = upsertPublishedBook(book)
    if (!ok) {
      setErrorMsg('Browser storage is full — try removing or using a smaller cover image.')
      return
    }

    router.push(`/store/book/${book.id}`)
  }

  return (
    <div className="min-h-screen bg-[#fdfbff] text-[#2a1a4a]">
      <StoreNav active="publish" currency={currency} onCurrencyChange={handleCurrencyChange} />

      <main className="mx-auto max-w-[1180px] px-4 py-7 sm:px-6 lg:px-8">
        <div className="mb-5">
          <Link
            href="/store"
            className="inline-flex items-center gap-2 rounded-xl border border-[#e4dced] bg-white px-3.5 py-2 text-xs font-extrabold text-[#5b3bb3] hover:bg-[#f8f3fd]"
          >
            <ArrowLeft size={14} />
            Back to HaVen Store
          </Link>
        </div>

        {!ready ? (
          <div className="h-96 animate-pulse rounded-3xl border border-[#e4dced] bg-white" />
        ) : !isWriter ? (
          /* Writer Studio Lock Gate */
          <section className="mx-auto max-w-xl rounded-3xl border-2 border-[#C4B5FD] bg-white p-8 text-center shadow-[0_18px_48px_rgba(124,92,214,0.14)]">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#EDE9FE] text-[#8B5CF6]">
              <Lock size={26} />
            </span>
            <h1 className="mt-4 text-2xl font-extrabold tracking-[-0.04em] text-[#2a1a4a]">
              Unlock Writer Studio — {activeWriterPrice.isFounder ? `${activeWriterPrice.price} Founder` : activeWriterPrice.price} to publish
            </h1>
            <p className="mt-2 text-sm font-semibold text-[#5a5566]">
              Free Readers can read samples and buy books on HaVen Store. Upgrade once to Writer Studio to publish your own books and keep <strong>85%</strong> of every sale.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/pricing"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#8B5CF6] px-6 py-3 text-sm font-extrabold text-white shadow-[0_10px_24px_rgba(139,92,246,0.28)] transition hover:bg-[#7c5cd6]"
              >
                <Sparkles size={16} />
                View Writer Studio Pricing
              </Link>
              <Link
                href="/store"
                className="inline-flex items-center gap-2 rounded-2xl border border-[#dfd2ef] bg-white px-5 py-3 text-sm font-extrabold text-[#5b3bb3] hover:bg-[#f8f3fd]"
              >
                Browse Store
              </Link>
            </div>
          </section>
        ) : (
          <form onSubmit={handlePublish} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            {/* Left: Book Details & Content */}
            <section className="space-y-5 rounded-3xl border border-[#e4dced] bg-white p-6 shadow-sm sm:p-7">
              <div className="border-b border-[#f0e9f8] pb-4">
                <p className="eyebrow">HaVen Store Publishing</p>
                <h1 className="mt-1 text-2xl font-extrabold tracking-[-0.04em] text-[#2a1a4a] sm:text-3xl">
                  {editingId ? 'Edit Your Book' : 'Publish Your Book'}
                </h1>
                <p className="mt-1 text-xs font-semibold text-[#7b6e91]">
                  Writers keep 85%. HaVen keeps 15% for hosting &amp; payments. Book text is unlimited and never counts toward your 2GB storage.
                </p>
              </div>

              {errorMsg && (
                <div className="rounded-xl border border-[#F9A8D4] bg-[#FCE7F3] px-4 py-3 text-xs font-extrabold text-[#831843]">
                  {errorMsg}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="pub-title" className="block text-xs font-extrabold uppercase tracking-[0.12em] text-[#7b6e91]">
                    Book Title *
                  </label>
                  <input
                    id="pub-title"
                    type="text"
                    required
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder="e.g. Shadows of Willowbrook"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#ded2ed] bg-white px-3.5 text-sm font-semibold text-[#2a1a4a] outline-none focus:border-[#7c5cd6] focus:ring-4 focus:ring-[#c9a7eb]/25"
                  />
                </div>

                <div>
                  <label htmlFor="pub-author" className="block text-xs font-extrabold uppercase tracking-[0.12em] text-[#7b6e91]">
                    Author Name
                  </label>
                  <input
                    id="pub-author"
                    type="text"
                    value={author}
                    onChange={(event) => setAuthor(event.target.value)}
                    placeholder={DEFAULT_SAMPLE_AUTHOR}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#ded2ed] bg-white px-3.5 text-sm font-semibold text-[#2a1a4a] outline-none focus:border-[#7c5cd6] focus:ring-4 focus:ring-[#c9a7eb]/25"
                  />
                </div>
              </div>

              {/* Description with 500 char counter */}
              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="pub-desc" className="block text-xs font-extrabold uppercase tracking-[0.12em] text-[#7b6e91]">
                    Description
                  </label>
                  <span className="text-[11px] font-extrabold text-[#8f7fa5]">
                    {description.length} / {MAX_DESC_CHARS}
                  </span>
                </div>
                <textarea
                  id="pub-desc"
                  rows={3}
                  maxLength={MAX_DESC_CHARS}
                  value={description}
                  onChange={(event) => setDescription(event.target.value.slice(0, MAX_DESC_CHARS))}
                  placeholder="Tell readers what your book is about..."
                  className="mt-1.5 w-full rounded-xl border border-[#ded2ed] bg-white p-3.5 text-sm font-semibold text-[#2a1a4a] outline-none focus:border-[#7c5cd6] focus:ring-4 focus:ring-[#c9a7eb]/25"
                />
              </div>

              {/* Category + Age Rating */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="pub-category" className="block text-xs font-extrabold uppercase tracking-[0.12em] text-[#7b6e91]">
                    Category
                  </label>
                  <select
                    id="pub-category"
                    value={category}
                    onChange={(event) => setCategory(event.target.value as StoreCategory)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#ded2ed] bg-white px-3 text-sm font-bold text-[#2a1a4a] outline-none focus:border-[#7c5cd6]"
                  >
                    {STORE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="pub-age" className="block text-xs font-extrabold uppercase tracking-[0.12em] text-[#7b6e91]">
                    Age Rating
                  </label>
                  <select
                    id="pub-age"
                    value={ageRating}
                    onChange={(event) => setAgeRating(event.target.value as StoreAgeRating)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#ded2ed] bg-white px-3 text-sm font-bold text-[#2a1a4a] outline-none focus:border-[#7c5cd6]"
                  >
                    <option value="All Ages">All Ages</option>
                    <option value="13+">13+</option>
                    <option value="18+">18+</option>
                  </select>
                </div>
              </div>

              {/* Tags */}
              <div>
                <label htmlFor="pub-tags" className="block text-xs font-extrabold uppercase tracking-[0.12em] text-[#7b6e91]">
                  Tags (up to 5, comma separated)
                </label>
                <input
                  id="pub-tags"
                  type="text"
                  value={tagsText}
                  onChange={(event) => setTagsText(event.target.value)}
                  placeholder="horror, poetry, fiction, fantasy"
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#ded2ed] bg-white px-3.5 text-sm font-semibold text-[#2a1a4a] outline-none focus:border-[#7c5cd6]"
                />
                {parsedTags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {parsedTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-[#EDE9FE] px-2.5 py-0.5 text-[11px] font-extrabold text-[#4C1D95]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Price Slider + Live 85% / 15% Calc */}
              <div className="rounded-2xl border border-[#C4B5FD] bg-[#EDE9FE]/45 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="pub-price-num" className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#4C1D95]">
                    Price ($0 – $29 USD · One-Time)
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-[#2a1a4a]">$</span>
                    <input
                      id="pub-price-num"
                      type="number"
                      min={0}
                      max={29}
                      step={1}
                      value={priceUsd}
                      onChange={(event) =>
                        setPriceUsd(Math.max(0, Math.min(29, Number(event.target.value) || 0)))
                      }
                      className="h-9 w-20 rounded-lg border border-[#C4B5FD] bg-white px-2.5 text-center text-sm font-extrabold text-[#2a1a4a] outline-none focus:border-[#8B5CF6]"
                    />
                  </div>
                </div>

                <input
                  type="range"
                  min={0}
                  max={29}
                  step={1}
                  value={priceUsd}
                  onChange={(event) => setPriceUsd(Number(event.target.value))}
                  aria-label="Book price slider USD"
                  className="mt-3 w-full accent-[#8B5CF6]"
                />

                <div className="mt-3 space-y-1.5 rounded-xl bg-white p-3 text-xs font-extrabold text-[#2a1a4a] ring-1 ring-[#e4dced]">
                  <p>
                    You set <span className="text-[#4C1D95]">{formatCurrencyAmount(priceUsd, 'USD')}</span> → You keep{' '}
                    <span className="text-[#14532D]">{formatCurrencyAmount(writerShareUsd, 'USD')} (85%)</span> / HaVen keeps{' '}
                    <span className="text-[#7b6e91]">{formatCurrencyAmount(havenShareUsd, 'USD')} (15%)</span>
                  </p>
                  <p className="text-[11px] font-bold text-[#6b5f7e]">
                    GBP: {formatCurrencyAmount(priceUsd, 'GBP')} → You keep{' '}
                    <strong className="text-[#14532D]">{formatCurrencyAmount(writerShareUsd, 'GBP')}</strong> / HaVen keeps{' '}
                    {formatCurrencyAmount(havenShareUsd, 'GBP')}
                  </p>
                  <p className="text-[11px] font-bold text-[#6b5f7e]">
                    ZAR: {formatCurrencyAmount(priceUsd, 'ZAR')} → You keep{' '}
                    <strong className="text-[#14532D]">{formatCurrencyAmount(writerShareUsd, 'ZAR')}</strong> / HaVen keeps{' '}
                    {formatCurrencyAmount(havenShareUsd, 'ZAR')}
                  </p>
                </div>

                <label className="mt-3 flex cursor-pointer items-center justify-between rounded-xl bg-white px-3.5 py-2.5 ring-1 ring-[#e4dced]">
                  <span className="text-xs font-extrabold text-[#2a1a4a]">
                    First 3 chapters free (Sample preview in Reader)
                  </span>
                  <input
                    type="checkbox"
                    checked={firstThreeFree}
                    onChange={(event) => setFirstThreeFree(event.target.checked)}
                    className="h-4 w-4 accent-[#8B5CF6]"
                  />
                </label>
              </div>

              {/* Book Content Textarea + .txt Upload */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="pub-content" className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#7b6e91]">
                    Book Content * (split by &ldquo;Chapter&rdquo;)
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#EDE9FE] px-2.5 py-0.5 text-[11px] font-extrabold text-[#4C1D95]">
                      {detectedChapters.length} {detectedChapters.length === 1 ? 'chapter' : 'chapters'} detected
                    </span>
                    <button
                      type="button"
                      onClick={() => txtInputRef.current?.click()}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#dfd2ef] bg-white px-2.5 py-1 text-xs font-extrabold text-[#5b3bb3] hover:bg-[#f4ecfd]"
                    >
                      <FileText size={13} />
                      Upload .txt
                    </button>
                    <input
                      ref={txtInputRef}
                      type="file"
                      accept=".txt,text/plain"
                      onChange={handleTxtUpload}
                      className="hidden"
                    />
                  </div>
                </div>

                <textarea
                  id="pub-content"
                  rows={11}
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
                  placeholder={`Chapter 1\nPaste your first chapter here...\n\nChapter 2\nPaste your second chapter here...`}
                  className="mt-2 w-full rounded-xl border border-[#ded2ed] bg-white p-3.5 text-sm font-medium leading-6 text-[#2a1a4a] outline-none focus:border-[#7c5cd6] focus:ring-4 focus:ring-[#c9a7eb]/25"
                />

                <p className="mt-1.5 text-[11px] font-bold text-[#8f7fa5]">
                  Text is UNLIMITED and does NOT count to your 2GB storage. Only cover images count.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <Link href="/store" className="button-secondary !py-3 !px-5">
                  Cancel
                </Link>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#8B5CF6] px-6 py-3 text-sm font-extrabold text-white shadow-[0_10px_24px_rgba(139,92,246,0.28)] transition hover:-translate-y-0.5 hover:bg-[#7c5cd6]"
                >
                  <BookOpen size={16} />
                  {editingId ? 'Save Changes' : 'Publish to Store'}
                </button>
              </div>
            </section>

            {/* Right: Live 2:3 Cover Upload & Preview */}
            <aside className="space-y-4">
              <div className="rounded-3xl border border-[#e4dced] bg-white p-5 shadow-sm">
                <p className="eyebrow">Cover Preview (2:3 Crop)</p>

                <div className="relative mt-3 aspect-[2/3] w-full overflow-hidden rounded-2xl border border-[#e4dced] shadow-md">
                  {coverImage ? (
                    <img
                      src={coverImage}
                      alt="Book cover preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div
                      style={{ background: previewGradient }}
                      className="flex h-full w-full flex-col justify-between p-5 text-white"
                    >
                      <span className="inline-flex w-fit rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] backdrop-blur-sm">
                        {category}
                      </span>
                      <div>
                        <h3 className="text-xl font-extrabold leading-tight">
                          {title.trim() || 'Your Book Title'}
                        </h3>
                        <p className="mt-1 text-xs font-bold opacity-90">
                          by {author.trim() || DEFAULT_SAMPLE_AUTHOR}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#EDE9FE] px-4 py-2.5 text-xs font-extrabold text-[#4C1D95] transition hover:bg-[#8B5CF6] hover:text-white"
                  >
                    <Upload size={14} />
                    {coverImage ? 'Change Cover Image' : 'Upload Cover Image (2:3)'}
                  </button>
                  {coverImage && (
                    <button
                      type="button"
                      onClick={() => setCoverImage(undefined)}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#e4dced] bg-white px-3 py-2 text-xs font-bold text-[#7b6e91] hover:text-[#831843]"
                    >
                      <ImageIcon size={13} />
                      Use Auto-Generated Cover
                    </button>
                  )}
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleCoverUpload}
                    className="hidden"
                  />
                </div>
                <p className="mt-3 text-[11px] font-semibold text-[#8f7fa5]">
                  Uploaded covers auto-crop cleanly to 2:3. Leave blank to auto-generate a gradient cover.
                </p>
              </div>
            </aside>
          </form>
        )}
      </main>
    </div>
  )
}
