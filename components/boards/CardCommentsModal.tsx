'use client'

import { FormEvent, useMemo, useRef, useState } from 'react'
import { Check, Copy, Heart, Link2, MessageCircle, Reply, Send, UserPlus, Users, X } from 'lucide-react'
import {
  createCommentId,
  DEFAULT_BOARD_BUDDIES,
  formatRelativeCommentTime,
  getCardColorConfig,
  type BoardBuddy,
  type BoardCard,
  type BoardCardComment,
} from '@/lib/boards'

function renderCommentWithMentions(text: string) {
  const parts = text.split(/(@[A-Za-z0-9_]+)/g)
  return parts.map((part, idx) => {
    if (part.startsWith('@') && part.length > 1) {
      return (
        <span
          key={`${part}-${idx}`}
          className="inline-block rounded-md bg-[#E6E0FF] px-1.5 py-0.5 font-extrabold text-[#4A3B7A]"
        >
          {part}
        </span>
      )
    }
    return <span key={idx}>{part}</span>
  })
}

type CardCommentsModalProps = {
  card: BoardCard | null
  buddies: BoardBuddy[]
  onClose: () => void
  onAddComment: (cardId: string, comment: BoardCardComment) => void
  onToggleHeart: (cardId: string, commentId: string) => void
}

