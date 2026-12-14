'use client'

import { PointerEvent, useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  Check,
  Eraser,
  Highlighter,
  Maximize2,
  PenTool,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Undo2,
} from 'lucide-react'
import {
  countWords,
  STYLUS_COLORS,
  type StylusColor,
  type StylusNoteItem,
  type StylusThickness,
  type StylusTool,
} from '@/lib/writeData'

type StylusNotesWorkspaceProps = {
  notes: StylusNoteItem[]
  selectedNoteId: string | null
  onSelectNote: (id: string) => void
  onCreateNote: () => void
  onUpdateNote: (id: string, patch: Partial<StylusNoteItem>) => void
  onDeleteNote: (id: string) => void
  penColor: StylusColor
  onPenColorChange: (color: StylusColor) => void
  highlighterColor: StylusColor
  onHighlighterColorChange: (color: StylusColor) => void
  tool: StylusTool
  onToolChange: (tool: StylusTool) => void
  thickness: StylusThickness
  onThicknessChange: (thickness: StylusThickness) => void
  palmRejection: boolean
  isFocusMode: boolean
  onFocusModeChange: (enabled: boolean) => void
  onSaveClick?: () => void
}

const THICKNESS_ORDER: StylusThickness[] = ['thin', 'medium', 'thick']

function getThicknessIndex(t: StylusThickness): number {
  const idx = THICKNESS_ORDER.indexOf(t)
  return idx >= 0 ? idx : 1
}

function getStrokeWidth(tool: StylusTool, thickness: StylusThickness): number {
  if (tool === 'eraser') {
    return thickness === 'thin' ? 12 : thickness === 'thick' ? 28 : 18
  }
  if (tool === 'highlighter') {
    return thickness === 'thin' ? 10 : thickness === 'thick' ? 24 : 16
  }
  return thickness === 'thin' ? 1.8 : thickness === 'thick' ? 5.5 : 3.2
}

