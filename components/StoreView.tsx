'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { BookOpen, Check, Feather, Plus, Sparkles } from 'lucide-react'
import { storeBooks, type StoreBook } from '@/lib/books'
import { COPYRIGHT, isSampleBook } from '@/lib/stories'
import {
  FOUNDER_SPOT_LIMIT,
  WRITER_SPLIT_COPY,
  getActiveWriterPrice,
  getWriterEntitlement,
  loadSavedCurrency,
  type CurrencyCode,
} from '@/lib/pricing'

type StoreViewProps = {
  libraryBookIds: Set<string>
  search: string
  category: string
  ageFilter: boolean
  lowData: boolean
  onAddFree: (book: StoreBook) => void
  onReadBook: (book: StoreBook) => void
  onOpenLibraryBook: (bookId: string) => void
}

export function StoreView({
  libraryBookIds,
  search,
  category,
  ageFilter,
  lowData,
  onAddFree,
  onReadBook,
  onOpenLibraryBook,
}: StoreViewProps) {
  const beyondWords = storeBooks.find((book) => book.id === 'my-poetry')
  const iScreamNovel = storeBooks.find((book) => book.id === 'i-scream-novel')

  const filteredStoreBooks = useMemo(() => {
    const query = search.trim().toLowerCase()
    return storeBooks.filter((book) => {
      const matchesSearch =
        !query ||
        `${book.title} ${book.subtitle} ${book.author} ${book.description} ${(book.chapterTitles ?? []).join(' ')}`
          .toLowerCase()
          .includes(query)
      const matchesCategory = category === 'All' || book.category === category
      const matchesAge = !ageFilter || book.age !== '18+'
      return matchesSearch && matchesCategory && matchesAge
    })
  }, [search, category, ageFilter])

  const isSearching = search.trim().length > 0
  const [founderCount, setFounderCount] = useState(0)
  const [currency, setCurrency] = useState<CurrencyCode>('USD')

  useEffect(() => {
    const sync = () => {
      setFounderCount(getWriterEntitlement().founderCount)
      setCurrency(loadSavedCurrency())
    }
    sync()
    window.addEventListener('storage', sync)
    window.addEventListener('haven-entitlement-change', sync)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('haven-entitlement-change', sync)
    }
  }, [])

  const spotsLeft = Math.max(0, FOUNDER_SPOT_LIMIT - founderCount)
  const activePrice = getActiveWriterPrice(currency, founderCount)

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-6 sm:px-6 lg:px-8">
      {/* Top Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-[#dfd0f3] bg-gradient-to-br from-[#f6effd] via-[#fdfbff] to-[#ede3fa] p-6 shadow-[0_14px_40px_rgba(124,92,214,0.12)] sm:p-10">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-extrabold text-[#6848c2] shadow-sm">
            <Feather size={13} />
            By Zoe S.M Lawrence
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-[-0.04em] text-[#2a1a4a] sm:text-5xl">
            My Haven Story — Free Samples
          </h1>
          <p className="mt-3 text-base font-semibold text-[#5a5566] sm:text-lg">
            Read free samples of Beyond Words and I Scream. Full books coming soon.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            {beyondWords && (
              <button
                type="button"
                onClick={() => onReadBook(beyondWords)}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#7c5cd6] px-5 py-3 text-sm font-extrabold text-white shadow-[0_8px_22px_rgba(124,92,214,0.28)] transition hover:-translate-y-0.5 hover:bg-[#6848c2]"
              >
                <BookOpen size={16} />
                Read Beyond Words — FREE
              </button>
            )}
            {iScreamNovel && (
              <button
                type="button"
                onClick={() => onReadBook(iScreamNovel)}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-[#7c5cd6] bg-white px-5 py-3 text-sm font-extrabold text-[#5f42b5] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#f4eefb]"
              >
                <Sparkles size={16} />
                Read I Scream — Novel Sample — FREE
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Writer Studio Founder Counter & 85% Creator Payout Banner */}
      <section className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-[#dbc7f2] bg-white p-5 shadow-[0_8px_24px_rgba(124,92,214,0.07)] sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#ede6f7] px-3 py-1 text-[11px] font-extrabold text-[#5b3bb3]">
              <Sparkles size={12} />
              {spotsLeft} Founder spots left
            </span>
            <span className="text-xs font-extrabold text-[#1f7a4d]">
              One-Time Fee · No Subscriptions
            </span>
          </div>
          <p className="mt-2 text-sm font-extrabold text-[#2a1a4a]">{WRITER_SPLIT_COPY}</p>
          <p className="mt-0.5 text-xs font-semibold text-[#6b5f7e]">
            Publish on HaVen Store with Writer Studio ({activePrice.isFounder ? `${activePrice.price} Founder Price` : activePrice.price} one-time, keep forever).
          </p>
        </div>

        <Link
          href="/pricing"
          className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-[#7c5cd6] px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_6px_18px_rgba(124,92,214,0.22)] transition hover:bg-[#6848c2] sm:self-center"
        >
          {activePrice.isFounder
            ? `Claim Founder — ${activePrice.price}`
            : `Buy Writer Studio — ${activePrice.price}`}
        </Link>
      </section>

      {/* My Free Samples — ONLY the 3 real sample books */}
      <section className="mt-8">
        <div className="mb-5 flex items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Original Works</p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.04em] text-[#2a1a4a] sm:text-3xl">
              My Free Samples
            </h2>
          </div>
        </div>

        {storeBooks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#c9a7eb] bg-[#f8f3fd] p-12 text-center">
            <BookOpen className="mx-auto text-[#a98ce3]" size={30} />
            <h3 className="mt-3 text-lg font-extrabold text-[#2a1a4a]">No books yet — Check back soon</h3>
          </div>
        ) : filteredStoreBooks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#c9a7eb] bg-[#f8f3fd] p-12 text-center">
            <BookOpen className="mx-auto text-[#a98ce3]" size={30} />
            <h3 className="mt-3 text-lg font-extrabold text-[#2a1a4a]">
              {isSearching ? `No books found for "${search.trim()}"` : 'No books yet — Check back soon'}
            </h3>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {filteredStoreBooks.map((book) => {
              const inLibrary = libraryBookIds.has(book.id)

              return (
                <article
                  key={book.id}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-[#e4dced] bg-white p-5 shadow-[0_12px_32px_rgba(124,92,214,0.09)] transition hover:-translate-y-1 hover:border-[#c9a7eb] hover:shadow-[0_18px_40px_rgba(124,92,214,0.16)]"
                >
                  {/* Cover */}
                  <div
                    className={`${book.cover} cover-art flex h-48 items-end justify-between overflow-hidden rounded-2xl p-5 text-white`}
                  >
                    {lowData ? (
                      <div className="grid h-full w-full place-items-center rounded-xl border border-white/20 bg-black/10 text-4xl font-extrabold">
                        Aa
                      </div>
                    ) : (
                      <div className="flex h-full w-full flex-col justify-between">
                        <span className="inline-flex w-fit rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] backdrop-blur-sm">
                          {book.subtitle}
                        </span>
                        <div>
                          <h3 className="text-xl font-extrabold leading-tight tracking-[-0.02em]">
                            {book.title}
                          </h3>
                          <p className="mt-1 text-xs font-bold opacity-90">by {book.author}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Details */}
                  <div className="flex flex-1 flex-col pt-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-extrabold tracking-[-0.03em] text-[#2a1a4a]">
                          {book.title}
                        </h3>
                        <p className="text-xs font-extrabold text-[#6848c2]">{book.subtitle}</p>
                        <p className="mt-0.5 text-xs font-semibold text-[#8f7fa5]">by {book.author}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="inline-flex rounded-full bg-[#d9f5e5] px-2.5 py-0.5 text-[11px] font-extrabold text-[#1f7a4d]">
                          FREE
                        </span>
                        <span className="inline-flex rounded-full bg-[#ede6f7] px-2.5 py-0.5 text-[11px] font-extrabold text-[#5f42b5]">
                          Sample
                        </span>
                      </div>
                    </div>

                    <p className="mt-3 flex-1 text-xs font-semibold leading-5 text-[#5a5566]">
                      {book.description}
                    </p>

                    {isSampleBook(book) && (
                      <p className="mt-2 text-[10px] font-medium leading-4 text-[#6b7280]">
                        {book.copyright || COPYRIGHT}
                      </p>
                    )}

                    {book.chapterTitles && book.chapterTitles.length > 0 && (
                      <p className="mt-3 text-[11px] font-bold text-[#7c5cd6]">
                        {book.id === 'i-scream-novel'
                          ? 'Chapters ONE to TEN'
                          : `${book.chapterTitles.length} poems included`}
                      </p>
                    )}

                    <div className="mt-5 flex flex-wrap gap-2">
                      {inLibrary ? (
                        <button
                          type="button"
                          onClick={() => onOpenLibraryBook(book.id)}
                          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#7c5cd6] px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#6848c2]"
                        >
                          <BookOpen size={15} />
                          Read Now
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => onAddFree(book)}
                            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1f7a4d] px-3 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#19633e]"
                          >
                            <Plus size={14} />
                            Add to Library
                          </button>
                          <button
                            type="button"
                            onClick={() => onReadBook(book)}
                            className="flex items-center justify-center gap-1.5 rounded-xl border border-[#c9a7eb] bg-[#f8f3fd] px-3 py-2.5 text-xs font-extrabold text-[#6848c2] transition hover:bg-[#ede6f7]"
                          >
                            <BookOpen size={14} />
                            Read Now
                          </button>
                        </>
                      )}
                      {inLibrary && (
                        <span className="inline-flex items-center gap-1 rounded-xl border border-[#d9f5e5] bg-[#f2fbf6] px-2.5 py-2 text-[11px] font-extrabold text-[#1f7a4d]">
                          <Check size={13} />
                          In Library
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
