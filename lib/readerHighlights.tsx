'use client'

import type { ReactNode } from 'react'

export const HIGHLIGHT_COLORS = {
  lavender: '#DDD6FE',
  blush: '#FBCFE8',
  peach: '#FED7AA',
  butter: '#FEF9C3',
  mint: '#D1FAE5',
  sky: '#E0F2FE',
} as const

export type HighlightColorKey = keyof typeof HIGHLIGHT_COLORS

export const HIGHLIGHT_PALETTE: {
  id: HighlightColorKey
  label: string
  hex: string
  border: string
  tint: string
  text: string
}[] = [
  { id: 'lavender', label: 'Lavender', hex: HIGHLIGHT_COLORS.lavender, border: '#C4B5FD', tint: '#EDE9FE', text: '#4C1D95' },
  { id: 'blush', label: 'Blush', hex: HIGHLIGHT_COLORS.blush, border: '#F9A8D4', tint: '#FCE7F3', text: '#831843' },
  { id: 'peach', label: 'Peach', hex: HIGHLIGHT_COLORS.peach, border: '#FDBA74', tint: '#FFEDD5', text: '#7C2D12' },
  { id: 'butter', label: 'Butter', hex: HIGHLIGHT_COLORS.butter, border: '#FDE68A', tint: '#FEF9C3', text: '#713F12' },
  { id: 'mint', label: 'Mint', hex: HIGHLIGHT_COLORS.mint, border: '#86EFAC', tint: '#DCFCE7', text: '#14532D' },
  { id: 'sky', label: 'Sky', hex: HIGHLIGHT_COLORS.sky, border: '#7DD3FC', tint: '#E0F2FE', text: '#0C4A6E' },
]

export function getHighlightSwatch(color?: string) {
  return (
    HIGHLIGHT_PALETTE.find((item) => item.id === color) ?? HIGHLIGHT_PALETTE[0]
  )
}

export type HighlightMark = {
  id: string
  bookId: string
  chapter: string
  page: number
  text: string
  color: HighlightColorKey
}

export function getHighlightsStorageKey(bookId: string): string {
  return `haven_highlights_${bookId}`
}

export function loadBookHighlights(bookId: string): HighlightMark[] {
  if (typeof window === 'undefined' || !bookId) return []
  try {
    const raw = window.localStorage.getItem(getHighlightsStorageKey(bookId))
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((item): item is Partial<HighlightMark> => Boolean(item && typeof item.text === 'string' && item.text.trim().length > 0))
      .map((item, idx) => {
        const colorKey =
          typeof item.color === 'string' && item.color in HIGHLIGHT_COLORS
            ? (item.color as HighlightColorKey)
            : 'lavender'
        return {
          id: typeof item.id === 'string' && item.id ? item.id : `hl-loaded-${idx}`,
          bookId: typeof item.bookId === 'string' && item.bookId ? item.bookId : bookId,
          chapter: typeof item.chapter === 'string' ? item.chapter : '',
          page: typeof item.page === 'number' && Number.isFinite(item.page) ? item.page : 1,
          text: item.text as string,
          color: colorKey,
        }
      })
  } catch {
    return []
  }
}

