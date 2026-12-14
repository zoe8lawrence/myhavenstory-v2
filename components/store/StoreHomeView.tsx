'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { BarChart3, BookOpen, Eye, Search, Sparkles, Star } from 'lucide-react'
import {
  FOUNDER_SPOT_LIMIT,
  getWriterEntitlement,
  loadSavedCurrency,
  saveCurrency,
  type CurrencyCode,
} from '@/lib/pricing'
import {
  formatStoreBookPrice,
  getBookAverageRating,
  loadAllStoreBooks,
  type PublishedStoreBook,
  type StoreCategory,
} from '@/lib/storeCatalog'
import { COPYRIGHT, isSampleBook } from '@/lib/stories'
import { StoreNav } from '@/components/store/StoreNav'

type CategoryFilter = 'All' | StoreCategory
type PriceFilter = 'All' | 'Free' | 'Paid'
type SortOption = 'Newest' | 'Most Read' | 'Top Rated'

const CATEGORY_FILTERS: CategoryFilter[] = ['All', 'Novel', 'Poetry', 'Journal', 'List']

export function StoreHomeView() {
  const [books, setBooks] = useState<PublishedStoreBook[]>([])
  const [ready, setReady] = useState(false)
  const [currency, setCurrency] = useState<CurrencyCode>('USD')
  const [founderCount, setFounderCount] = useState(0)

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('All')
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('All')
  const [sortBy, setSortBy] = useState<SortOption>('Newest')

  useEffect(() => {
    const sync = () => {
      setBooks(loadAllStoreBooks())
      setCurrency(loadSavedCurrency())
      setFounderCount(getWriterEntitlement().founderCount)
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
  }, [])

  function handleCurrencyChange(next: CurrencyCode) {
    setCurrency(next)
    saveCurrency(next)
  }

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase()
    return books
      .filter((book) => {
        const matchesSearch =
          !q ||
          `${book.title} ${book.author} ${book.description} ${book.category} ${book.tags.join(' ')}`
            .toLowerCase()
            .includes(q)
        const matchesCategory = category === 'All' || book.category === category
        const matchesPrice =
          priceFilter === 'All' ||
          (priceFilter === 'Free' && book.priceUsd <= 0) ||
          (priceFilter === 'Paid' && book.priceUsd > 0)
        return matchesSearch && matchesCategory && matchesPrice
      })
      .sort((a, b) => {
        if (sortBy === 'Most Read') return (b.reads ?? 0) - (a.reads ?? 0)
        if (sortBy === 'Top Rated') {
          const ra = getBookAverageRating(a.id, a.isOfficialHavenBook).average
          const rb = getBookAverageRating(b.id, b.isOfficialHavenBook).average
          return rb - ra
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      })
  }, [books, search, category, priceFilter, sortBy])

  const spotsLeft = Math.max(0, FOUNDER_SPOT_LIMIT - founderCount)

  return (
    <div className="min-h-screen bg-[#fdfbff] text-[#2a1a4a]">
      <StoreNav active="store" currency={currency} onCurrencyChange={handleCurrencyChange} />

      <main className="mx-auto max-w-[1380px] px-4 py-7 sm:px-6 lg:px-8">
        {/* Top Banner */}
        <section className="rounded-3xl border border-[#dbc7f2] bg-gradient-to-br from-[#f5edfe] via-[#fdfbff] to-[#ede2fa] p-6 shadow-[0_12px_34px_rgba(124,92,214,0.1)] sm:p-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#5b3bb3] shadow-sm">
                  <Sparkles size={13} className="text-[#7c5cd6]" />
                  {spotsLeft} Founder spots left
                </span>
                <span className="rounded-full bg-[#d9f5e5] px-3 py-1 text-xs font-extrabold text-[#1f7a4d]">
                  Zero Subscriptions
                </span>
              </div>
              <h1 className="mt-3 text-2xl font-extrabold tracking-[-0.04em] text-[#2a1a4a] sm:text-4xl">
                HaVen Store - Writers keep 85%. HaVen keeps 15% for hosting &amp; payments.
              </h1>
              <p className="mt-2 max-w-2xl text-sm font-semibold text-[#5a5566] sm:text-base">
                Discover Zoe S.M Lawrence&apos;s originals and community releases. Free Readers can read samples &amp; buy books; Writer Studio unlocks publishing.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/store/dashboard"
                className="inline-flex items-center gap-2 rounded-xl border border-[#d6c2ef] bg-white px-4 py-3 text-xs font-extrabold text-[#5b3bb3] transition hover:bg-[#f4ecfd] sm:text-sm"
              >
                <BarChart3 size={16} />
                Writer Dashboard
              </Link>
              <Link
                href="/store/publish"
                className="inline-flex items-center gap-2 rounded-xl bg-[#7c5cd6] px-5 py-3 text-xs font-extrabold text-white shadow-[0_8px_20px_rgba(124,92,214,0.24)] transition hover:-translate-y-0.5 hover:bg-[#6848c2] sm:text-sm"
              >
                + Publish Your Book
              </Link>
            </div>
          </div>
        </section>

        {/* Search + Filters */}
        <section className="mt-6 space-y-3 rounded-2xl border border-[#e4dced] bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <label className="relative flex-1" aria-label="Search store books">
              <Search
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8f7fa5]"
              />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search title, author, genre, or tags..."
                className="h-11 w-full rounded-xl border border-[#ded2ed] bg-[#fdfbff] pl-10 pr-4 text-sm font-semibold text-[#2a1a4a] outline-none focus:border-[#7c5cd6] focus:bg-white focus:ring-4 focus:ring-[#c9a7eb]/25"
              />
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={priceFilter}
                onChange={(event) => setPriceFilter(event.target.value as PriceFilter)}
                aria-label="Filter by price"
                className="select-control !min-w-[115px]"
              >
                <option value="All">Price: All</option>
                <option value="Free">Price: Free</option>
                <option value="Paid">Price: Paid</option>
              </select>

              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value as SortOption)}
                aria-label="Sort books"
                className="select-control !min-w-[140px]"
              >
                <option value="Newest">Sort: Newest</option>
                <option value="Most Read">Sort: Most Read</option>
                <option value="Top Rated">Sort: Top Rated</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Category filters">
            {CATEGORY_FILTERS.map((cat) => {
              const active = category === cat
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-extrabold transition ${
                    active
                      ? 'border-[#7c5cd6] bg-[#7c5cd6] text-white shadow-sm'
                      : 'border-[#e4dced] bg-[#faf7fe] text-[#5a5566] hover:border-[#c9a7eb] hover:text-[#5b3bb3]'
                  }`}
                >
                  {cat}
                </button>
              )
            })}
          </div>
        </section>

        {/* Books Grid */}
        {!ready ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="h-96 animate-pulse rounded-3xl border border-[#e4dced] bg-white" />
            ))}
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-[#c9a7eb] bg-[#f8f3fd] p-12 text-center">
            <BookOpen className="mx-auto text-[#a98ce3]" size={30} />
            <h2 className="mt-3 text-lg font-extrabold text-[#2a1a4a]">No books match these filters</h2>
            <p className="mt-1 text-sm font-semibold text-[#6b5f7e]">
              Try resetting your search or publish the first book in this category!
            </p>
            <div className="mt-4 flex justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setCategory('All')
                  setPriceFilter('All')
                }}
                className="button-secondary"
              >
                Reset Filters
              </button>
              <Link
                href="/store/publish"
                className="rounded-xl bg-[#7c5cd6] px-4 py-2 text-xs font-extrabold text-white"
              >
                + Publish Your Book
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredBooks.map((book) => {
              const ratingInfo = getBookAverageRating(book.id, book.isOfficialHavenBook)
              const priceLabel = formatStoreBookPrice(book.priceUsd, currency)

              return (
                <Link
                  key={book.id}
                  href={`/store/book/${book.id}`}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-[#e4dced] bg-white p-4 shadow-[0_10px_28px_rgba(42,26,74,0.06)] transition hover:-translate-y-1 hover:border-[#c9a7eb] hover:shadow-[0_18px_38px_rgba(124,92,214,0.14)]"
                >
                  {/* 2:3 Cover */}
                  <div className="relative aspect-[2/3] w-full overflow-hidden rounded-2xl shadow-sm">
                    {book.coverImage ? (
                      <img
                        src={book.coverImage}
                        alt={book.title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div
                        style={{ background: book.coverGradient }}
                        className="flex h-full w-full flex-col justify-between p-5 text-white"
                      >
                        <span className="inline-flex w-fit rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] backdrop-blur-sm">
                          {book.category}
                        </span>
                        <div>
                          <h3 className="text-xl font-extrabold leading-tight">
                            {book.title}
                          </h3>
                          <p className="mt-1 text-xs font-bold opacity-90">by {book.author}</p>
                        </div>
                      </div>
                    )}

                    {/* Price Badge */}
                    <span
                      className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-extrabold shadow-md ${
                        book.priceUsd <= 0
                          ? 'bg-[#DCFCE7] text-[#14532D] border border-[#86EFAC]'
                          : 'bg-[#2a1a4a] text-white'
                      }`}
                    >
                      {priceLabel}
                    </span>

                    {book.isAuthorMe && (
                      <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-extrabold text-[#5b3bb3] shadow-sm">
                        Your Book
                      </span>
                    )}
                  </div>

                  {/* Metadata */}
                  <div className="mt-4 flex flex-1 flex-col">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold text-[#7c5cd6]">
                      <span>{book.category}</span>
                      <span className="text-[#8f7fa5]">{book.ageRating}</span>
                    </div>

                    <h2 className="mt-1 line-clamp-2 text-base font-extrabold leading-snug text-[#2a1a4a] group-hover:text-[#5b3bb3]">
                      {book.title}
                    </h2>
                    <p className="mt-0.5 text-xs font-bold text-[#7b6e91]">by {book.author}</p>

                    <p className="mt-2 line-clamp-2 flex-1 text-xs font-semibold leading-5 text-[#5a5566]">
                      {book.description}
                    </p>

                    {isSampleBook(book) && (
                      <p className="mt-2 text-[10px] font-medium leading-4 text-[#6b7280]">
                        {book.copyright || COPYRIGHT}
                      </p>
                    )}

                    <div className="mt-4 flex items-center justify-between border-t border-[#f0e9f8] pt-3 text-xs font-extrabold">
                      <span className="inline-flex items-center gap-1 text-[#c28312]">
                        <Star size={13} fill="currentColor" />
                        {ratingInfo.average > 0 ? ratingInfo.average.toFixed(1) : 'New'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#7b6e91]">
                        <Eye size={13} />
                        {book.reads} reads
                      </span>
                      <span className="text-[#5b3bb3]">{priceLabel}</span>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
