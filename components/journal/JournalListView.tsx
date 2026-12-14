'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  BookOpen,
  Calendar,
  LayoutTemplate,
  MessageCircle,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { SiteNav } from '@/components/SiteNav'
import { formatBoardDate } from '@/lib/boards'
import {
  loadJournalStudioPages,
  saveJournalStudioPages,
  type JournalStudioPage,
} from '@/lib/journalStudio'
import { loadWriteState, type JournalEntry } from '@/lib/writeData'

export function JournalListView() {
  const [studioPages, setStudioPages] = useState<JournalStudioPage[]>([])
  const [classicEntries, setClassicEntries] = useState<JournalEntry[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const sync = () => {
      setStudioPages(loadJournalStudioPages())
      setClassicEntries(loadWriteState().journalEntries)
      setReady(true)
    }
    sync()
    window.addEventListener('haven-journals-updated', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('haven-journals-updated', sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  function handleDeleteStudioPage(id: string) {
    if (!window.confirm('Remove this journal spread from My Journals?')) return
    const next = studioPages.filter((p) => p.id !== id)
    setStudioPages(next)
    saveJournalStudioPages(next)
  }

  return (
    <div className="min-h-screen bg-[#F3F0FF] text-[#4A3B7A]">
      <SiteNav active="write" maxWidthClass="max-w-[1360px]" />

      <main className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">HaVen Journal Studio</p>
            <h1 className="font-serif-brand mt-1 text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#4A3B7A]">
              My Journals
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm font-medium text-[#6B5B9A]">
              Open any journal entry or visual spread inside HaVen Journal Studio — sketch, drop Pinterest photos, freehand crop, add highlight blocks, and share with buddies.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/journal/studio?template=flourish"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#C9BFEF] bg-[#E6E0FF] px-3.5 text-xs font-bold text-[#4A3B7A] transition hover:bg-[#B8A9E6] hover:text-white"
            >
              <Sparkles size={14} />
              Quick Junk Journal
            </Link>
            <Link
              href="/journal/studio?template=happydownloads"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#C9BFEF] bg-white px-3.5 text-xs font-bold text-[#4A3B7A] transition hover:bg-[#E6E0FF]"
            >
              <LayoutTemplate size={14} />
              Travel Highlight Spread
            </Link>
            <Link
              href="/journal/studio?template=blank"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#4A3B7A] px-4 text-xs font-bold text-white shadow-sm transition hover:bg-[#3A2D63]"
            >
              <Plus size={15} />
              New Studio Page
            </Link>
          </div>
        </div>

        {/* Studio Spreads Grid */}
        <section className="mt-8">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif-brand text-[20px] font-bold text-[#4A3B7A]">
              Studio Spreads ({studioPages.length})
            </h2>
            <Link
              href="/journal/studio"
              className="text-xs font-bold text-[#6B5B9A] underline-offset-4 hover:text-[#4A3B7A] hover:underline"
            >
              Open Studio Canvas →
            </Link>
          </div>

          {!ready ? (
            <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1].map((i) => (
                <div key={i} className="h-52 animate-pulse rounded-2xl border border-[#DDD5F7] bg-white/80" />
              ))}
            </div>
          ) : (
            <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {studioPages.map((sp) => (
                <article
                  key={sp.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#DDD5F7] bg-white shadow-[0_8px_24px_rgba(74,59,122,0.06)] transition hover:-translate-y-0.5 hover:border-[#B8A9E6]"
                >
                  <div
                    className="flex h-28 items-start justify-between p-4"
                    style={{
                      background:
                        sp.template === 'flourish'
                          ? 'linear-gradient(135deg, #F8F3EA 0%, #E6E0FF 100%)'
                          : sp.template === 'happydownloads'
                            ? 'linear-gradient(135deg, #E6E0FF 0%, #E0F2FE 100%)'
                            : 'linear-gradient(135deg, #F3F0FF 0%, #E6E0FF 100%)',
                    }}
                  >
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#DDD5F7] bg-white px-2.5 py-1 text-[11px] font-bold text-[#4A3B7A]">
                      {sp.template === 'flourish'
                        ? 'Flourish • Junk Journal'
                        : sp.template === 'happydownloads'
                          ? 'HappyDownloads • Travel'
                          : 'Studio Canvas'}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleDeleteStudioPage(sp.id)}
                      aria-label={`Delete ${sp.title}`}
                      className="rounded-lg bg-white/80 p-1.5 text-[#6B5B9A] transition hover:bg-white hover:text-[#4A3B7A]"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h3 className="font-serif-brand text-[18px] font-bold leading-snug text-[#4A3B7A]">
                        {sp.title}
                      </h3>
                      <p className="mt-1.5 text-xs font-medium text-[#6B5B9A]">
                        {sp.images.length} stickers/photos • {sp.texts.length} notes • {sp.shapes.length} highlight blocks
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E6E0FF] pt-3.5">
                      <div className="flex items-center gap-2.5 text-[11px] font-semibold text-[#7E6DB0]">
                        <span className="inline-flex items-center gap-1">
                          <Calendar size={12} />
                          {formatBoardDate(sp.updatedAt)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MessageCircle size={12} />
                          {(sp.comments ?? []).length}
                        </span>
                      </div>
                      <Link
                        href={`/journal/studio?id=${encodeURIComponent(sp.id)}`}
                        className="inline-flex h-10 items-center justify-center rounded-xl bg-[#4A3B7A] px-3.5 text-xs font-bold text-white transition hover:bg-[#3A2D63]"
                      >
                        Open in Studio →
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Existing Journal Entries (Preserved — Open directly into Studio!) */}
        <section className="mt-10">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-serif-brand text-[20px] font-bold text-[#4A3B7A]">
                Saved Text Entries ({classicEntries.length})
              </h2>
              <p className="mt-0.5 text-xs font-medium text-[#6B5B9A]">
                All of your existing HaVen Write journal entries are kept safe — open any entry in Journal Studio to decorate it.
              </p>
            </div>
            <Link
              href="/write"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#C9BFEF] bg-white px-3.5 text-xs font-bold text-[#4A3B7A] hover:bg-[#E6E0FF]"
            >
              <BookOpen size={14} />
              Text Journal
            </Link>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {classicEntries.map((entry) => (
              <article
                key={entry.id}
                className="flex flex-col justify-between rounded-2xl border border-[#DDD5F7] bg-white p-5 shadow-[0_6px_20px_rgba(74,59,122,0.05)]"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-[#E6E0FF] px-2.5 py-0.5 text-[10px] font-bold text-[#4A3B7A]">
                      {entry.shortDate}
                    </span>
                    <span className="rounded-full bg-[#F3F0FF] px-2.5 py-0.5 text-[10px] font-bold text-[#6B5B9A]">
                      {entry.mood}
                    </span>
                    <span className="rounded-full bg-[#F3F0FF] px-2.5 py-0.5 text-[10px] font-bold text-[#6B5B9A]">
                      {entry.weather}
                    </span>
                  </div>
                  <h3 className="mt-3 text-[16px] font-bold text-[#4A3B7A]">{entry.title}</h3>
                  <p className="mt-1.5 line-clamp-3 text-xs font-medium leading-5 text-[#6B5B9A]">
                    {entry.content || entry.prompt || 'Open in Studio to start creating your visual spread.'}
                  </p>
                </div>

                <div className="mt-4 border-t border-[#E6E0FF] pt-3">
                  <Link
                    href={`/journal/studio?entry=${encodeURIComponent(entry.id)}`}
                    className="inline-flex h-10 w-full items-center justify-center rounded-xl bg-[#E6E0FF] px-3 text-xs font-bold text-[#4A3B7A] transition hover:bg-[#4A3B7A] hover:text-white"
                  >
                    Open Entry in Studio →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