export function saveBookHighlights(bookId: string, highlights: HighlightMark[]): void {
  if (typeof window === 'undefined' || !bookId) return
  try {
    window.localStorage.setItem(getHighlightsStorageKey(bookId), JSON.stringify(highlights))
  } catch {
    // ignore storage quota errors
  }
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function coerceSafeString(text: unknown): string {
  if (typeof text === 'string') return text
  if (text && typeof text === 'object') {
    if ('content' in text && typeof (text as { content?: unknown }).content === 'string') {
      return (text as { content: string }).content
    }
    if ('text' in text && typeof (text as { text?: unknown }).text === 'string') {
      return (text as { text: string }).text
    }
    return ''
  }
  if (text === null || text === undefined) return ''
  return String(text)
}

type MatchSpan = {
  start: number
  end: number
  id: string
  color: HighlightColorKey
}

/**
 * Locate highlight inside pageText:
 * 1) Exact match
 * 2) Whitespace-normalized match (handles double spaces or line breaks from selection)
 * 3) Fuzzy match: first 30 chars -> expand to highlight that sentence
 */
function findHighlightSpan(pageText: string, highlight: HighlightMark): MatchSpan | null {
  const needle = highlight.text.trim()
  if (!needle) return null

  // 1. Exact substring match
  const exactIdx = pageText.indexOf(needle)
  if (exactIdx !== -1) {
    return {
      start: exactIdx,
      end: exactIdx + needle.length,
      id: highlight.id,
      color: highlight.color,
    }
  }

  // 2. Whitespace-flexible match (handles collapsed spaces / line breaks)
  const tokens = needle.split(/\s+/).filter(Boolean)
  if (tokens.length > 0) {
    const flexPattern = new RegExp(tokens.map(escapeRegex).join('\\s+'), 'i')
    const flexMatch = flexPattern.exec(pageText)
    if (flexMatch && flexMatch[0].length > 0) {
      return {
        start: flexMatch.index,
        end: flexMatch.index + flexMatch[0].length,
        id: highlight.id,
        color: highlight.color,
      }
    }
  }

  // 3. Multi-line / cross-paragraph fallback: try matching non-empty line chunks
  if (highlight.text.includes('\n')) {
    const chunks = highlight.text
      .split('\n')
      .map((s) => s.trim())
      .filter((s) => s.length >= 10)
    for (const chunk of chunks) {
      const idx = pageText.indexOf(chunk)
      if (idx !== -1) {
        return {
          start: idx,
          end: idx + chunk.length,
          id: highlight.id,
          color: highlight.color,
        }
      }
    }
  }

  // 4. Fuzzy fallback: first 30 chars (or shorter if highlight < 30 chars) -> highlight that sentence
  const prefix = needle.slice(0, Math.min(30, needle.length)).trim()
  if (prefix.length >= 8) {
    const prefixTokens = prefix.split(/\s+/).filter(Boolean)
    const fuzzyPattern = new RegExp(prefixTokens.map(escapeRegex).join('\\s+'), 'i')
    const fuzzyMatch = fuzzyPattern.exec(pageText)
    if (fuzzyMatch) {
      const start = fuzzyMatch.index
      // Expand from match start to end of that sentence (.!? or newline or end of block)
      const rest = pageText.slice(start)
      const sentenceEndMatch = /[.!?]["”’']?(?=\s|$)|\n/.exec(rest)
      const end = sentenceEndMatch
        ? start + sentenceEndMatch.index + sentenceEndMatch[0].length
        : Math.min(pageText.length, start + Math.max(needle.length, fuzzyMatch[0].length))
      return {
        start,
        end,
        id: highlight.id,
        color: highlight.color,
      }
    }
  }

  return null
}

/**
 * Physically paints matching highlights onto any Novel or Poetry text node
 * using inline pastel <mark> styling.
 */
export function renderWithHighlights(
  pageText: unknown,
  highlightsForThisPage: HighlightMark[]
): ReactNode {
  const safeText = coerceSafeString(pageText)
  if (!safeText) return ''

  const validHighlights = Array.isArray(highlightsForThisPage)
    ? highlightsForThisPage.filter(
        (item): item is HighlightMark =>
          Boolean(item && typeof item.text === 'string' && item.text.trim().length > 0)
      )
    : []

  if (validHighlights.length === 0) return safeText

  // Find spans (prefer longer / newer highlights first if overlapping)
  const rawSpans: MatchSpan[] = []
  for (const hl of validHighlights) {
    const span = findHighlightSpan(safeText, hl)
    if (span && span.end > span.start) {
      rawSpans.push(span)
    }
  }

  if (rawSpans.length === 0) return safeText

  // Sort by start ascending, then longer span first, and drop overlapping ranges
  rawSpans.sort((a, b) => (a.start !== b.start ? a.start - b.start : b.end - a.end))
  const nonOverlapping: MatchSpan[] = []
  let cursor = 0
  for (const span of rawSpans) {
    if (span.start >= cursor) {
      nonOverlapping.push(span)
      cursor = span.end
    }
  }

  if (nonOverlapping.length === 0) return safeText

  const nodes: ReactNode[] = []
  let pos = 0

  nonOverlapping.forEach((span, idx) => {
    if (span.start > pos) {
      nodes.push(
        <span key={`txt-${pos}-${idx}`}>{safeText.slice(pos, span.start)}</span>
      )
    }
    const matched = safeText.slice(span.start, span.end)
    const bgHex = HIGHLIGHT_COLORS[span.color] ?? HIGHLIGHT_COLORS.lavender
    nodes.push(
      <mark
        key={`${span.id}-${idx}`}
        data-highlight-id={span.id}
        className="reader-highlight"
        style={{
          backgroundColor: bgHex,
          padding: '2px 4px',
          borderRadius: '6px',
          color: 'inherit',
        }}
      >
        {matched}
      </mark>
    )
    pos = span.end
  })

  if (pos < safeText.length) {
    nodes.push(<span key={`txt-tail-${pos}`}>{safeText.slice(pos)}</span>)
  }

  return nodes
}
