'use client'

import { FormEvent, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  BookOpen,
  Check,
  Eye,
  Flag,
  Pencil,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react'
import {
  getWriterEntitlement,
  loadSavedCurrency,
  saveCurrency,
  type CurrencyCode,
} from '@/lib/pricing'
import {
  addBookReview,
  deletePublishedBook,
  findStoreBookById,
  formatStoreBookPrice,
  getBookAverageRating,
  getBookReviews,
  isBookOwned,
  markBookOwnedDemo,
  recordBookRead,
  recordBookView,
  saveBookReport,
  type BookReview,
  type PublishedStoreBook,
} from '@/lib/storeCatalog'
import { StoreNav } from '@/components/store/StoreNav'
import { WaitlistModal } from '@/components/WaitlistModal'
import { COPYRIGHT, isSampleBook } from '@/lib/stories'

export function BookDetailView({ bookId }: { bookId: string }) {
  const router = useRouter()
  const [book, setBook] = useState<PublishedStoreBook | null>(null)
  const [ready, setReady] = useState(false)
  const [currency, setCurrency] = useState<CurrencyCode>('USD')
  const [isWriter, setIsWriter] = useState(false)
  const [owned, setOwned] = useState(false)
  const [reviews, setReviews] = useState<BookReview[]>([])

  // Review form
  const [starInput, setStarInput] = useState(5)
  const [reviewerName, setReviewerName] = useState('')
  const [commentInput, setCommentInput] = useState('')

  // Modals / notifications
  const [waitlistOpen, setWaitlistOpen] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [reportReason, setReportReason] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    recordBookView(bookId)

    const sync = () => {
      setBook(findStoreBookById(bookId) ?? null)
      setCurrency(loadSavedCurrency())
      setIsWriter(getWriterEntitlement().isWriter)
      setOwned(isBookOwned(bookId))
      setReviews(getBookReviews(bookId))
      setReady(true)
    }
    sync()
    window.addEventListener('storage', sync)
    window.addEventListener('haven-store-change', sync)
    window.addEventListener('haven-entitlement-change', sync)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('haven-store-change', sync)
      window.removeEventListener('haven-entitlement-change', sync)
    }
  }, [bookId])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 3000)
    return () => window.clearTimeout(timer)
  }, [notice])

  function handleCurrencyChange(next: CurrencyCode) {
    setCurrency(next)
    saveCurrency(next)
  }

  function handleOpenSample() {
    if (!book) return
    recordBookRead(book.id)
    router.push(`/?read=${encodeURIComponent(book.id)}&sample=1&fromStore=1`)
  }

  function handleOpenFull() {
    if (!book) return
    recordBookRead(book.id)
    router.push(`/?read=${encodeURIComponent(book.id)}&fromStore=1`)
  }

  function handleDemoBuy() {
    if (!book) return
    markBookOwnedDemo(book)
    setOwned(true)
    setBook(findStoreBookById(book.id) ?? book)
    setNotice('Demo purchase complete! Full book unlocked in your Library & Reader.')
  }

  function handleDeleteBook() {
    if (!book) return
    if (!window.confirm(`Delete "${book.title}" from HaVen Store?`)) return
    deletePublishedBook(book.id)
    router.push('/store')
  }

  function handlePostReview(event: FormEvent) {
    event.preventDefault()
    if (!book || !commentInput.trim()) return
    const next = addBookReview(book.id, starInput, commentInput, reviewerName || 'HaVen Reader')
    setReviews(next)
    setCommentInput('')
    setNotice('Review posted — thank you!')
  }

  function handleSubmitReport(event: FormEvent) {
    event.preventDefault()
    if (!book) return
    saveBookReport(book.id, book.title, reportReason || 'Inappropriate or copyright concern')
    setReportReason('')
    setReportOpen(false)
    setNotice('Report saved — thank you for keeping HaVen safe.')
  }

  const ratingInfo = book ? getBookAverageRating(book.id, book.isOfficialHavenBook) : { average: 0, count: 0 }
  const priceLabel = book ? formatStoreBookPrice(book.priceUsd, currency) : 'FREE'
  const canReadFull = Boolean(
    book && (book.priceUsd <= 0 || owned || book.isAuthorMe || (book.isOfficialHavenBook && isWriter))
  )

  return (
    <div className="min-h-screen bg-[#fdfbff] text-[#2a1a4a]">
      <StoreNav active="book" currency={currency} onCurrencyChange={handleCurrencyChange} />

      <main className="mx-auto max-w-[1160px] px-4 py-7 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/store"
            className="inline-flex items-center gap-2 rounded-xl border border-[#e4dced] bg-white px-3.5 py-2 text-xs font-extrabold text-[#5b3bb3] hover:bg-[#f8f3fd]"
          >
            <ArrowLeft size={14} />
            Back to HaVen Store
          </Link>

          {notice && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2a1a4a] px-4 py-1.5 text-xs font-extrabold text-white shadow-sm">
              <Check size={14} />
              {notice}
            </span>
          )}
        </div>

        {!ready ? (
          <div className="h-96 animate-pulse rounded-3xl border border-[#e4dced] bg-white" />
        ) : !book ? (
          <div className="rounded-3xl border border-dashed border-[#c9a7eb] bg-[#f8f3fd] p-12 text-center">
            <BookOpen className="mx-auto text-[#a98ce3]" size={30} />
            <h1 className="mt-3 text-xl font-extrabold text-[#2a1a4a]">Book not found</h1>
            <p className="mt-1 text-sm font-semibold text-[#6b5f7e]">
              This book may have been removed by its author.
            </p>
            <Link
              href="/store"
              className="mt-5 inline-flex rounded-xl bg-[#7c5cd6] px-4 py-2.5 text-xs font-extrabold text-white"
            >
              Back to Store
            </Link>
          </div>
        ) : (
          <>
            {/* Book Hero Card */}
            <section className="grid gap-8 rounded-3xl border border-[#e4dced] bg-white p-6 shadow-[0_12px_34px_rgba(42,26,74,0.06)] md:grid-cols-[260px_minmax(0,1fr)] sm:p-8">
              {/* Large 2:3 Cover */}
              <div className="mx-auto w-full max-w-[260px]">
                <div className="relative aspect-[2/3] w-full overflow-hidden rounded-2xl border border-[#e4dced] shadow-lg">
                  {book.coverImage ? (
                    <img
                      src={book.coverImage}
                      alt={book.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div
                      style={{ background: book.coverGradient }}
                      className="flex h-full w-full flex-col justify-between p-6 text-white"
                    >
                      <span className="inline-flex w-fit rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] backdrop-blur-sm">
                        {book.category}
                      </span>
                      <div>
                        <h2 className="text-2xl font-extrabold leading-tight">{book.title}</h2>
                        <p className="mt-1.5 text-xs font-bold opacity-90">by {book.author}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Details & Actions */}
              <div className="flex flex-col">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#ede6f7] px-3 py-1 text-xs font-extrabold text-[#5b3bb3]">
                      {book.category}
                    </span>
                    <span className="rounded-full bg-[#f5f2f9] px-3 py-1 text-xs font-extrabold text-[#6d6275]">
                      {book.ageRating}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                        book.priceUsd <= 0
                          ? 'bg-[#d9f5e5] text-[#1f7a4d]'
                          : 'bg-[#2a1a4a] text-white'
                      }`}
                    >
                      {priceLabel}
                    </span>
                    {owned && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#d9f5e5] px-2.5 py-1 text-xs font-extrabold text-[#1f7a4d]">
                        <Check size={12} />
                        Owned in Library
                      </span>
                    )}
                  </div>

                  {/* Author Edit / Delete + Reader Report */}
                  <div className="flex items-center gap-1.5">
                    {book.isAuthorMe && (
                      <>
                        <Link
                          href={`/store/publish?edit=${book.id}`}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#dfd2ef] bg-white px-3 py-1.5 text-xs font-extrabold text-[#5b3bb3] hover:bg-[#f4ecfd]"
                        >
                          <Pencil size={13} />
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={handleDeleteBook}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#f4ccd2] bg-[#fff8f8] px-3 py-1.5 text-xs font-extrabold text-[#9e2b3b] hover:bg-[#fde9ec]"
                        >
                          <Trash2 size={13} />
                          Delete
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => setReportOpen(true)}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#e4dced] bg-white px-3 py-1.5 text-xs font-bold text-[#8f7fa5] hover:border-[#f4ccd2] hover:text-[#9e2b3b]"
                    >
                      <Flag size={13} />
                      Report
                    </button>
                  </div>
                </div>

                <h1 className="mt-3 text-3xl font-extrabold tracking-[-0.04em] text-[#2a1a4a] sm:text-4xl">
                  {book.title}
                </h1>
                <p className="mt-1 text-sm font-bold text-[#6b5f7e]">by {book.author}</p>

                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-extrabold text-[#6b5f7e]">
                  <span className="inline-flex items-center gap-1 text-[#c28312]">
                    <Star size={14} fill="currentColor" />
                    {ratingInfo.average > 0
                      ? `${ratingInfo.average.toFixed(1)} (${ratingInfo.count} reviews)`
                      : 'No reviews yet'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <BookOpen size={14} className="text-[#7c5cd6]" />
                    {book.reads} reads
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Eye size={14} className="text-[#8f7fa5]" />
                    {book.views} views
                  </span>
                  <span>
                    {book.chapters.length} {book.chapters.length === 1 ? 'chapter' : 'chapters'}
                  </span>
                </div>

                <p className="mt-4 text-sm font-semibold leading-6 text-[#4e465c]">
                  {book.description}
                </p>

                {isSampleBook(book) && (
                  <p className="mt-3 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] px-3.5 py-2.5 text-[11px] font-medium leading-5 text-[#6b7280]">
                    {book.copyright || COPYRIGHT}
                  </p>
                )}

                {book.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {book.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-[#f4eefb] px-3 py-1 text-[11px] font-extrabold text-[#5b3bb3]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {/* Read Sample (Free) */}
                  <button
                    type="button"
                    onClick={handleOpenSample}
                    className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#7c5cd6] bg-white px-5 py-3 text-sm font-extrabold text-[#5b3bb3] transition hover:bg-[#f4ecfd]"
                  >
                    <BookOpen size={16} />
                    Read Sample (Free)
                  </button>

                  {/* Zoë's own books when user is Writer Studio */}
                  {book.isOfficialHavenBook && isWriter ? (
                    <button
                      type="button"
                      onClick={handleOpenFull}
                      className="inline-flex items-center gap-2 rounded-2xl bg-[#7c5cd6] px-5 py-3 text-sm font-extrabold text-white shadow-[0_8px_22px_rgba(124,92,214,0.26)] transition hover:bg-[#6848c2]"
                    >
                      <Sparkles size={16} />
                      Read Full Book — Included in Writer Studio
                    </button>
                  ) : canReadFull ? (
                    <button
                      type="button"
                      onClick={handleOpenFull}
                      className="inline-flex items-center gap-2 rounded-2xl bg-[#7c5cd6] px-5 py-3 text-sm font-extrabold text-white shadow-[0_8px_22px_rgba(124,92,214,0.26)] transition hover:bg-[#6848c2]"
                    >
                      <BookOpen size={16} />
                      {owned ? 'Read Full Book (Owned)' : 'Read Full Book'}
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setWaitlistOpen(true)}
                        className="inline-flex items-center gap-2 rounded-2xl bg-[#7c5cd6] px-5 py-3 text-sm font-extrabold text-white shadow-[0_8px_22px_rgba(124,92,214,0.26)] transition hover:bg-[#6848c2]"
                      >
                        <ShoppingBag size={16} />
                        Buy Full Book — {priceLabel}
                      </button>

                      <button
                        type="button"
                        onClick={handleDemoBuy}
                        className="inline-flex items-center gap-1.5 rounded-2xl border border-[#b8e2cb] bg-[#eefbf3] px-4 py-3 text-xs font-extrabold text-[#1f7a4d] transition hover:bg-[#daf5e5]"
                      >
                        <Check size={14} />
                        TEST: Buy (Demo)
                      </button>
                    </>
                  )}
                </div>

                {/* Also show TEST: Buy (Demo) for author on their own paid book so they can test earnings on Dashboard */}
                {book.isAuthorMe && book.priceUsd > 0 && !owned && (
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={handleDemoBuy}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#b8e2cb] bg-[#eefbf3] px-3.5 py-2 text-xs font-extrabold text-[#1f7a4d] hover:bg-[#daf5e5]"
                    >
                      <Check size={13} />
                      TEST: Buy (Demo) — Simulate 1 Sale for Dashboard Earnings
                    </button>
                  </div>
                )}

                {book.firstThreeFree && book.priceUsd > 0 && (
                  <p className="mt-3 text-xs font-bold text-[#8f7fa5]">
                    First 3 chapters are free to read in the HaVen Reader.
                  </p>
                )}
              </div>
            </section>

            {/* Chapters Preview */}
            {book.chapters.length > 0 && (
              <section className="mt-6 rounded-3xl border border-[#e4dced] bg-white p-6 shadow-sm">
                <p className="eyebrow">Table of Contents</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {book.chapters.map((ch, idx) => {
                    const isSampleChapter = idx < 3 && book.firstThreeFree
                    return (
                      <div
                        key={`${ch.title}-${idx}`}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#eee6f7] bg-[#faf8fd] px-3.5 py-2.5 text-xs font-bold text-[#2a1a4a]"
                      >
                        <span className="truncate">
                          {idx + 1}. {ch.title}
                        </span>
                        {isSampleChapter && book.priceUsd > 0 && (
                          <span className="shrink-0 rounded-full bg-[#d9f5e5] px-2 py-0.5 text-[10px] font-extrabold text-[#1f7a4d]">
                            Free Sample
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>
              </section>
            )}

            {/* Reviews Section */}
            <section className="mt-6 grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
              <form
                onSubmit={handlePostReview}
                className="rounded-3xl border border-[#e4dced] bg-white p-6 shadow-sm"
              >
                <p className="eyebrow">Leave a Review</p>
                <h2 className="mt-1 text-lg font-extrabold text-[#2a1a4a]">Rate this book</h2>

                <div className="mt-3 flex items-center gap-1.5" role="radiogroup" aria-label="Star rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setStarInput(star)}
                      className={`rounded-lg p-1.5 transition ${
                        star <= starInput ? 'text-[#e5a922]' : 'text-[#d9d1e3]'
                      }`}
                      aria-label={`${star} star${star === 1 ? '' : 's'}`}
                    >
                      <Star size={22} fill={star <= starInput ? 'currentColor' : 'none'} />
                    </button>
                  ))}
                  <span className="ml-1 text-xs font-extrabold text-[#5a5566]">{starInput} / 5</span>
                </div>

                <input
                  type="text"
                  value={reviewerName}
                  onChange={(event) => setReviewerName(event.target.value)}
                  placeholder="Your name (optional)"
                  className="mt-3 h-10 w-full rounded-xl border border-[#ded2ed] bg-white px-3 text-xs font-semibold text-[#2a1a4a] outline-none focus:border-[#7c5cd6]"
                />

                <textarea
                  rows={3}
                  required
                  value={commentInput}
                  onChange={(event) => setCommentInput(event.target.value)}
                  placeholder="What did you love about this book?"
                  className="mt-2.5 w-full rounded-xl border border-[#ded2ed] bg-white p-3 text-xs font-semibold text-[#2a1a4a] outline-none focus:border-[#7c5cd6]"
                />

                <button
                  type="submit"
                  className="mt-3 w-full rounded-xl bg-[#7c5cd6] px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#6848c2]"
                >
                  Post Review
                </button>
              </form>

              <div className="rounded-3xl border border-[#e4dced] bg-white p-6 shadow-sm">
                <p className="eyebrow">Reader Reviews ({reviews.length})</p>
                {reviews.length === 0 ? (
                  <p className="mt-4 text-sm font-semibold text-[#8f7fa5]">
                    No reader comments yet — be the first to leave a review!
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="rounded-2xl border border-[#efe7f9] bg-[#fcfaff] p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-[#2a1a4a]">
                            {rev.authorName}
                          </span>
                          <span className="inline-flex items-center gap-0.5 text-[#e5a922]">
                            {Array.from({ length: rev.rating }, (_, i) => (
                              <Star key={i} size={12} fill="currentColor" />
                            ))}
                          </span>
                        </div>
                        <p className="mt-2 text-xs font-semibold leading-5 text-[#4e465c]">
                          {rev.comment}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </main>

      <WaitlistModal
        open={waitlistOpen}
        planLabel={book ? `Buy Full Book: ${book.title} — ${priceLabel}` : 'HaVen Store Book'}
        currency={currency}
        onClose={() => setWaitlistOpen(false)}
      />

      {reportOpen && book && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="report-modal-title">
          <div className="modal-card !w-[min(100%,440px)]">
            <div className="flex items-center justify-between">
              <h2 id="report-modal-title" className="text-lg font-extrabold text-[#2a1a4a]">
                Report “{book.title}”
              </h2>
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="rounded-lg p-1.5 text-[#8f7fa5] hover:bg-[#f3edfb]"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmitReport} className="mt-3 space-y-3">
              <textarea
                rows={3}
                required
                value={reportReason}
                onChange={(event) => setReportReason(event.target.value)}
                placeholder="Tell us why you are reporting this book..."
                className="w-full rounded-xl border border-[#ded2ed] bg-white p-3 text-xs font-semibold text-[#2a1a4a] outline-none focus:border-[#7c5cd6]"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReportOpen(false)}
                  className="button-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#b32e41] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#932233]"
                >
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
