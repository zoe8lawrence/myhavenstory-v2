'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  BookOpen,
  DollarSign,
  Eye,
  Lock,
  Pencil,
  ShoppingBag,
  Sparkles,
  Trash2,
} from 'lucide-react'
import {
  getActiveWriterPrice,
  getWriterEntitlement,
  loadSavedCurrency,
  saveCurrency,
  type CurrencyCode,
} from '@/lib/pricing'
import {
  deletePublishedBook,
  formatCurrencyAmount,
  formatStoreBookPrice,
  loadPublishedStoreBooks,
  type PublishedStoreBook,
} from '@/lib/storeCatalog'
import { StoreNav } from '@/components/store/StoreNav'

export function WriterDashboardView() {
  const [myBooks, setMyBooks] = useState<PublishedStoreBook[]>([])
  const [currency, setCurrency] = useState<CurrencyCode>('USD')
  const [isWriter, setIsWriter] = useState(false)
  const [founderCount, setFounderCount] = useState(0)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const sync = () => {
      const ent = getWriterEntitlement()
      setIsWriter(ent.isWriter)
      setFounderCount(ent.founderCount)
      setCurrency(loadSavedCurrency())
      setMyBooks(loadPublishedStoreBooks())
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

  function handleDelete(book: PublishedStoreBook) {
    if (!window.confirm(`Delete "${book.title}" from HaVen Store?`)) return
    deletePublishedBook(book.id)
    setMyBooks(loadPublishedStoreBooks())
  }

  const totals = useMemo(() => {
    let earningsUsd = 0
    let sales = 0
    let reads = 0
    let views = 0
    for (const book of myBooks) {
      const s = book.sales ?? 0
      const p = book.priceUsd ?? 0
      earningsUsd += s * p * 0.85
      sales += s
      reads += book.reads ?? 0
      views += book.views ?? 0
    }
    return { earningsUsd, sales, reads, views }
  }, [myBooks])

  const maxReads = useMemo(
    () => Math.max(1, ...myBooks.map((b) => b.reads ?? 0)),
    [myBooks]
  )

  const activeWriterPrice = getActiveWriterPrice(currency, founderCount)

  return (
    <div className="min-h-screen bg-[#fdfbff] text-[#2a1a4a]">
      <StoreNav active="dashboard" currency={currency} onCurrencyChange={handleCurrencyChange} />

      <main className="mx-auto max-w-[1260px] px-4 py-7 sm:px-6 lg:px-8">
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
          <div className="h-64 animate-pulse rounded-3xl border border-[#e4dced] bg-white" />
        ) : !isWriter ? (
          <section className="mx-auto max-w-2xl rounded-3xl border-2 border-[#c9a7eb] bg-white p-8 text-center shadow-[0_16px_42px_rgba(124,92,214,0.14)] sm:p-10">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-[#ede6f7] text-[#7c5cd6]">
              <Lock size={30} />
            </span>
            <p className="eyebrow mt-4 !text-[#6848c2]">Writer Studio Only</p>
            <h1 className="mt-2 text-2xl font-extrabold text-[#2a1a4a] sm:text-3xl">
              Unlock Writer Studio — {activeWriterPrice.label}
            </h1>
            <p className="mx-auto mt-3 max-w-lg text-sm font-semibold leading-6 text-[#5a5566]">
              Track your published books, 85% earnings, sales, reads, and views in the Writer Dashboard.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/pricing"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#7c5cd6] px-6 py-3 text-sm font-extrabold text-white shadow-md hover:bg-[#6848c2]"
              >
                <Sparkles size={16} />
                {activeWriterPrice.isFounder
                  ? `Claim Founder — ${activeWriterPrice.price}`
                  : `Buy Writer Studio — ${activeWriterPrice.price}`}
              </Link>
              <Link href="/store" className="button-secondary !py-3 !px-5">
                Back to Store
              </Link>
            </div>
          </section>
        ) : (
          <>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow !text-[#6848c2]">Author Earnings &amp; Analytics</p>
                <h1 className="mt-1 text-3xl font-extrabold tracking-[-0.04em] text-[#2a1a4a]">
                  Writer Dashboard
                </h1>
                <p className="mt-1 text-sm font-semibold text-[#6b5f7e]">
                  Writers keep 85%. HaVen keeps 15% for hosting &amp; payments.
                </p>
              </div>
              <Link
                href="/store/publish"
                className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#7c5cd6] px-5 py-3 text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(124,92,214,0.22)] hover:bg-[#6848c2]"
              >
                + Publish Your Book
              </Link>
            </div>

            {/* 4 Summary Cards */}
            <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-[#d6c2ef] bg-gradient-to-br from-[#7c5cd6] to-[#5b3bb3] p-5 text-white shadow-[0_12px_28px_rgba(124,92,214,0.24)]">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#e7dafb]">
                    Total Earnings (85%)
                  </p>
                  <DollarSign size={18} className="text-white/90" />
                </div>
                <p className="mt-3 text-3xl font-extrabold">
                  {formatCurrencyAmount(totals.earningsUsd, currency)}
                </p>
                <p className="mt-1 text-[11px] font-bold text-[#e7dafb]">
                  85% author share of every sale
                </p>
              </div>

              <div className="rounded-2xl border border-[#e4dced] bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="eyebrow">Total Sales</p>
                  <ShoppingBag size={18} className="text-[#7c5cd6]" />
                </div>
                <p className="mt-3 text-3xl font-extrabold text-[#2a1a4a]">{totals.sales}</p>
                <p className="mt-1 text-xs font-bold text-[#8f7fa5]">Completed purchases</p>
              </div>

              <div className="rounded-2xl border border-[#e4dced] bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="eyebrow">Total Reads</p>
                  <BookOpen size={18} className="text-[#7c5cd6]" />
                </div>
                <p className="mt-3 text-3xl font-extrabold text-[#2a1a4a]">{totals.reads}</p>
                <p className="mt-1 text-xs font-bold text-[#8f7fa5]">Sample &amp; full opens</p>
              </div>

              <div className="rounded-2xl border border-[#e4dced] bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="eyebrow">Total Views</p>
                  <Eye size={18} className="text-[#7c5cd6]" />
                </div>
                <p className="mt-3 text-3xl font-extrabold text-[#2a1a4a]">{totals.views}</p>
                <p className="mt-1 text-xs font-bold text-[#8f7fa5]">Store book page visits</p>
              </div>
            </section>

            {/* Payout Note */}
            <div className="mt-5 rounded-2xl border border-[#dbc7f2] bg-[#f8f3fd] px-5 py-3.5 text-xs font-extrabold text-[#4e3b73] sm:text-sm">
              Payouts via PayFast / PayPal — Coming Soon. Earnings tracked here.
            </div>

            {/* My Books Table */}
            <section className="mt-6 overflow-hidden rounded-3xl border border-[#e4dced] bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-[#efe7f9] px-6 py-4">
                <h2 className="text-lg font-extrabold text-[#2a1a4a]">
                  My Books ({myBooks.length})
                </h2>
                <span className="text-xs font-bold text-[#8f7fa5]">
                  Earnings = Sales × Price × 0.85
                </span>
              </div>

              {myBooks.length === 0 ? (
                <div className="p-12 text-center">
                  <BookOpen className="mx-auto text-[#a98ce3]" size={30} />
                  <h3 className="mt-3 text-base font-extrabold text-[#2a1a4a]">
                    You haven&apos;t published any books yet
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-[#6b5f7e]">
                    Upload your first novel, poetry collection, or journal to start tracking reads &amp; 85% earnings.
                  </p>
                  <Link
                    href="/store/publish"
                    className="mt-4 inline-flex rounded-xl bg-[#7c5cd6] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#6848c2]"
                  >
                    + Publish Your Book
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] text-left">
                    <thead>
                      <tr className="border-b border-[#efe7f9] bg-[#faf7fe] text-[11px] font-extrabold uppercase tracking-[0.1em] text-[#7b6e91]">
                        <th className="px-6 py-3">Book</th>
                        <th className="px-4 py-3">Price</th>
                        <th className="px-4 py-3">Sales</th>
                        <th className="px-4 py-3">Reads</th>
                        <th className="px-4 py-3">Earnings (85%)</th>
                        <th className="px-6 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f2ecfa] text-sm">
                      {myBooks.map((book) => {
                        const bookEarningsUsd = (book.sales ?? 0) * (book.priceUsd ?? 0) * 0.85
                        return (
                          <tr key={book.id} className="hover:bg-[#fcfaff]">
                            <td className="px-6 py-3.5">
                              <Link
                                href={`/store/book/${book.id}`}
                                className="flex items-center gap-3 group"
                              >
                                <div className="h-12 w-8 shrink-0 overflow-hidden rounded-md border border-[#e4dced]">
                                  {book.coverImage ? (
                                    <img
                                      src={book.coverImage}
                                      alt={book.title}
                                      className="h-full w-full object-cover"
                                    />
                                  ) : (
                                    <div
                                      style={{ background: book.coverGradient }}
                                      className="h-full w-full"
                                    />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <p className="truncate font-extrabold text-[#2a1a4a] group-hover:text-[#5b3bb3]">
                                    {book.title}
                                  </p>
                                  <p className="text-[11px] font-bold text-[#8f7fa5]">
                                    {book.category} · {book.chapters.length} ch
                                  </p>
                                </div>
                              </Link>
                            </td>
                            <td className="px-4 py-3.5 font-extrabold text-[#2a1a4a]">
                              {formatStoreBookPrice(book.priceUsd, currency)}
                            </td>
                            <td className="px-4 py-3.5 font-bold text-[#4e465c]">
                              {book.sales ?? 0}
                            </td>
                            <td className="px-4 py-3.5 font-bold text-[#4e465c]">
                              {book.reads ?? 0}
                            </td>
                            <td className="px-4 py-3.5 font-extrabold text-[#1f7a4d]">
                              {formatCurrencyAmount(bookEarningsUsd, currency)}
                            </td>
                            <td className="px-6 py-3.5 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <Link
                                  href={`/store/publish?edit=${book.id}`}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#dfd2ef] bg-white px-2.5 py-1.5 text-xs font-extrabold text-[#5b3bb3] hover:bg-[#f4ecfd]"
                                >
                                  <Pencil size={12} />
                                  Edit
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(book)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#f4ccd2] bg-[#fff8f8] px-2.5 py-1.5 text-xs font-extrabold text-[#9e2b3b] hover:bg-[#fde9ec]"
                                >
                                  <Trash2 size={12} />
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Simple CSS Bar Chart of Reads per Book */}
            {myBooks.length > 0 && (
              <section className="mt-6 rounded-3xl border border-[#e4dced] bg-white p-6 shadow-sm">
                <p className="eyebrow">Reads per Book</p>
                <h2 className="mt-1 text-lg font-extrabold text-[#2a1a4a]">Reader Activity</h2>
                <div className="mt-5 space-y-3">
                  {myBooks.map((book) => {
                    const reads = book.reads ?? 0
                    const widthPct = Math.max(4, Math.round((reads / maxReads) * 100))
                    return (
                      <div key={book.id} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-extrabold text-[#2a1a4a]">
                          <span className="truncate pr-3">{book.title}</span>
                          <span className="shrink-0 text-[#5b3bb3]">{reads} reads</span>
                        </div>
                        <div className="h-4 w-full overflow-hidden rounded-full bg-[#efe7f9]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#9d7ae0] to-[#6848c2] transition-all duration-300"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  )
}
