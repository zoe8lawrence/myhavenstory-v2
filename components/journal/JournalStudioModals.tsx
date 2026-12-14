'use client'

import { FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import {
  Check,
  Copy,
  Heart,
  Image as ImageIcon,
  Link2,
  Loader2,
  MessageCircle,
  Reply,
  Search,
  Send,
  Sparkles,
  Type,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import {
  createCommentId,
  DEFAULT_BOARD_BUDDIES,
  formatRelativeCommentTime,
  type BoardBuddy,
  type BoardCardComment,
} from '@/lib/boards'
import {
  getJournalFontCss,
  JOURNAL_FONTS,
  STUDIO_ASSETS,
  type JournalFontId,
  type JournalImageKind,
} from '@/lib/journalStudio'

type PinterestGridItem = {
  id: string
  title: string
  category?: string
  width: number
  height: number
  src: string
  sourceLabel?: string
}

export function PinterestImportModal({
  open,
  onClose,
  onSelectImage,
  onUploadFile,
}: {
  open: boolean
  onClose: () => void
  onSelectImage: (item: { src: string; label: string; width: number; height: number; kind: JournalImageKind }) => void
  onUploadFile: () => void
}) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<PinterestGridItem[]>([])
  const [loading, setLoading] = useState(false)
  const [linkInput, setLinkInput] = useState('')
  const [importingLink, setImportingLink] = useState(false)
  const [linkError, setLinkError] = useState('')

  async function runSearch(searchTerm: string) {
    setLoading(true)
    try {
      const res = await fetch(`/api/pinterest?q=${encodeURIComponent(searchTerm)}`)
      const data = await res.json()
      if (data?.ok && Array.isArray(data.results)) {
        setResults(data.results)
      }
    } catch {
      // Fallback to local studio assets if offline
      setResults(
        STUDIO_ASSETS.map((a) => ({
          id: a.id,
          title: a.label,
          category: a.category,
          width: a.width,
          height: a.height,
          src: a.src,
          sourceLabel: 'My Haven Studio',
        }))
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (open) {
      void runSearch('')
      setLinkError('')
    }
  }, [open])

  if (!open) return null

  function handleSearchSubmit(event: FormEvent) {
    event.preventDefault()
    void runSearch(query)
  }

  async function handlePasteLinkImport(event: FormEvent) {
    event.preventDefault()
    const clean = linkInput.trim()
    if (!clean) return
    setImportingLink(true)
    setLinkError('')
    try {
      const res = await fetch(`/api/pinterest?url=${encodeURIComponent(clean)}`)
      const data = await res.json()
      if (data?.ok && data.pin?.src) {
        onSelectImage({
          src: data.pin.src,
          label: data.pin.title || 'Pinterest Import',
          width: data.pin.width || 220,
          height: data.pin.height || 260,
          kind: 'image',
        })
        setLinkInput('')
        onClose()
      } else {
        setLinkError(data?.error || 'Could not import that Pinterest link.')
      }
    } catch {
      setLinkError('Could not reach Pinterest right now. Try uploading from device instead.')
    } finally {
      setImportingLink(false)
    }
  }

  const quickChips = ['All', 'washi tape', 'stickers', 'photos', 'travel', 'coffee', 'paper scraps']

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pinterest-modal-title"
      onClick={onClose}
    >
      <div
        className="modal-card !w-[min(100%,680px)] max-h-[90vh] flex flex-col overflow-hidden !p-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-2 w-full bg-gradient-to-r from-[#E6E0FF] via-[#B8A9E6] to-[#4A3B7A]" />

        <div className="flex items-center justify-between gap-3 border-b border-[#E6E0FF] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#E6E0FF] text-[#4A3B7A]">
              <Search size={18} />
            </span>
            <div>
              <h2 id="pinterest-modal-title" className="font-serif-brand text-[20px] font-bold text-[#4A3B7A]">
                Search Pinterest &amp; Import Photos
              </h2>
              <p className="text-xs font-medium text-[#6B5B9A]">
                Tap any image to drop it onto your journal canvas as a draggable, rotatable sticker.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Pinterest modal"
            className="grid h-9 w-9 place-items-center rounded-xl text-[#6B5B9A] hover:bg-[#E6E0FF] hover:text-[#4A3B7A]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
            <label className="relative flex-1">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7E6DB0]"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Pinterest for stickers, photos, washi tape..."
                aria-label="Search Pinterest for stickers, photos, washi tape"
                className="h-10 w-full rounded-xl border border-[#C9BFEF] bg-[#F3F0FF]/70 pl-10 pr-3.5 text-xs font-semibold text-[#4A3B7A] outline-none placeholder:text-[#8E80BA] focus:border-[#4A3B7A] focus:bg-white sm:text-sm"
              />
            </label>
            <button
              type="submit"
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-[#4A3B7A] px-4 text-xs font-bold text-white transition hover:bg-[#3A2D63]"
            >
              Search
            </button>
          </form>

          {/* Quick Topic Chips */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
            {quickChips.map((chip) => {
              const value = chip === 'All' ? '' : chip
              const active = query.toLowerCase() === value.toLowerCase()
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => {
                    setQuery(value)
                    void runSearch(value)
                  }}
                  className={`h-8 shrink-0 rounded-full border px-3 text-xs font-bold capitalize transition ${
                    active
                      ? 'border-[#4A3B7A] bg-[#4A3B7A] text-white'
                      : 'border-[#DDD5F7] bg-[#F3F0FF] text-[#4A3B7A] hover:bg-[#E6E0FF]'
                  }`}
                >
                  {chip}
                </button>
              )
            })}
          </div>

          {/* Upload from Device + Paste Pinterest Link */}
          <div className="grid gap-3 rounded-2xl border border-[#DDD5F7] bg-[#F3F0FF]/70 p-3.5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
            <button
              type="button"
              onClick={() => {
                onClose()
                onUploadFile()
              }}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#B8A9E6] bg-white px-4 text-xs font-bold text-[#4A3B7A] transition hover:bg-[#E6E0FF]"
            >
              <Upload size={14} />
              <span>Upload from Device</span>
            </button>

            <form onSubmit={handlePasteLinkImport} className="flex min-w-0 items-center gap-2">
              <div className="relative min-w-0 flex-1">
                <Link2
                  size={14}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#7E6DB0]"
                />
                <input
                  type="url"
                  value={linkInput}
                  onChange={(e) => setLinkInput(e.target.value)}
                  placeholder="Paste Pinterest Link (https://pinterest.com/pin/... or image URL)"
                  aria-label="Paste Pinterest Link"
                  className="h-10 w-full rounded-xl border border-[#C9BFEF] bg-white pl-9 pr-3 text-xs font-semibold text-[#4A3B7A] outline-none placeholder:text-[#8E80BA] focus:border-[#4A3B7A]"
                />
              </div>
              <button
                type="submit"
                disabled={importingLink || !linkInput.trim()}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-[#4A3B7A] px-3.5 text-xs font-bold text-white transition hover:bg-[#3A2D63] disabled:opacity-45"
              >
                {importingLink ? <Loader2 size={14} className="animate-spin" /> : <ImageIcon size={14} />}
                <span>Import</span>
              </button>
            </form>
            {linkError && (
              <p className="text-xs font-semibold text-[#4A3B7A] sm:col-span-2">{linkError}</p>
            )}
          </div>

          {/* Results Grid */}
          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-36 animate-pulse rounded-2xl bg-[#E6E0FF]/70" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {results.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    const kind: JournalImageKind =
                      item.category === 'washi tape'
                        ? 'washi'
                        : item.category === 'stickers'
                          ? 'sticker'
                          : item.category === 'paper scraps'
                            ? 'scrap'
                            : 'image'
                    onSelectImage({
                      src: item.src,
                      label: item.title,
                      width: item.width,
                      height: item.height,
                      kind,
                    })
                    onClose()
                  }}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#DDD5F7] bg-white text-left transition hover:-translate-y-0.5 hover:border-[#4A3B7A] hover:shadow-md"
                >
                  <div className="flex h-32 w-full items-center justify-center bg-[#F3F0FF]/60 p-3">
                    <img
                      src={item.src}
                      alt={item.title}
                      className="max-h-full max-w-full object-contain transition group-hover:scale-105"
                    />
                  </div>
                  <div className="border-t border-[#E6E0FF] px-3 py-2">
                    <p className="line-clamp-1 text-xs font-bold text-[#4A3B7A]">{item.title}</p>
                    <p className="mt-0.5 text-[10px] font-semibold text-[#7E6DB0]">
                      Tap to drop on canvas
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const TITLE_FILL_SWATCHES = [
  { label: 'Deep Purple', hex: '#4A3B7A' },
  { label: 'Lavender', hex: '#B8A9E6' },
  { label: 'White', hex: '#FFFFFF' },
  { label: 'Warm Brown', hex: '#6B4423' },
  { label: 'Peach', hex: '#D97736' },
  { label: 'Ink Black', hex: '#1F2937' },
]

const TITLE_OUTLINE_SWATCHES = [
  { label: 'None', hex: '' },
  { label: 'Lavender', hex: '#B8A9E6' },
  { label: 'Deep Purple', hex: '#4A3B7A' },
  { label: 'White', hex: '#FFFFFF' },
  { label: 'Peach', hex: '#FFDAB9' },
  { label: 'Sky', hex: '#7DD3FC' },
]

export function CustomTitleModal({
  open,
  onClose,
  onCreateTitle,
}: {
  open: boolean
  onClose: () => void
  onCreateTitle: (cfg: {
    text: string
    fontFamily: JournalFontId
    fontSize: number
    color: string
    outlineColor?: string
    outlineWidth?: number
  }) => void
}) {
  const [text, setText] = useState('SUMMER IN AMALFI')
  const [fontFamily, setFontFamily] = useState<JournalFontId>('display')
  const [fontSize, setFontSize] = useState(42)
  const [color, setColor] = useState('#4A3B7A')
  const [outlineColor, setOutlineColor] = useState('#B8A9E6')
  const [outlineWidth, setOutlineWidth] = useState(2)

  if (!open) return null

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!text.trim()) return
    onCreateTitle({
      text: text.trim(),
      fontFamily,
      fontSize,
      color,
      outlineColor: outlineColor || undefined,
      outlineWidth: outlineColor ? outlineWidth : 0,
    })
    onClose()
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-title-modal-heading"
      onClick={onClose}
    >
      <div
        className="modal-card !w-[min(100%,520px)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#E6E0FF] text-[#4A3B7A]">
              <Type size={18} />
            </span>
            <div>
              <h2 id="custom-title-modal-heading" className="font-serif-brand text-[20px] font-bold text-[#4A3B7A]">
                Custom Title Maker
              </h2>
              <p className="text-xs font-medium text-[#6B5B9A]">
                HappyDownloads style — pick font, fill colour, and outline.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Title Maker"
            className="grid h-9 w-9 place-items-center rounded-xl text-[#6B5B9A] hover:bg-[#E6E0FF]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Live Preview */}
        <div className="mt-4 flex min-h-[88px] items-center justify-center rounded-2xl border border-[#DDD5F7] bg-[#F3F0FF] p-4 text-center">
          <span
            style={{
              fontFamily: getJournalFontCss(fontFamily),
              fontSize: `${Math.min(fontSize, 42)}px`,
              color,
              fontWeight: 700,
              WebkitTextStroke: outlineColor && outlineWidth ? `${outlineWidth}px ${outlineColor}` : undefined,
              paintOrder: 'stroke fill',
              lineHeight: 1.15,
            }}
          >
            {text.trim() || 'YOUR TITLE HERE'}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="custom-title-text" className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#7E6DB0]">
              Title Text
            </label>
            <input
              id="custom-title-text"
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="e.g. WEEKEND IN ROME"
              className="mt-1.5 h-10 w-full rounded-xl border border-[#C9BFEF] bg-white px-3.5 text-sm font-bold text-[#4A3B7A] outline-none focus:border-[#4A3B7A]"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#7E6DB0]">Font Style</p>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {JOURNAL_FONTS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFontFamily(f.id)}
                    style={{ fontFamily: f.css }}
                    className={`h-9 rounded-xl border px-2.5 text-xs font-bold transition ${
                      fontFamily === f.id
                        ? 'border-[#4A3B7A] bg-[#E6E0FF] text-[#4A3B7A]'
                        : 'border-[#DDD5F7] bg-white text-[#6B5B9A] hover:border-[#B8A9E6]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="title-size-range" className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#7E6DB0]">
                Size ({fontSize}px)
              </label>
              <input
                id="title-size-range"
                type="range"
                min={22}
                max={64}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="mt-3 w-full accent-[#4A3B7A]"
              />
              <label htmlFor="title-outline-range" className="mt-2 block text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#7E6DB0]">
                Outline ({outlineWidth}px)
              </label>
              <input
                id="title-outline-range"
                type="range"
                min={0}
                max={4}
                step={1}
                value={outlineWidth}
                onChange={(e) => setOutlineWidth(Number(e.target.value))}
                className="mt-1 w-full accent-[#4A3B7A]"
              />
            </div>
          </div>

          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#7E6DB0]">Fill Colour</p>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {TITLE_FILL_SWATCHES.map((s) => (
                <button
                  key={s.hex}
                  type="button"
                  onClick={() => setColor(s.hex)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold ${
                    color === s.hex ? 'border-[#4A3B7A] bg-[#E6E0FF] text-[#4A3B7A]' : 'border-[#DDD5F7] bg-white text-[#6B5B9A]'
                  }`}
                >
                  <span className="h-3.5 w-3.5 rounded-full border border-black/20" style={{ backgroundColor: s.hex }} />
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#7E6DB0]">Outline Colour</p>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {TITLE_OUTLINE_SWATCHES.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setOutlineColor(s.hex)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold ${
                    outlineColor === s.hex ? 'border-[#4A3B7A] bg-[#E6E0FF] text-[#4A3B7A]' : 'border-[#DDD5F7] bg-white text-[#6B5B9A]'
                  }`}
                >
                  {s.hex && <span className="h-3.5 w-3.5 rounded-full border border-black/20" style={{ backgroundColor: s.hex }} />}
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="button-secondary">
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex h-10 items-center justify-center rounded-xl bg-[#4A3B7A] px-5 text-xs font-extrabold text-white transition hover:bg-[#3A2D63]"
            >
              Add Title to Canvas
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function StickerDrawerModal({
  open,
  onClose,
  onSelectAsset,
}: {
  open: boolean
  onClose: () => void
  onSelectAsset: (asset: { src: string; label: string; width: number; height: number; kind: JournalImageKind }) => void
}) {
  const [cat, setCat] = useState<'all' | 'washi' | 'doodle' | 'scrap' | 'sticker' | 'photo'>('all')
  if (!open) return null

  const filtered = cat === 'all' ? STUDIO_ASSETS : STUDIO_ASSETS.filter((a) => a.category === cat)

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sticker-drawer-title"
      onClick={onClose}
    >
      <div
        className="modal-card !w-[min(100%,620px)] max-h-[88vh] flex flex-col overflow-hidden !p-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-2 w-full bg-gradient-to-r from-[#E6E0FF] via-[#B8A9E6] to-[#4A3B7A]" />
        <div className="flex items-center justify-between gap-2 border-b border-[#E6E0FF] px-5 py-4">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-[#4A3B7A]" />
            <div>
              <h2 id="sticker-drawer-title" className="font-serif-brand text-[20px] font-bold text-[#4A3B7A]">
                Washi Tape, Doodles &amp; Paper Scraps
              </h2>
              <p className="text-xs font-medium text-[#6B5B9A]">
                Tap any sticker or paper scrap to drop it onto your spread.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close stickers"
            className="grid h-9 w-9 place-items-center rounded-xl text-[#6B5B9A] hover:bg-[#E6E0FF]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-b border-[#E6E0FF] px-5 py-2.5">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'washi', label: 'Washi Tape' },
              { id: 'doodle', label: 'Doodles' },
              { id: 'scrap', label: 'Paper Scraps' },
              { id: 'sticker', label: 'Stickers' },
              { id: 'photo', label: 'Photos' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCat(tab.id)}
              className={`h-8 shrink-0 rounded-full border px-3 text-xs font-bold transition ${
                cat === tab.id
                  ? 'border-[#4A3B7A] bg-[#4A3B7A] text-white'
                  : 'border-[#DDD5F7] bg-[#F3F0FF] text-[#4A3B7A] hover:bg-[#E6E0FF]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid flex-1 grid-cols-2 gap-3 overflow-y-auto p-5 sm:grid-cols-3">
          {filtered.map((asset) => (
            <button
              key={asset.id}
              type="button"
              onClick={() => {
                onSelectAsset({
                  src: asset.src,
                  label: asset.label,
                  width: asset.width,
                  height: asset.height,
                  kind: asset.kind,
                })
                onClose()
              }}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#DDD5F7] bg-white text-left transition hover:-translate-y-0.5 hover:border-[#4A3B7A]"
            >
              <div className="flex h-28 items-center justify-center bg-[#F3F0FF]/60 p-3">
                <img
                  src={asset.src}
                  alt={asset.label}
                  className="max-h-full max-w-full object-contain transition group-hover:scale-105"
                />
              </div>
              <div className="border-t border-[#E6E0FF] px-3 py-2">
                <p className="line-clamp-1 text-xs font-bold text-[#4A3B7A]">{asset.label}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function renderMentionText(text: string) {
  return text.split(/(@[A-Za-z0-9_]+)/g).map((part, idx) =>
    part.startsWith('@') && part.length > 1 ? (
      <span key={`${part}-${idx}`} className="inline-block rounded-md bg-[#E6E0FF] px-1.5 py-0.5 font-extrabold text-[#4A3B7A]">
        {part}
      </span>
    ) : (
      <span key={idx}>{part}</span>
    )
  )
}

export function JournalBuddyModal({
  open,
  pageId,
  pageTitle,
  comments,
  buddies,
  initialTab = 'comments',
  onClose,
  onAddComment,
  onToggleHeart,
  onAddBuddy,
}: {
  open: boolean
  pageId: string
  pageTitle: string
  comments: BoardCardComment[]
  buddies: BoardBuddy[]
  initialTab?: 'comments' | 'share'
  onClose: () => void
  onAddComment: (comment: BoardCardComment) => void
  onToggleHeart: (commentId: string) => void
  onAddBuddy: (buddy: BoardBuddy) => void
}) {
  const [tab, setTab] = useState<'comments' | 'share'>(initialTab)
  const [draft, setDraft] = useState('')
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [buddyName, setBuddyName] = useState('')
  const [copied, setCopied] = useState(false)
  const buddyList = buddies.length > 0 ? buddies : DEFAULT_BOARD_BUDDIES
  const [activeAuthorId, setActiveAuthorId] = useState(buddyList[0].id)
  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (open) setTab(initialTab)
  }, [open, initialTab])

  const activeAuthor = buddyList.find((b) => b.id === activeAuthorId) ?? buddyList[0]

  const mentionMatch = useMemo(() => {
    const match = draft.match(/(?:^|\s)@([A-Za-z0-9_]*)$/)
    return match ? match[1].toLowerCase() : null
  }, [draft])

  const mentionSuggestions = useMemo(() => {
    if (mentionMatch === null) return []
    return buddyList.filter((b) => b.name.toLowerCase().includes(mentionMatch))
  }, [buddyList, mentionMatch])

  if (!open) return null

  const shareUrl = `https://myhavenstory.vercel.app/journal/studio?id=${encodeURIComponent(pageId)}&buddy=invite`

  function insertMention(name: string) {
    const nextText = draft.replace(/@([A-Za-z0-9_]*)$/, `@${name} `)
    setDraft(nextText)
    requestAnimationFrame(() => {
      if (inputRef.current) {
        inputRef.current.focus()
        inputRef.current.setSelectionRange(nextText.length, nextText.length)
      }
    })
  }

  function handleReply(authorName: string) {
    setReplyingTo(authorName)
    const prefix = `@${authorName} `
    const nextText = draft.startsWith(prefix) ? draft : `${prefix}${draft}`
    setDraft(nextText)
    requestAnimationFrame(() => {
      if (inputRef.current) {
        inputRef.current.focus()
        inputRef.current.setSelectionRange(nextText.length, nextText.length)
      }
    })
  }

  function handlePostComment(event: FormEvent) {
    event.preventDefault()
    const clean = draft.trim()
    if (!clean) return
    onAddComment({
      id: createCommentId(),
      authorName: activeAuthor.name,
      authorInitials: activeAuthor.initials,
      authorColor: activeAuthor.color,
      text: clean,
      createdAt: new Date().toISOString(),
      replyTo: replyingTo ?? undefined,
      hearts: 0,
      heartedByMe: false,
    })
    setDraft('')
    setReplyingTo(null)
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard?.writeText(shareUrl)
    } catch {
      // ignore
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  function handleInviteBuddy(event: FormEvent) {
    event.preventDefault()
    const clean = buddyName.trim()
    if (!clean) return
    const first = clean.split(/\s+/)[0]
    const initials = clean
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('')
      .slice(0, 2) || 'BD'
    onAddBuddy({
      id: `buddy-${Date.now().toString(36)}`,
      name: first,
      initials,
      color: '#6B5B9A',
      role: 'Journal Buddy',
    })
    setBuddyName('')
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="journal-buddy-modal-title"
      onClick={onClose}
    >
      <div
        className="modal-card !w-[min(100%,520px)] !p-0 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-2 w-full bg-gradient-to-r from-[#E6E0FF] via-[#B8A9E6] to-[#4A3B7A]" />

        <div className="flex items-start justify-between gap-2 border-b border-[#E6E0FF] px-5 py-4">
          <div className="min-w-0">
            <h2 id="journal-buddy-modal-title" className="font-serif-brand truncate text-[20px] font-bold text-[#4A3B7A]">
              {pageTitle}
            </h2>
            <div className="mt-2 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setTab('comments')}
                className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-bold transition ${
                  tab === 'comments'
                    ? 'bg-[#4A3B7A] text-white'
                    : 'bg-[#F3F0FF] text-[#4A3B7A] hover:bg-[#E6E0FF]'
                }`}
              >
                <MessageCircle size={13} />
                Comments ({comments.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('share')}
                className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-bold transition ${
                  tab === 'share'
                    ? 'bg-[#4A3B7A] text-white'
                    : 'bg-[#F3F0FF] text-[#4A3B7A] hover:bg-[#E6E0FF]'
                }`}
              >
                <Users size={13} />
                Share with Buddy
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close buddy panel"
            className="grid h-9 w-9 place-items-center rounded-xl text-[#6B5B9A] hover:bg-[#E6E0FF]"
          >
            <X size={18} />
          </button>
        </div>

        {tab === 'comments' ? (
          <>
            <div className="max-h-[300px] space-y-3 overflow-y-auto px-5 py-4">
              {comments.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#C9BFEF] bg-[#F3F0FF]/70 p-6 text-center">
                  <MessageCircle size={22} className="mx-auto text-[#B8A9E6]" />
                  <p className="mt-2 text-sm font-bold text-[#4A3B7A]">No comments on this spread yet</p>
                  <p className="mt-1 text-xs font-medium text-[#6B5B9A]">
                    Leave a note or type @Sarah to mention a buddy.
                  </p>
                </div>
              ) : (
                comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="rounded-2xl border border-[#E6E0FF] bg-[#F3F0FF]/55 p-3.5"
                  >
                    <div className="flex items-start gap-2.5">
                      <span
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-extrabold text-white"
                        style={{ backgroundColor: comment.authorColor }}
                      >
                        {comment.authorInitials}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-extrabold text-[#4A3B7A]">{comment.authorName}</span>
                          <span className="text-[11px] font-medium text-[#7E6DB0]">
                            {formatRelativeCommentTime(comment.createdAt)}
                          </span>
                        </div>
                        <p className="mt-1 whitespace-pre-wrap text-xs font-medium leading-5 text-[#4A3B7A]">
                          {renderMentionText(comment.text)}
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onToggleHeart(comment.id)}
                            className={`inline-flex h-7 items-center gap-1 rounded-full border px-2.5 text-[11px] font-bold transition ${
                              comment.heartedByMe
                                ? 'border-[#B8A9E6] bg-[#E6E0FF] text-[#4A3B7A]'
                                : 'border-[#DDD5F7] bg-white text-[#6B5B9A] hover:bg-[#E6E0FF]'
                            }`}
                          >
                            <Heart size={12} className={comment.heartedByMe ? 'fill-[#4A3B7A] text-[#4A3B7A]' : ''} />
                            <span>❤️ {comment.hearts}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReply(comment.authorName)}
                            className="inline-flex h-7 items-center gap-1 rounded-full border border-[#DDD5F7] bg-white px-2.5 text-[11px] font-bold text-[#6B5B9A] hover:bg-[#E6E0FF] hover:text-[#4A3B7A]"
                          >
                            <Reply size={12} />
                            Reply
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handlePostComment} className="relative border-t border-[#E6E0FF] bg-white px-5 py-3.5">
              {mentionSuggestions.length > 0 && (
                <div className="mb-2 flex flex-wrap items-center gap-1.5 rounded-xl border border-[#C9BFEF] bg-[#F3F0FF] p-2">
                  <span className="px-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#7E6DB0]">
                    Mention:
                  </span>
                  {mentionSuggestions.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => insertMention(b.name)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-[#4A3B7A] shadow-sm hover:bg-[#E6E0FF]"
                    >
                      <span
                        className="grid h-4 w-4 place-items-center rounded-full text-[9px] font-extrabold text-white"
                        style={{ backgroundColor: b.color }}
                      >
                        {b.initials}
                      </span>
                      @{b.name}
                    </button>
                  ))}
                </div>
              )}

              <div className="mb-2 flex items-center justify-between text-[11px] font-semibold text-[#6B5B9A]">
                <label className="flex items-center gap-1.5">
                  <span>Posting as:</span>
                  <select
                    value={activeAuthor.id}
                    onChange={(e) => setActiveAuthorId(e.target.value)}
                    className="rounded-lg border border-[#C9BFEF] bg-[#F3F0FF] px-2 py-0.5 text-xs font-bold text-[#4A3B7A]"
                  >
                    {buddyList.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </label>
                {replyingTo ? (
                  <button
                    type="button"
                    onClick={() => setReplyingTo(null)}
                    className="rounded-full bg-[#E6E0FF] px-2 py-0.5 text-[11px] font-bold text-[#4A3B7A]"
                  >
                    Replying to @{replyingTo} ×
                  </button>
                ) : (
                  <span>Type @ to mention a buddy</span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Write a comment or type @Sarah..."
                  aria-label="Journal comment input"
                  className="h-10 min-w-0 flex-1 rounded-xl border border-[#C9BFEF] bg-[#F3F0FF]/70 px-3.5 text-xs font-semibold text-[#4A3B7A] outline-none placeholder:text-[#8E80BA] focus:border-[#4A3B7A] focus:bg-white"
                />
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-[#4A3B7A] px-4 text-xs font-bold text-white transition hover:bg-[#3A2D63] disabled:opacity-45"
                >
                  <Send size={14} />
                  Post
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="space-y-4 px-5 py-4">
            <div className="rounded-2xl border border-[#DDD5F7] bg-[#F3F0FF] p-4">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#7E6DB0]">
                Buddy Invite Link
              </p>
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  aria-label="Journal buddy invite link"
                  className="h-10 min-w-0 flex-1 rounded-xl border border-[#C9BFEF] bg-white px-3 font-mono text-xs font-semibold text-[#4A3B7A]"
                />
                <button
                  type="button"
                  onClick={() => void handleCopyLink()}
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-[#4A3B7A] px-4 text-xs font-bold text-white hover:bg-[#3A2D63]"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? 'Copied!' : 'Copy Link'}
                </button>
              </div>
              <p className="mt-2 text-[11px] font-medium text-[#6B5B9A]">
                Share this link so your journal buddy can view this spread, @mention you, and react with ❤️.
              </p>
            </div>

            <form onSubmit={handleInviteBuddy}>
              <label htmlFor="journal-buddy-name" className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#7E6DB0]">
                Add a Buddy for @mentions
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <input
                  id="journal-buddy-name"
                  type="text"
                  value={buddyName}
                  onChange={(e) => setBuddyName(e.target.value)}
                  placeholder="Buddy's name (e.g. Chloe)"
                  className="h-10 min-w-0 flex-1 rounded-xl border border-[#C9BFEF] bg-[#F3F0FF]/60 px-3.5 text-xs font-semibold text-[#4A3B7A] outline-none focus:border-[#4A3B7A] focus:bg-white"
                />
                <button
                  type="submit"
                  disabled={!buddyName.trim()}
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-[#E6E0FF] px-4 text-xs font-bold text-[#4A3B7A] hover:bg-[#B8A9E6] hover:text-white disabled:opacity-45"
                >
                  <UserPlus size={14} />
                  Add Buddy
                </button>
              </div>
            </form>

            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#7E6DB0]">
                Journal Buddies ({buddyList.length})
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {buddyList.map((b) => (
                  <span
                    key={b.id}
                    className="inline-flex items-center gap-2 rounded-full border border-[#DDD5F7] bg-[#F3F0FF] py-1 pl-1.5 pr-3 text-xs font-bold text-[#4A3B7A]"
                  >
                    <span
                      className="grid h-6 w-6 place-items-center rounded-full text-[10px] font-extrabold text-white"
                      style={{ backgroundColor: b.color }}
                    >
                      {b.initials}
                    </span>
                    @{b.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
