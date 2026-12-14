'use client'

import { FormEvent, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Layers, LayoutGrid, Lock, Search, X } from 'lucide-react'
import {
  BOARD_COVER_COLORS,
  type BoardCoverColor,
  type IdeaBoard,
  createBoardId,
  formatBoardDate,
  getBoardCoverGradient,
  loadBoards,
  saveBoards,
} from '@/lib/boards'
import { FREE_BOARD_LIMIT, getWriterEntitlement } from '@/lib/pricing'
import { BoardsNav } from '@/components/boards/BoardsNav'
import { WriterUnlockModal } from '@/components/WriterUnlockModal'

export function BoardsListView() {
  const [boards, setBoards] = useState<IdeaBoard[]>([])
  const [ready, setReady] = useState(false)
  const [search, setSearch] = useState('')
  const [newBoardOpen, setNewBoardOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [coverColor, setCoverColor] = useState<BoardCoverColor>('lavender')
  const [isWriter, setIsWriter] = useState(false)
  const [unlockFeature, setUnlockFeature] = useState<string | null>(null)

  useEffect(() => {
    setBoards(loadBoards())
    setReady(true)
    const sync = () => setIsWriter(getWriterEntitlement().isWriter)
    sync()
    window.addEventListener('storage', sync)
    window.addEventListener('haven-entitlement-change', sync)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('haven-entitlement-change', sync)
    }
  }, [])

  const freeLimitReached = !isWriter && boards.length >= FREE_BOARD_LIMIT

  const filteredBoards = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return boards
    return boards.filter(
      (board) =>
        board.title.toLowerCase().includes(query) ||
        board.description.toLowerCase().includes(query) ||
        board.cards.some(
          (card) =>
            card.title.toLowerCase().includes(query) ||
            card.notes.toLowerCase().includes(query)
        )
    )
  }, [boards, search])

  function handleCreateBoard(event: FormEvent) {
    event.preventDefault()
    const cleanTitle = title.trim()
    if (!cleanTitle) return

    const newBoard: IdeaBoard = {
      id: createBoardId(cleanTitle),
      title: cleanTitle,
      description: description.trim() || 'Ideas, characters, places, and notes.',
      coverColor,
      cards: [],
      links: [],
      drawings: [],
      stickies: [],
      texts: [],
      linksInitialized: true,
      createdAt: new Date().toISOString(),
    }

    const updated = [...boards, newBoard]
    setBoards(updated)
    saveBoards(updated)
    setTitle('')
    setDescription('')
    setCoverColor('lavender')
    setNewBoardOpen(false)
  }

  return (
    <div className="min-h-screen bg-[#fdfbff] text-[#2a1a4a]">
      <BoardsNav />

      <main className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Writer&apos;s Idea Space</p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-[-0.04em] text-[#2a1a4a] sm:text-4xl">
              HaVen Boards
            </h1>
            <p className="mt-2 max-w-2xl text-sm font-semibold text-[#6f6382] sm:text-base">
              Ideas for Beyond Words and I Scream — Characters, Places, Plot, Scenes, all in one place.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (freeLimitReached) {
                setUnlockFeature('Unlimited Boards (Free plan allows max 3 boards)')
              } else {
                setNewBoardOpen(true)
              }
            }}
            className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-[#7c5cd6] px-4 py-3 text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(124,92,214,0.22)] transition hover:-translate-y-0.5 hover:bg-[#6848c2]"
          >
            {freeLimitReached && <Lock size={15} />}
            + New Board
          </button>
        </div>

        {ready && !isWriter && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#dbc7f2] bg-[#f8f3fd] px-4 py-3 text-xs font-bold text-[#4e3b73]">
            <span className="flex items-center gap-2">
              <Lock size={14} className="shrink-0 text-[#7c5cd6]" />
              Free Reader: {boards.length} / {FREE_BOARD_LIMIT} Boards (view-only demo — no Export, no Draw Mode).
            </span>
            <button
              type="button"
              onClick={() => setUnlockFeature('Unlimited Boards, Draw Mode & Export')}
              className="rounded-lg bg-[#7c5cd6] px-3 py-1.5 text-xs font-extrabold text-white hover:bg-[#6848c2]"
            >
              Unlock Writer Studio
            </button>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="relative block w-full sm:max-w-md" aria-label="Search boards">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8f7fa5]"
              size={18}
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search boards..."
              className="h-11 w-full rounded-xl border border-[#ded2ed] bg-white pl-10 pr-4 text-sm font-semibold text-[#2a1a4a] outline-none transition placeholder:text-[#9b93a8] focus:border-[#7c5cd6] focus:ring-4 focus:ring-[#c9a7eb]/25"
            />
          </label>

          {ready && (
            <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#8f7fa5]">
              {filteredBoards.length} {filteredBoards.length === 1 ? 'board' : 'boards'}
            </p>
          )}
        </div>

        {!ready ? (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {[0, 1].map((placeholder) => (
              <div
                key={placeholder}
                className="h-64 animate-pulse rounded-2xl border border-[#e7def3] bg-white/80"
              />
            ))}
          </div>
        ) : filteredBoards.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-[#c9a7eb] bg-[#f8f3fd] p-12 text-center">
            <LayoutGrid className="mx-auto text-[#a98ce3]" size={30} />
            <h2 className="mt-3 text-lg font-extrabold text-[#2a1a4a]">No matching boards</h2>
            <p className="mt-1 text-sm font-semibold text-[#7b6e91]">
              Try a different search term or create a new board for your ideas.
            </p>
            {search.trim() ? (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="mt-4 rounded-xl bg-[#c9a7eb] px-4 py-2 text-xs font-extrabold text-[#2a1a4a]"
              >
                Clear search
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setNewBoardOpen(true)}
                className="mt-4 rounded-xl bg-[#7c5cd6] px-4 py-2 text-xs font-extrabold text-white"
              >
                + New Board
              </button>
            )}
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {filteredBoards.map((board) => (
              <article
                key={board.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#e4dced] bg-white shadow-[0_10px_28px_rgba(42,26,74,0.06)] transition hover:-translate-y-0.5 hover:border-[#c9a7eb] hover:shadow-[0_14px_34px_rgba(124,92,214,0.12)]"
              >
                <div
                  className="relative h-28 w-full px-6 py-4"
                  style={{ background: getBoardCoverGradient(board.coverColor) }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-extrabold text-[#2a1a4a] shadow-sm">
                      <Layers size={13} className="text-[#7c5cd6]" />
                      {board.cards.length} {board.cards.length === 1 ? 'card' : 'cards'}
                    </span>
                    {board.createdAt && (
                      <span className="rounded-full bg-black/25 px-2.5 py-1 text-[11px] font-bold text-white/95 backdrop-blur-sm">
                        {formatBoardDate(board.createdAt)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h2 className="text-xl font-extrabold tracking-[-0.02em] text-[#2a1a4a]">
                      {board.title}
                    </h2>
                    <p className="mt-2 text-sm font-semibold leading-6 text-[#6b5f7e]">
                      {board.description}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#f0e9f8] pt-4">
                    <span className="text-xs font-extrabold text-[#8f7fa5]">
                      {board.cards.length} {board.cards.length === 1 ? 'card' : 'cards'} •{' '}
                      {board.links.length} {board.links.length === 1 ? 'link' : 'links'}
                    </span>
                    <Link
                      href={`/boards/${board.id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#ede6f7] px-4 py-2.5 text-sm font-extrabold text-[#5b3bb3] transition hover:bg-[#7c5cd6] hover:text-white"
                    >
                      Open Board →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {newBoardOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="new-board-title">
          <div className="modal-card !w-[min(100%,480px)]">
            <div className="flex items-center justify-between">
              <h2 id="new-board-title" className="text-xl font-extrabold text-[#2a1a4a]">
                New Board
              </h2>
              <button
                type="button"
                onClick={() => setNewBoardOpen(false)}
                className="rounded-lg p-2 text-[#8f7fa5] hover:bg-[#f3edfb]"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateBoard} className="mt-4 space-y-4">
              <div>
                <label htmlFor="board-title-input" className="block text-xs font-extrabold uppercase tracking-[0.12em] text-[#7b6e91]">
                  Board Title *
                </label>
                <input
                  id="board-title-input"
                  type="text"
                  required
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="e.g. Beyond Words — Chapter Notes"
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#ded2ed] bg-white px-3.5 text-sm font-semibold text-[#2a1a4a] outline-none focus:border-[#7c5cd6] focus:ring-4 focus:ring-[#c9a7eb]/25"
                />
              </div>

              <div>
                <label htmlFor="board-desc-input" className="block text-xs font-extrabold uppercase tracking-[0.12em] text-[#7b6e91]">
                  Description
                </label>
                <textarea
                  id="board-desc-input"
                  rows={3}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="What story, poems, characters, or scenes belong on this board?"
                  className="mt-1.5 w-full rounded-xl border border-[#ded2ed] bg-white p-3.5 text-sm font-semibold text-[#2a1a4a] outline-none focus:border-[#7c5cd6] focus:ring-4 focus:ring-[#c9a7eb]/25"
                />
              </div>

              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#7b6e91]">
                  Cover Color
                </p>
                <div className="mt-2 flex flex-wrap gap-2.5">
                  {BOARD_COVER_COLORS.map((swatch) => {
                    const selected = coverColor === swatch.id
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        onClick={() => setCoverColor(swatch.id)}
                        title={swatch.label}
                        className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-extrabold transition ${
                          selected
                            ? 'border-[#7c5cd6] bg-[#f1e9fb] text-[#5b3bb3]'
                            : 'border-[#e4dced] bg-white text-[#6d6275] hover:border-[#c9a7eb]'
                        }`}
                      >
                        <span className={`h-3.5 w-3.5 rounded-full ${swatch.dot}`} />
                        {swatch.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewBoardOpen(false)}
                  className="button-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#7c5cd6] px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#6848c2]"
                >
                  Create Board
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <WriterUnlockModal
        open={unlockFeature !== null}
        featureName={unlockFeature ?? undefined}
        onClose={() => setUnlockFeature(null)}
      />
    </div>
  )
}