export function StylusNotesWorkspace({
  notes,
  selectedNoteId,
  onSelectNote,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
  penColor,
  onPenColorChange,
  highlighterColor,
  onHighlighterColorChange,
  tool,
  onToolChange,
  thickness,
  onThicknessChange,
  palmRejection,
  isFocusMode,
  onFocusModeChange,
  onSaveClick,
}: StylusNotesWorkspaceProps) {
  const activeNote =
    notes.find((n) => n.id === selectedNoteId) ?? notes[0] ?? null

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const drawingRef = useRef(false)
  const lastPointRef = useRef<{ x: number; y: number } | null>(null)
  const [undoStack, setUndoStack] = useState<string[]>([])
  const [savedPulse, setSavedPulse] = useState(false)

  // Reset undo history when switching notes
  useEffect(() => {
    setUndoStack([])
  }, [activeNote?.id])

  // Hydrate canvas from active note drawingDataUrl (in both Normal and Focus Mode)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    const src = activeNote?.drawingDataUrl
    if (!src) return
    const img = new window.Image()
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    }
    img.src = src
  }, [activeNote?.id, activeNote?.drawingDataUrl, isFocusMode])

  // ESC key exits Focus Mode and auto-saves
  useEffect(() => {
    if (!isFocusMode) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onFocusModeChange(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isFocusMode, onFocusModeChange])

  const activeColor = tool === 'highlighter' ? highlighterColor : penColor

  const handleSelectColor = (swatchHex: StylusColor) => {
    if (tool === 'highlighter') {
      onHighlighterColorChange(swatchHex)
    } else {
      onPenColorChange(swatchHex)
      if (tool === 'eraser') onToolChange('pen')
    }
  }

  const getPoint = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    }
  }

  const handlePointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!activeNote) return
    if (palmRejection && event.pointerType === 'touch' && (event.width > 32 || event.height > 32)) {
      return
    }
    const canvas = canvasRef.current
    if (canvas) {
      const snapshot = canvas.toDataURL('image/png')
      setUndoStack((prev) => [...prev.slice(-19), snapshot])
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    drawingRef.current = true
    lastPointRef.current = getPoint(event)
  }

  const handlePointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastPointRef.current) return
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const next = getPoint(event)
    ctx.save()
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = getStrokeWidth(tool, thickness)

    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out'
      ctx.globalAlpha = 1
    } else if (tool === 'highlighter') {
      ctx.globalCompositeOperation = 'source-over'
      ctx.strokeStyle = highlighterColor
      ctx.globalAlpha = 0.45
    } else {
      ctx.globalCompositeOperation = 'source-over'
      ctx.strokeStyle = penColor
      ctx.globalAlpha = 1
    }

    ctx.beginPath()
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y)
    ctx.lineTo(next.x, next.y)
    ctx.stroke()
    ctx.restore()
    lastPointRef.current = next
  }

  const finishStroke = () => {
    if (!drawingRef.current || !activeNote) return
    drawingRef.current = false
    lastPointRef.current = null
    const canvas = canvasRef.current
    if (canvas) {
      onUpdateNote(activeNote.id, { drawingDataUrl: canvas.toDataURL('image/png') })
    }
  }

  const handleUndo = () => {
    if (!activeNote || undoStack.length === 0) return
    const previous = undoStack[undoStack.length - 1]
    setUndoStack((prev) => prev.slice(0, -1))
    onUpdateNote(activeNote.id, { drawingDataUrl: previous })
  }

  const handleClearInk = () => {
    if (!activeNote) return
    const canvas = canvasRef.current
    if (canvas) {
      setUndoStack((prev) => [...prev.slice(-19), canvas.toDataURL('image/png')])
      const ctx = canvas.getContext('2d')
      ctx?.clearRect(0, 0, canvas.width, canvas.height)
    }
    onUpdateNote(activeNote.id, { drawingDataUrl: '' })
  }

  const handleManualSave = () => {
    if (activeNote) {
      onUpdateNote(activeNote.id, {})
    }
    setSavedPulse(true)
    window.setTimeout(() => setSavedPulse(false), 1400)
    if (!isFocusMode) {
      onSaveClick?.()
    }
  }

  const wordCount = activeNote ? countWords(activeNote.body) : 0

  const renderColorDots = (compact = false) => (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Stylus pen colors">
      {STYLUS_COLORS.map((swatch) => {
        const isActive = activeColor === swatch.value && tool !== 'eraser'
        return (
          <button
            key={swatch.name}
            type="button"
            onClick={() => handleSelectColor(swatch.value)}
            title={swatch.name}
            aria-label={swatch.name}
            className={`grid place-items-center rounded-full border border-black/15 transition ${
              compact ? 'h-6 w-6' : 'h-7 w-7'
            } ${isActive ? 'scale-110 ring-2 ring-[#8B5CF6] ring-offset-1' : 'hover:scale-105'}`}
            style={{ backgroundColor: swatch.value }}
          >
            {isActive && (
              <Check
                size={compact ? 11 : 13}
                style={{ color: swatch.isDark ? '#FFFFFF' : '#1F2937' }}
              />
            )}
          </button>
        )
      })}
    </div>
  )

  // EMPTY STATE (Zero notes — NO fake notes underneath!)
  if (notes.length === 0 || !activeNote) {
    return (
      <div className="mx-auto flex min-h-[540px] w-full max-w-[820px] flex-col items-center justify-center rounded-3xl border border-[#e6dcf2] bg-white px-6 py-16 text-center shadow-[0_8px_28px_rgba(124,92,214,0.07)]">
        <div
          className="grid h-20 w-20 place-items-center rounded-3xl text-5xl"
          style={{ backgroundColor: '#EDE9FE' }}
          aria-hidden="true"
        >
          ✍️
        </div>
        <h2 className="mt-5 text-2xl font-extrabold tracking-[-0.03em] text-[#2a1a4a]">
          No notes yet
        </h2>
        <p className="mt-2 max-w-md text-sm font-semibold text-[#6b5f7e]">
          Tap + New Note to start writing. Your notes are private to you.
        </p>
        <button
          type="button"
          onClick={onCreateNote}
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-[#8B5CF6] px-6 py-3 text-sm font-extrabold text-white shadow-[0_10px_24px_rgba(139,92,246,0.28)] transition hover:-translate-y-0.5 hover:bg-[#7c5cd6]"
        >
          <Plus size={16} />
          + New Note
        </button>
      </div>
    )
  }

  // STYLUS FOCUS MODE — Full-screen, distraction-free, soft lavender #E9E5FF backdrop, #FEFEFE max-w-800px canvas
  if (isFocusMode) {
    return (
      <div
        className="fixed inset-0 z-[100] flex flex-col overflow-y-auto px-3 py-4 sm:px-6 sm:py-6"
        style={{ backgroundColor: '#E9E5FF' }}
      >
        {/* Top Tiny Focus Bar ONLY: [← Exit Focus] [Pen colours] [Undo] [Save] + Page title + Word count */}
        <div className="mx-auto mb-4 flex w-full max-w-[800px] flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#C4B5FD] bg-[#FEFEFE]/95 px-3.5 py-2 shadow-[0_8px_24px_rgba(76,29,149,0.1)]">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onFocusModeChange(false)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#C4B5FD] bg-[#EDE9FE] px-3 py-1.5 text-xs font-extrabold text-[#4C1D95] transition hover:bg-[#DDD6FE]"
            >
              <ArrowLeft size={13} />
              Exit Focus
            </button>

            <input
              type="text"
              value={activeNote.title}
              onChange={(event) => onUpdateNote(activeNote.id, { title: event.target.value })}
              aria-label="Note title"
              placeholder="Untitled Note"
              className="w-36 rounded-lg border border-transparent bg-transparent px-2 py-1 text-xs font-extrabold text-[#2a1a4a] outline-none focus:border-[#C4B5FD] focus:bg-white sm:w-48"
            />
            <span className="rounded-full bg-[#EDE9FE] px-2.5 py-0.5 text-[11px] font-bold text-[#4C1D95]">
              {wordCount} {wordCount === 1 ? 'word' : 'words'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {renderColorDots(true)}

            <div className="flex items-center gap-1 border-l border-[#e6dcf2] pl-2">
              <button
                type="button"
                onClick={() => onToolChange('pen')}
                title="Pen"
                aria-label="Pen tool"
                className={`rounded-lg p-1.5 transition ${
                  tool === 'pen' ? 'bg-[#8B5CF6] text-white' : 'text-[#5b3bb3] hover:bg-[#EDE9FE]'
                }`}
              >
                <PenTool size={13} />
              </button>
              <button
                type="button"
                onClick={() => onToolChange('highlighter')}
                title="Highlighter"
                aria-label="Highlighter tool"
                className={`rounded-lg p-1.5 transition ${
                  tool === 'highlighter' ? 'bg-[#8B5CF6] text-white' : 'text-[#5b3bb3] hover:bg-[#EDE9FE]'
                }`}
              >
                <Highlighter size={13} />
              </button>
              <button
                type="button"
                onClick={() => onToolChange('eraser')}
                title="Eraser"
                aria-label="Eraser tool"
                className={`rounded-lg p-1.5 transition ${
                  tool === 'eraser' ? 'bg-[#8B5CF6] text-white' : 'text-[#5b3bb3] hover:bg-[#EDE9FE]'
                }`}
              >
                <Eraser size={13} />
              </button>
            </div>

            <div className="flex items-center gap-1 border-l border-[#e6dcf2] pl-2">
              <button
                type="button"
                onClick={handleUndo}
                disabled={undoStack.length === 0}
                className="inline-flex items-center gap-1 rounded-lg border border-[#e4dced] bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#4C1D95] transition hover:bg-[#EDE9FE] disabled:opacity-40"
              >
                <Undo2 size={12} />
                Undo
              </button>
              <button
                type="button"
                onClick={handleManualSave}
                className="inline-flex items-center gap-1 rounded-lg bg-[#8B5CF6] px-3 py-1 text-[11px] font-extrabold text-white transition hover:bg-[#7c5cd6]"
              >
                {savedPulse ? <Check size={12} /> : <Save size={12} />}
                {savedPulse ? 'Saved' : 'Save'}
              </button>
            </div>
          </div>
        </div>

        {/* Centered White #FEFEFE Distraction-Free Paper + Pen Canvas (max-width 800px) */}
        <div
          className="mx-auto flex w-full max-w-[800px] flex-1 flex-col overflow-hidden rounded-3xl border border-[#d8cef5] p-6 shadow-[0_20px_54px_rgba(76,29,149,0.12)] sm:p-10"
          style={{ backgroundColor: '#FEFEFE' }}
        >
          <textarea
            value={activeNote.body}
            onChange={(event) => onUpdateNote(activeNote.id, { body: event.target.value })}
            placeholder="Write freely here..."
            rows={8}
            className="w-full resize-none bg-transparent text-base font-medium leading-8 text-[#1F2937] outline-none placeholder:text-[#9CA3AF]"
          />

          <div className="mt-4 flex-1 overflow-hidden rounded-2xl border border-[#ece6fb] bg-[#FEFEFE]">
            <canvas
              ref={canvasRef}
              width={740}
              height={420}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishStroke}
              onPointerCancel={finishStroke}
              className="h-full min-h-[340px] w-full cursor-crosshair touch-none"
            />
          </div>
        </div>
      </div>
    )
  }

  // NORMAL STYLUS NOTES WORKSPACE (Left notes list + Right full stylus paper & toolbar)
  return (
    <div className="grid gap-5 lg:grid-cols-[250px_minmax(0,1fr)]">
      {/* Left Sidebar: User's Real Notes List */}
      <aside className="flex flex-col rounded-2xl border border-[#e6dcf2] bg-white p-4 shadow-[0_6px_22px_rgba(124,92,214,0.06)]">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-extrabold text-[#2a1a4a]">Stylus Notes</h2>
          <span className="rounded-full bg-[#EDE9FE] px-2 py-0.5 text-[11px] font-extrabold text-[#4C1D95]">
            {notes.length}
          </span>
        </div>

        <button
          type="button"
          onClick={onCreateNote}
          className="mb-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#8B5CF6] px-3 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#7c5cd6]"
        >
          <Plus size={14} />
          + New Note
        </button>

        <div className="space-y-1.5">
          {notes.map((note) => {
            const active = note.id === activeNote.id
            const words = countWords(note.body)
            return (
              <div
                key={note.id}
                className={`group flex items-center gap-1 rounded-xl border p-2.5 transition ${
                  active
                    ? 'border-[#C4B5FD] bg-[#EDE9FE] text-[#4C1D95]'
                    : 'border-transparent bg-[#faf8ff] text-[#2a1a4a] hover:border-[#e6dcf2]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectNote(note.id)}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="truncate text-xs font-extrabold">
                    {note.title.trim() || 'Untitled Note'}
                  </p>
                  <p className="mt-0.5 text-[10px] font-bold opacity-75">
                    {words} {words === 1 ? 'word' : 'words'} · {note.updatedAt}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteNote(note.id)}
                  title="Delete note"
                  aria-label="Delete note"
                  className="rounded-lg p-1 text-[#7b6e91] opacity-60 transition hover:bg-white hover:text-[#831843] hover:opacity-100"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            )
          })}
        </div>
      </aside>

      {/* Main Stylus Notes Paper + Toolbar */}
      <section className="flex flex-col rounded-2xl border border-[#e6dcf2] bg-white p-5 shadow-[0_6px_22px_rgba(124,92,214,0.06)]">
        {/* Title Row + Focus Mode Button */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0e9f8] pb-3.5">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <input
              type="text"
              value={activeNote.title}
              onChange={(event) => onUpdateNote(activeNote.id, { title: event.target.value })}
              placeholder="Note title..."
              className="min-w-0 flex-1 bg-transparent text-xl font-extrabold text-[#2a1a4a] outline-none placeholder:text-[#9CA3AF]"
            />
            <span className="shrink-0 rounded-full bg-[#EDE9FE] px-2.5 py-1 text-[11px] font-extrabold text-[#4C1D95]">
              {wordCount} {wordCount === 1 ? 'word' : 'words'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onFocusModeChange(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#8B5CF6] px-3.5 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#7c5cd6]"
          >
            <Maximize2 size={13} />
            ⛶ Focus Mode
          </button>
        </div>

        {/* Pen Colour Palette (8 dots: 6 pastels + Black + Grey) + Tools + Thickness Slider */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e8dff4] bg-[#faf8ff] px-3.5 py-2.5">
          <div className="flex flex-wrap items-center gap-3">
            {renderColorDots(false)}

            <div className="flex items-center gap-1.5 border-l border-[#dfd2ef] pl-3">
              <button
                type="button"
                onClick={() => onToolChange('pen')}
                className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-extrabold transition ${
                  tool === 'pen'
                    ? 'bg-[#8B5CF6] text-white shadow-sm'
                    : 'border border-[#e4dced] bg-white text-[#4C1D95] hover:bg-[#EDE9FE]'
                }`}
              >
                <PenTool size={13} />
                Pen
              </button>
              <button
                type="button"
                onClick={() => onToolChange('highlighter')}
                className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-extrabold transition ${
                  tool === 'highlighter'
                    ? 'bg-[#8B5CF6] text-white shadow-sm'
                    : 'border border-[#e4dced] bg-white text-[#4C1D95] hover:bg-[#EDE9FE]'
                }`}
              >
                <Highlighter size={13} />
                Highlighter
              </button>
              <button
                type="button"
                onClick={() => onToolChange('eraser')}
                className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-extrabold transition ${
                  tool === 'eraser'
                    ? 'bg-[#8B5CF6] text-white shadow-sm'
                    : 'border border-[#e4dced] bg-white text-[#4C1D95] hover:bg-[#EDE9FE]'
                }`}
              >
                <Eraser size={13} />
                Eraser
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Thickness Slider: Thin / Medium / Thick */}
            <label className="flex items-center gap-2 text-xs font-extrabold text-[#4C1D95]">
              <span>Size:</span>
              <input
                type="range"
                min={0}
                max={2}
                step={1}
                value={getThicknessIndex(thickness)}
                onChange={(event) =>
                  onThicknessChange(THICKNESS_ORDER[Number(event.target.value)] ?? 'medium')
                }
                aria-label="Stroke thickness"
                className="w-20 accent-[#8B5CF6]"
              />
              <span className="w-12 capitalize text-[#6b5f7e]">{thickness}</span>
            </label>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleUndo}
                disabled={undoStack.length === 0}
                className="inline-flex items-center gap-1 rounded-xl border border-[#e4dced] bg-white px-2.5 py-1.5 text-xs font-extrabold text-[#4C1D95] transition hover:bg-[#EDE9FE] disabled:opacity-40"
              >
                <Undo2 size={13} />
                Undo
              </button>
              <button
                type="button"
                onClick={handleClearInk}
                className="inline-flex items-center gap-1 rounded-xl border border-[#e4dced] bg-white px-2.5 py-1.5 text-xs font-extrabold text-[#6b5f7e] transition hover:bg-[#EDE9FE] hover:text-[#4C1D95]"
              >
                <RotateCcw size={12} />
                Clear ink
              </button>
              <button
                type="button"
                onClick={handleManualSave}
                className="inline-flex items-center gap-1 rounded-xl bg-[#EDE9FE] px-3 py-1.5 text-xs font-extrabold text-[#4C1D95] transition hover:bg-[#DDD6FE]"
              >
                {savedPulse ? <Check size={13} /> : <Save size={13} />}
                {savedPulse ? 'Saved' : 'Save'}
              </button>
            </div>
          </div>
        </div>

        {/* Paper + Stylus Drawing Area */}
        <div
          className="mt-4 flex flex-1 flex-col rounded-2xl border border-[#e6dcf2] p-5"
          style={{ backgroundColor: '#FEFEFE' }}
        >
          <textarea
            value={activeNote.body}
            onChange={(event) => onUpdateNote(activeNote.id, { body: event.target.value })}
            placeholder="Start typing your private note here, or sketch directly on the stylus pad below..."
            rows={5}
            className="w-full resize-none bg-transparent text-sm font-medium leading-7 text-[#1F2937] outline-none placeholder:text-[#9CA3AF]"
          />

          <div className="mt-3 overflow-hidden rounded-2xl border border-[#ede6fb] bg-[#FEFEFE]">
            <canvas
              ref={canvasRef}
              width={740}
              height={320}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishStroke}
              onPointerCancel={finishStroke}
              className="h-[300px] w-full cursor-crosshair touch-none"
            />
          </div>
        </div>
      </section>
    </div>
  )
}