export function CardCommentsModal({
  card,
  buddies,
  onClose,
  onAddComment,
  onToggleHeart,
}: CardCommentsModalProps) {
  const [draft, setDraft] = useState('')
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [activeAuthorId, setActiveAuthorId] = useState<string>(buddies[0]?.id ?? DEFAULT_BOARD_BUDDIES[0].id)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const buddyList = buddies.length > 0 ? buddies : DEFAULT_BOARD_BUDDIES
  const activeAuthor = buddyList.find((b) => b.id === activeAuthorId) ?? buddyList[0]

  const mentionMatch = useMemo(() => {
    const match = draft.match(/(?:^|\s)@([A-Za-z0-9_]*)$/)
    if (!match) return null
    return match[1].toLowerCase()
  }, [draft])

  const mentionSuggestions = useMemo(() => {
    if (mentionMatch === null) return []
    return buddyList.filter((b) => b.name.toLowerCase().includes(mentionMatch))
  }, [buddyList, mentionMatch])

  if (!card) return null

  const colorCfg = getCardColorConfig(card.color)
  const comments = card.comments ?? []

  function insertMention(buddyName: string) {
    const nextText = draft.replace(/@([A-Za-z0-9_]*)$/, `@${buddyName} `)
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

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const clean = draft.trim()
    if (!clean || !card) return

    const created: BoardCardComment = {
      id: createCommentId(),
      authorName: activeAuthor.name,
      authorInitials: activeAuthor.initials,
      authorColor: activeAuthor.color,
      text: clean,
      createdAt: new Date().toISOString(),
      replyTo: replyingTo ?? undefined,
      hearts: 0,
      heartedByMe: false,
    }
    onAddComment(card.id, created)
    setDraft('')
    setReplyingTo(null)
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="card-comments-title"
      onClick={onClose}
    >
      <div
        className="modal-card !w-[min(100%,520px)] !p-0 overflow-hidden"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Top bar colored to the card's own tag */}
        <div className="h-2 w-full" style={{ backgroundColor: colorCfg.topBar }} />

        <div className="flex items-start justify-between gap-3 border-b border-[#E6E0FF] px-5 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                style={{ backgroundColor: colorCfg.pillBg, color: colorCfg.text }}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
              >
                <MessageCircle size={12} />
                {comments.length} {comments.length === 1 ? 'Comment' : 'Comments'}
              </span>
              <span className="text-[11px] font-semibold text-[#7E6DB0]">{card.type}</span>
            </div>
            <h2
              id="card-comments-title"
              className="font-serif-brand mt-1 truncate text-[20px] font-bold text-[#4A3B7A]"
            >
              {card.title || 'Card Comments'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close comments"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-[#6B5B9A] transition hover:bg-[#E6E0FF] hover:text-[#4A3B7A]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Comments list */}
        <div className="max-h-[340px] space-y-3 overflow-y-auto bg-[#F3F0FF]/50 px-5 py-4">
          {comments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#B8A9E6] bg-white p-6 text-center">
              <MessageCircle className="mx-auto text-[#B8A9E6]" size={26} />
              <p className="mt-2 text-sm font-bold text-[#4A3B7A]">No comments yet</p>
              <p className="mt-1 text-xs font-medium text-[#6B5B9A]">
                Start a thread below or type <strong className="text-[#4A3B7A]">@Sarah</strong> to
                mention a writing buddy.
              </p>
            </div>
          ) : (
            comments.map((comment) => (
              <div
                key={comment.id}
                className="rounded-2xl border border-[#DDD5F7] bg-white p-4 shadow-[0_3px_12px_rgba(74,59,122,0.04)]"
              >
                <div className="flex items-start gap-3">
                  <span
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-extrabold text-white"
                    style={{ backgroundColor: comment.authorColor || '#4A3B7A' }}
                  >
                    {comment.authorInitials}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-[#4A3B7A]">
                          {comment.authorName}
                        </span>
                        {comment.replyTo && (
                          <span className="rounded-full bg-[#F3F0FF] px-2 py-0.5 text-[10px] font-bold text-[#6B5B9A]">
                            replied to @{comment.replyTo}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-semibold text-[#7E6DB0]">
                        {formatRelativeCommentTime(comment.createdAt)}
                      </span>
                    </div>

                    <p className="mt-1.5 whitespace-pre-wrap text-xs font-medium leading-5 text-[#4A3B7A] sm:text-sm">
                      {renderCommentWithMentions(comment.text)}
                    </p>

                    <div className="mt-2.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleHeart(card.id, comment.id)}
                        className={`inline-flex h-8 items-center gap-1 rounded-full border px-2.5 text-xs font-bold transition ${
                          comment.heartedByMe
                            ? 'border-[#B8A9E6] bg-[#E6E0FF] text-[#4A3B7A]'
                            : 'border-[#E6E0FF] bg-[#F3F0FF]/60 text-[#6B5B9A] hover:bg-[#E6E0FF]'
                        }`}
                        aria-label="React with heart"
                      >
                        <span aria-hidden="true">❤️</span>
                        <span>{comment.hearts}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleReply(comment.authorName)}
                        className="inline-flex h-8 items-center gap-1 rounded-full border border-[#E6E0FF] bg-white px-2.5 text-xs font-bold text-[#6B5B9A] transition hover:bg-[#E6E0FF] hover:text-[#4A3B7A]"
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

        {/* Composer with @mention autocomplete */}
        <form onSubmit={handleSubmit} className="relative border-t border-[#E6E0FF] bg-white p-4">
          {mentionSuggestions.length > 0 && (
            <div
              role="listbox"
              aria-label="Mention a buddy"
              className="mb-2.5 flex flex-wrap items-center gap-1.5 rounded-xl border border-[#DDD5F7] bg-[#F3F0FF] p-2"
            >
              <span className="px-1 text-[10px] font-extrabold uppercase tracking-[0.1em] text-[#7E6DB0]">
                Mention buddy:
              </span>
              {mentionSuggestions.map((buddy) => (
                <button
                  key={buddy.id}
                  type="button"
                  onClick={() => insertMention(buddy.name)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#C9BFEF] bg-white px-2.5 py-1 text-xs font-bold text-[#4A3B7A] transition hover:bg-[#E6E0FF]"
                >
                  <span
                    className="grid h-5 w-5 place-items-center rounded-full text-[9px] font-extrabold text-white"
                    style={{ backgroundColor: buddy.color }}
                  >
                    {buddy.initials}
                  </span>
                  @{buddy.name}
                </button>
              ))}
            </div>
          )}

          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[#6B5B9A]">
            <label className="flex items-center gap-1.5">
              <span>Posting as:</span>
              <select
                value={activeAuthor.id}
                onChange={(event) => setActiveAuthorId(event.target.value)}
                aria-label="Comment author"
                className="rounded-lg border border-[#C9BFEF] bg-[#F3F0FF] px-2 py-0.5 text-xs font-bold text-[#4A3B7A] outline-none"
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
              <span>Tip: type @ to mention a buddy</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Write a comment or type @Sarah..."
              aria-label="Write a comment"
              className="h-10 min-w-0 flex-1 rounded-xl border border-[#C9BFEF] bg-[#F3F0FF]/70 px-3.5 text-xs font-semibold text-[#4A3B7A] outline-none placeholder:text-[#8E80BA] focus:border-[#4A3B7A] focus:bg-white sm:text-sm"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#4A3B7A] px-4 text-xs font-bold text-white transition hover:bg-[#3A2D63] disabled:opacity-45"
            >
              <Send size={14} />
              Post
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

type ShareBuddyModalProps = {
  open: boolean
  boardId: string
  boardTitle: string
  buddies: BoardBuddy[]
  onClose: () => void
  onAddBuddy: (buddy: BoardBuddy) => void
}

const BUDDY_AVATAR_PALETTE = ['#4A3B7A', '#6B5B9A', '#7A68B8', '#5A4A8C', '#8A79C7']

export function ShareBuddyModal({
  open,
  boardId,
  boardTitle,
  buddies,
  onClose,
  onAddBuddy,
}: ShareBuddyModalProps) {
  const [buddyName, setBuddyName] = useState('')
  const [copied, setCopied] = useState(false)

  if (!open) return null

  const buddyList = buddies.length > 0 ? buddies : DEFAULT_BOARD_BUDDIES
  const shareUrl = `https://myhavenstory.vercel.app/boards/${encodeURIComponent(boardId)}?buddy=invite`

  async function handleCopy() {
    try {
      await navigator.clipboard?.writeText(shareUrl)
    } catch {
      // ignore clipboard errors
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  function handleAddBuddy(event: FormEvent) {
    event.preventDefault()
    const clean = buddyName.trim()
    if (!clean) return
    const firstWord = clean.split(/\s+/)[0]
    const initials = clean
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('')
      .slice(0, 2) || 'BD'

    const created: BoardBuddy = {
      id: `buddy-${Date.now().toString(36)}`,
      name: firstWord,
      initials,
      color: BUDDY_AVATAR_PALETTE[buddyList.length % BUDDY_AVATAR_PALETTE.length],
      role: 'Invited Buddy',
    }
    onAddBuddy(created)
    setBuddyName('')
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-buddy-title"
      onClick={onClose}
    >
      <div
        className="modal-card !w-[min(100%,480px)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#E6E0FF] text-[#4A3B7A]">
              <Users size={18} />
            </span>
            <div>
              <h2 id="share-buddy-title" className="font-serif-brand text-[20px] font-bold text-[#4A3B7A]">
                Share with Buddy
              </h2>
              <p className="text-xs font-medium text-[#6B5B9A]">{boardTitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share modal"
            className="grid h-9 w-9 place-items-center rounded-xl text-[#6B5B9A] hover:bg-[#E6E0FF] hover:text-[#4A3B7A]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Invite Link */}
        <div className="mt-5 rounded-2xl border border-[#DDD5F7] bg-[#F3F0FF] p-4">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#7E6DB0]">
            Buddy Invite Link
          </p>
          <div className="mt-2 flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              aria-label="Buddy invite link"
              className="h-10 min-w-0 flex-1 rounded-xl border border-[#C9BFEF] bg-white px-3 font-mono text-xs font-semibold text-[#4A3B7A] outline-none"
            />
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-[#4A3B7A] px-4 text-xs font-bold text-white transition hover:bg-[#3A2D63]"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied!' : 'Copy Link'}
            </button>
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-[#6B5B9A]">
            <Link2 size={12} />
            Send this link to your writing buddy so they can view, comment, and @mention on cards.
          </p>
        </div>

        {/* Add Buddy to @mentions */}
        <form onSubmit={handleAddBuddy} className="mt-4">
          <label
            htmlFor="add-buddy-input"
            className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#7E6DB0]"
          >
            Add a Buddy for @mentions
          </label>
          <div className="mt-2 flex items-center gap-2">
            <input
              id="add-buddy-input"
              type="text"
              value={buddyName}
              onChange={(event) => setBuddyName(event.target.value)}
              placeholder="Buddy's name (e.g. Alex)"
              className="h-10 min-w-0 flex-1 rounded-xl border border-[#C9BFEF] bg-[#F3F0FF]/60 px-3.5 text-xs font-semibold text-[#4A3B7A] outline-none placeholder:text-[#8E80BA] focus:border-[#4A3B7A] focus:bg-white"
            />
            <button
              type="submit"
              disabled={!buddyName.trim()}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-[#E6E0FF] px-4 text-xs font-bold text-[#4A3B7A] transition hover:bg-[#B8A9E6] hover:text-white disabled:opacity-45"
            >
              <UserPlus size={14} />
              Add Buddy
            </button>
          </div>
        </form>

        {/* Current Buddies */}
        <div className="mt-4">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#7E6DB0]">
            Board Buddies ({buddyList.length})
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {buddyList.map((buddy) => (
              <span
                key={buddy.id}
                className="inline-flex items-center gap-2 rounded-full border border-[#DDD5F7] bg-[#F3F0FF] py-1 pl-1.5 pr-3 text-xs font-bold text-[#4A3B7A]"
              >
                <span
                  className="grid h-6 w-6 place-items-center rounded-full text-[10px] font-extrabold text-white"
                  style={{ backgroundColor: buddy.color }}
                >
                  {buddy.initials}
                </span>
                <span>@{buddy.name}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
