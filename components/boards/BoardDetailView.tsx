'use client'

import {
  ChangeEvent,
  FormEvent,
  PointerEvent as ReactPointerEvent,
  TouchEvent as ReactTouchEvent,
  WheelEvent as ReactWheelEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import Link from 'next/link'
import {
  BookOpen,
  Calendar,
  ChevronDown,
  Clapperboard,
  Download,
  Eraser,
  Feather,
  Grid3X3,
  GripHorizontal,
  Image as ImageIcon,
  Link2,
  Lock,
  MapPin,
  MessageCircle,
  Minus,
  MousePointer2,
  PenTool,
  Pencil,
  Plus,
  RotateCcw,
  Sparkles,
  StickyNote,
  Trash2,
  Type,
  Unlink,
  User,
  Users,
  X,
} from 'lucide-react'
import {
  BOARD_CARD_COLORS,
  BOARD_CARD_SIZES,
  BOARD_CARD_TYPES,
  BOARD_LINKABLE_BOOKS,
  DEFAULT_BOARD_BUDDIES,
  DRAW_COLORS,
  DRAW_THICKNESSES,
  STICKY_COLORS,
  STORY_TEMPLATES,
  TEXT_BOX_COLORS,
  TEXT_BOX_SIZES,
  type BoardBuddy,
  type BoardCard,
  type BoardCardColor,
  type BoardCardComment,
  type BoardCardSize,
  type BoardCardType,
  type BoardLink,
  type BoardSticky,
  type BoardStroke,
  type BoardTextBox,
  type IdeaBoard,
  type StickyColor,
  type StoryTemplate,
  type StrokeThickness,
  type TextBoxColor,
  type TextBoxSize,
  buildReaderUrl,
  createCardId,
  createLinkId,
  createStickyId,
  createStrokeId,
  createTextId,
  dedupeBoardCards,
  formatBoardDate,
  getBoardCoverGradient,
  getCardColorConfig,
  getCardWidth,
  getLinkedBookOption,
  getStickyColorConfig,
  getStrokeWidth,
  getTextBoxColorConfig,
  getTextBoxSizeConfig,
  loadBoards,
  normalizeCardColor,
  saveBoards,
} from '@/lib/boards'
import { exportBoardAsPdf, exportBoardAsPng } from '@/lib/boardExport'
import { getWriterEntitlement } from '@/lib/pricing'
import { BoardsNav } from '@/components/boards/BoardsNav'
import { CardCommentsModal, ShareBuddyModal } from '@/components/boards/CardCommentsModal'
import { WriterUnlockModal } from '@/components/WriterUnlockModal'

type CardFilter = 'All' | BoardCardType
type CanvasTool = 'select' | 'draw' | 'eraser' | 'sticky' | 'text'

type CardFormState = {
  title: string
  type: BoardCardType
  notes: string
  color: BoardCardColor
  size: BoardCardSize
  linkedBookId: string
  linkedChapter: string
  imageData?: string
}

const DEFAULT_FORM: CardFormState = {
  title: '',
  type: 'Character',
  notes: '',
  color: 'lavender',
  size: 'medium',
  linkedBookId: '',
  linkedChapter: '',
  imageData: undefined,
}

const GRID_STEP = 20
const MIN_ZOOM = 0.25
const MAX_ZOOM = 2.5
const ZOOM_STEP = 0.15
const MAX_IMAGE_BYTES = 5 * 1024 * 1024

function snapValue(val: number, enabled: boolean): number {
  return enabled ? Math.round(val / GRID_STEP) * GRID_STEP : Math.round(val)
}

function getTypeIcon(type: BoardCardType) {
  switch (type) {
    case 'Character':
      return <User size={13} strokeWidth={2.2} />
    case 'Place':
      return <MapPin size={13} strokeWidth={2.2} />
    case 'Plot':
      return <Sparkles size={13} strokeWidth={2.2} />
    case 'Scene':
      return <Clapperboard size={13} strokeWidth={2.2} />
    case 'Poem / Line':
      return <Feather size={13} strokeWidth={2.2} />
    case 'Image / Mood':
      return <ImageIcon size={13} strokeWidth={2.2} />
  }
}

function strokePointsToPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return ''
  if (points.length === 1) {
    const p = points[0]
    return `M ${p.x} ${p.y} L ${p.x + 0.1} ${p.y + 0.1}`
  }
  let d = `M ${points[0].x} ${points[0].y}`
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1]
    const curr = points[i]
    const midX = (prev.x + curr.x) / 2
    const midY = (prev.y + curr.y) / 2
    d += ` Q ${prev.x} ${prev.y}, ${midX} ${midY}`
  }
  const last = points[points.length - 1]
  d += ` L ${last.x} ${last.y}`
  return d
}

function distToSegment(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const dx = bx - ax
  const dy = by - ay
  const lenSq = dx * dx + dy * dy
  if (lenSq === 0) return Math.hypot(px - ax, py - ay)
  let t = ((px - ax) * dx + (py - ay) * dy) / lenSq
  t = Math.max(0, Math.min(1, t))
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
}

function isPointNearStroke(px: number, py: number, stroke: BoardStroke): boolean {
  const threshold = Math.max(14, getStrokeWidth(stroke.thickness) + 8)
  if (stroke.points.length === 0) return false
  if (stroke.points.length === 1) {
    return Math.hypot(px - stroke.points[0].x, py - stroke.points[0].y) <= threshold
  }
  for (let i = 1; i < stroke.points.length; i += 1) {
    const a = stroke.points[i - 1]
    const b = stroke.points[i]
    if (distToSegment(px, py, a.x, a.y, b.x, b.y) <= threshold) {
      return true
    }
  }
  return false
}

function compressImageDataUrl(dataUrl: string, maxDim = 1280, quality = 0.82): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const ratio = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight))
      const w = Math.max(1, Math.round(img.naturalWidth * ratio))
      const h = Math.max(1, Math.round(img.naturalHeight * ratio))
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve(dataUrl)
        return
      }
      ctx.drawImage(img, 0, 0, w, h)
      resolve(canvas.toDataURL('image/jpeg', quality))
    }
    img.onerror = () => resolve(dataUrl)
    img.src = dataUrl
  })
}

type DragTargetKind = 'card' | 'sticky' | 'text'

type DragSession = {
  kind: DragTargetKind
  itemId: string
  startClientX: number
  startClientY: number
  origX: number
  origY: number
  currentX: number
  currentY: number
  moved: boolean
}

export function BoardDetailView({ boardId }: { boardId: string }) {
  const [boards, setBoards] = useState<IdeaBoard[]>([])
  const [ready, setReady] = useState(false)
  const [activeFilter, setActiveFilter] = useState<CardFilter>('All')

  // Toolbar / Canvas Mode
  const [activeTool, setActiveTool] = useState<CanvasTool>('select')
  const [drawColor, setDrawColor] = useState<string>(DRAW_COLORS[1].hex) // Red or Black ready to go
  const [drawThickness, setDrawThickness] = useState<StrokeThickness>('medium')
  const [activeStroke, setActiveStroke] = useState<BoardStroke | null>(null)
  const activeStrokeRef = useRef<BoardStroke | null>(null)
  const isErasingRef = useRef(false)

  // Focus newly added sticky / text box
  const [focusStickyId, setFocusStickyId] = useState<string | null>(null)
  const [focusTextId, setFocusTextId] = useState<string | null>(null)
  const [selectedTextId, setSelectedTextId] = useState<string | null>(null)

  // Export & Add Card dropdowns
  const [exportOpen, setExportOpen] = useState(false)
  const [exporting, setExporting] = useState<'png' | 'pdf' | null>(null)
  const exportMenuRef = useRef<HTMLDivElement | null>(null)
  const [addMenuOpen, setAddMenuOpen] = useState(false)
  const addMenuRef = useRef<HTMLDivElement | null>(null)

  // File input for Image upload
  const imageInputRef = useRef<HTMLInputElement | null>(null)

  // Infinite Canvas Pan & Zoom controls
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 })
  const [isPanning, setIsPanning] = useState(false)
  const panDragRef = useRef<{
    startClientX: number
    startClientY: number
    origPanX: number
    origPanY: number
    moved: boolean
  } | null>(null)
  const pinchRef = useRef<{
    dist: number
    startZoom: number
    startPanX: number
    startPanY: number
    midX: number
    midY: number
  } | null>(null)
  const [viewportSize, setViewportSize] = useState<{ width: number; height: number }>({
    width: 1200,
    height: 700,
  })
  const [mobileDraggedIds, setMobileDraggedIds] = useState<string[]>([])

  const [snapToGrid, setSnapToGrid] = useState(true)
  const [linkMode, setLinkMode] = useState(false)
  const [linkSourceId, setLinkSourceId] = useState<string | null>(null)
  const [linkCursor, setLinkCursor] = useState<{ x: number; y: number } | null>(null)
  const [hoveredLinkId, setHoveredLinkId] = useState<string | null>(null)

  // Card comments & Share with Buddy modals
  const [commentCardId, setCommentCardId] = useState<string | null>(null)
  const [shareBuddyOpen, setShareBuddyOpen] = useState(false)

  // Dragging state (shared for cards, stickies, text boxes)
  const [dragState, setDragState] = useState<DragSession | null>(null)
  const dragRef = useRef<DragSession | null>(null)
  const canvasScrollRef = useRef<HTMLDivElement | null>(null)
  const canvasSurfaceRef = useRef<HTMLDivElement | null>(null)
  const cardNodeMapRef = useRef<Map<string, HTMLElement>>(new Map())
  const [cardHeights, setCardHeights] = useState<Record<string, number>>({})

  // Add/Edit card modal
  const [modalOpen, setModalOpen] = useState(false)
  const [editingCardId, setEditingCardId] = useState<string | null>(null)
  const [form, setForm] = useState<CardFormState>(DEFAULT_FORM)

  // Toast / status hint
  const [notice, setNotice] = useState('')
  const [isWriter, setIsWriter] = useState(false)
  const [unlockFeature, setUnlockFeature] = useState<string | null>(null)
  const [isDesktop, setIsDesktop] = useState(true)

  useEffect(() => {
    setBoards(loadBoards())
    setReady(true)
    const sync = () => setIsWriter(getWriterEntitlement().isWriter)
    sync()

    const mq = window.matchMedia('(min-width: 768px)')
    const syncBp = () => setIsDesktop(mq.matches)
    syncBp()
    mq.addEventListener('change', syncBp)

    window.addEventListener('storage', sync)
    window.addEventListener('haven-entitlement-change', sync)
    return () => {
      mq.removeEventListener('change', syncBp)
      window.removeEventListener('storage', sync)
      window.removeEventListener('haven-entitlement-change', sync)
    }
  }, [])

  function requireWriter(featureName: string): boolean {
    if (isWriter) return true
    setUnlockFeature(featureName)
    return false
  }

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 2800)
    return () => window.clearTimeout(timer)
  }, [notice])

  // Close export & add-card menus when clicking outside
  useEffect(() => {
    if (!exportOpen && !addMenuOpen) return
    function handleOutsideClick(event: MouseEvent) {
      if (exportOpen && exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) {
        setExportOpen(false)
      }
      if (addMenuOpen && addMenuRef.current && !addMenuRef.current.contains(event.target as Node)) {
        setAddMenuOpen(false)
      }
    }
    window.addEventListener('mousedown', handleOutsideClick)
    return () => window.removeEventListener('mousedown', handleOutsideClick)
  }, [exportOpen, addMenuOpen])

  // Escape cancels link selection, closes modals/menus, or returns to Select tool
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        if (addMenuOpen) {
          setAddMenuOpen(false)
        } else if (exportOpen) {
          setExportOpen(false)
        } else if (linkSourceId) {
          setLinkSourceId(null)
          setLinkCursor(null)
        } else if (modalOpen) {
          setModalOpen(false)
        } else if (activeTool !== 'select') {
          setActiveTool('select')
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [linkSourceId, modalOpen, exportOpen, addMenuOpen, activeTool])

  const board = useMemo(() => boards.find((item) => item.id === boardId), [boards, boardId])

  const filteredCards = useMemo(() => {
    if (!board) return []
    const { cards: uniqueCards } = dedupeBoardCards(board.cards)
    if (activeFilter === 'All') return uniqueCards
    return uniqueCards.filter((card) => card.type === activeFilter)
  }, [board, activeFilter])

  const visibleCardIds = useMemo(
    () => new Set(filteredCards.map((card) => card.id)),
    [filteredCards]
  )

  const visibleLinks = useMemo(() => {
    if (!board) return []
    return board.links.filter(
      (link) => visibleCardIds.has(link.fromCardId) && visibleCardIds.has(link.toCardId)
    )
  }, [board, visibleCardIds])

  const selectedBookOption = useMemo(
    () => getLinkedBookOption(form.linkedBookId),
    [form.linkedBookId]
  )

  // Measure card heights dynamically so SVG curves anchor to exact card centers
  const measureCardHeights = useCallback(() => {
    const nextHeights: Record<string, number> = {}
    cardNodeMapRef.current.forEach((node, id) => {
      if (node) {
        nextHeights[id] = node.offsetHeight
      }
    })
    setCardHeights((prev) => {
      const prevKeys = Object.keys(prev)
      const nextKeys = Object.keys(nextHeights)
      if (
        prevKeys.length === nextKeys.length &&
        nextKeys.every((key) => prev[key] === nextHeights[key])
      ) {
        return prev
      }
      return nextHeights
    })
  }, [])

  useEffect(() => {
    if (!ready) return
    measureCardHeights()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => {
      measureCardHeights()
    })
    cardNodeMapRef.current.forEach((node) => {
      if (node) observer.observe(node)
    })
    return () => observer.disconnect()
  }, [ready, filteredCards, measureCardHeights])

  // Track canvas viewport dimensions for mini-map & pan-to-center
  useEffect(() => {
    const el = canvasScrollRef.current
    if (!el) return
    const updateSize = () => {
      setViewportSize({
        width: Math.max(200, el.clientWidth),
        height: Math.max(200, el.clientHeight),
      })
    }
    updateSize()
    if (typeof ResizeObserver === 'undefined') return
    const obs = new ResizeObserver(updateSize)
    obs.observe(el)
    return () => obs.disconnect()
  }, [ready])

  // Infinite canvas empty-space pan lifecycle
  useEffect(() => {
    if (!isPanning) return
    function onMove(event: PointerEvent) {
      const p = panDragRef.current
      if (!p) return
      const dx = event.clientX - p.startClientX
      const dy = event.clientY - p.startClientY
      if (Math.hypot(dx, dy) > 3) p.moved = true
      setPan({ x: p.origPanX + dx, y: p.origPanY + dy })
    }
    function onUp() {
      panDragRef.current = null
      setIsPanning(false)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [isPanning])

  const registerCardNode = useCallback((cardId: string, node: HTMLElement | null) => {
    if (node) {
      cardNodeMapRef.current.set(cardId, node)
    } else {
      cardNodeMapRef.current.delete(cardId)
    }
  }, [])

  const updateCurrentBoard = useCallback(
    (updater: (current: IdeaBoard) => IdeaBoard): boolean => {
      let savedOk = true
      setBoards((prev) => {
        const nextBoards = prev.map((item) => (item.id === boardId ? updater(item) : item))
        savedOk = saveBoards(nextBoards)
        return nextBoards
      })
      return savedOk
    },
    [boardId]
  )

  // Unified pointer drag lifecycle for cards, stickies, and text boxes
  useEffect(() => {
    if (!dragState) return

    function handlePointerMove(event: PointerEvent) {
      const session = dragRef.current
      if (!session) return
      const dx = (event.clientX - session.startClientX) / zoom
      const dy = (event.clientY - session.startClientY) / zoom
      const moved = session.moved || Math.hypot(dx, dy) > 4
      const nextX = snapValue(session.origX + dx, snapToGrid)
      const nextY = snapValue(session.origY + dy, snapToGrid)

      const updated: DragSession = {
        ...session,
        currentX: nextX,
        currentY: nextY,
        moved,
      }
      dragRef.current = updated
      setDragState(updated)
    }

    function handlePointerUp() {
      const session = dragRef.current
      dragRef.current = null
      setDragState(null)

      if (!session) return
      if (session.moved) {
        if (session.kind === 'card') {
          setMobileDraggedIds((prev) =>
            prev.includes(session.itemId) ? prev : [...prev, session.itemId]
          )
          updateCurrentBoard((current) => ({
            ...current,
            cards: current.cards.map((card) =>
              card.id === session.itemId
                ? { ...card, x: session.currentX, y: session.currentY }
                : card
            ),
          }))
        } else if (session.kind === 'sticky') {
          updateCurrentBoard((current) => ({
            ...current,
            stickies: current.stickies.map((sticky) =>
              sticky.id === session.itemId
                ? { ...sticky, x: session.currentX, y: session.currentY }
                : sticky
            ),
          }))
        } else if (session.kind === 'text') {
          updateCurrentBoard((current) => ({
            ...current,
            texts: current.texts.map((tb) =>
              tb.id === session.itemId
                ? { ...tb, x: session.currentX, y: session.currentY }
                : tb
            ),
          }))
        }
      } else if (session.kind === 'card') {
        // Plain click on card when Link Mode is OFF opens Edit modal
        const clickedCard = board?.cards.find((c) => c.id === session.itemId)
        if (clickedCard) {
          openEditModal(clickedCard)
        }
      }
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
    window.addEventListener('pointercancel', handlePointerUp)
    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
      window.removeEventListener('pointercancel', handlePointerUp)
    }
  }, [dragState !== null, zoom, snapToGrid, updateCurrentBoard, board])

  // Compute dynamic canvas bounds so dragged items & drawings never clip
  const canvasDimensions = useMemo(() => {
    let maxRight = 1520
    let maxBottom = 920
    if (board) {
      for (const card of board.cards) {
        const isDragging = dragState?.kind === 'card' && dragState.itemId === card.id
        const cx = isDragging ? dragState.currentX : card.x
        const cy = isDragging ? dragState.currentY : card.y
        const cw = getCardWidth(card.size)
        const ch = cardHeights[card.id] ?? (card.collapsed ? 84 : 220)
        maxRight = Math.max(maxRight, cx + cw + 320)
        maxBottom = Math.max(maxBottom, cy + ch + 300)
      }
      for (const sticky of board.stickies) {
        const isDragging = dragState?.kind === 'sticky' && dragState.itemId === sticky.id
        const sx = isDragging ? dragState.currentX : sticky.x
        const sy = isDragging ? dragState.currentY : sticky.y
        maxRight = Math.max(maxRight, sx + 420)
        maxBottom = Math.max(maxBottom, sy + 420)
      }
      for (const tb of board.texts) {
        const isDragging = dragState?.kind === 'text' && dragState.itemId === tb.id
        const tx = isDragging ? dragState.currentX : tb.x
        const ty = isDragging ? dragState.currentY : tb.y
        maxRight = Math.max(maxRight, tx + 460)
        maxBottom = Math.max(maxBottom, ty + 260)
      }
      for (const stroke of board.drawings) {
        for (const pt of stroke.points) {
          maxRight = Math.max(maxRight, pt.x + 200)
          maxBottom = Math.max(maxBottom, pt.y + 200)
        }
      }
    }
    return { width: maxRight, height: maxBottom }
  }, [board, dragState, cardHeights])

  function getCardDisplayPos(card: BoardCard, index: number): { x: number; y: number } {
    if (dragState && dragState.kind === 'card' && dragState.itemId === card.id) {
      return { x: dragState.currentX, y: dragState.currentY }
    }
    if (!isDesktop && !mobileDraggedIds.includes(card.id)) {
      return { x: 24, y: 24 + index * 340 }
    }
    return { x: card.x, y: card.y }
  }

  function getItemPos(kind: DragTargetKind, id: string, origX: number, origY: number) {
    if (dragState && dragState.kind === kind && dragState.itemId === id) {
      return { x: dragState.currentX, y: dragState.currentY }
    }
    if (kind === 'card' && !isDesktop && !mobileDraggedIds.includes(id)) {
      const idx = filteredCards.findIndex((c) => c.id === id)
      if (idx >= 0) return { x: 24, y: 24 + idx * 340 }
    }
    return { x: origX, y: origY }
  }

  function getCanvasCoords(clientX: number, clientY: number): { x: number; y: number } | null {
    const viewport = canvasScrollRef.current
    if (!viewport) return null
    const rect = viewport.getBoundingClientRect()
    return {
      x: (clientX - rect.left - pan.x) / zoom,
      y: (clientY - rect.top - pan.y) / zoom,
    }
  }

  function handleViewportPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || activeTool !== 'select') return
    const target = event.target as HTMLElement | null
    if (
      target?.closest(
        '.board-card, .board-sticky, .board-textbox, [data-canvas-ui="true"], button, a, input, textarea, select'
      )
    ) {
      return
    }
    panDragRef.current = {
      startClientX: event.clientX,
      startClientY: event.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
      moved: false,
    }
    setIsPanning(true)
  }

  function handleViewportWheel(event: ReactWheelEvent<HTMLDivElement>) {
    if (event.ctrlKey || event.metaKey) {
      event.preventDefault()
      const viewport = canvasScrollRef.current
      if (!viewport) return
      const rect = viewport.getBoundingClientRect()
      const cursorX = event.clientX - rect.left
      const cursorY = event.clientY - rect.top
      const factor = event.deltaY < 0 ? 1.08 : 0.92
      const nextZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(zoom * factor * 100) / 100))
      const worldX = (cursorX - pan.x) / zoom
      const worldY = (cursorY - pan.y) / zoom
      setZoom(nextZoom)
      setPan({
        x: cursorX - worldX * nextZoom,
        y: cursorY - worldY * nextZoom,
      })
    }
  }

  function handleViewportTouchStart(event: ReactTouchEvent<HTMLDivElement>) {
    if (event.touches.length === 2 && canvasScrollRef.current) {
      const [t1, t2] = [event.touches[0], event.touches[1]]
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY)
      const rect = canvasScrollRef.current.getBoundingClientRect()
      pinchRef.current = {
        dist,
        startZoom: zoom,
        startPanX: pan.x,
        startPanY: pan.y,
        midX: (t1.clientX + t2.clientX) / 2 - rect.left,
        midY: (t1.clientY + t2.clientY) / 2 - rect.top,
      }
      panDragRef.current = null
      setIsPanning(false)
    }
  }

  function handleViewportTouchMove(event: ReactTouchEvent<HTMLDivElement>) {
    if (event.touches.length === 2 && pinchRef.current) {
      const [t1, t2] = [event.touches[0], event.touches[1]]
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY)
      if (pinchRef.current.dist <= 0) return
      const ratio = dist / pinchRef.current.dist
      const nextZoom = Math.min(
        MAX_ZOOM,
        Math.max(MIN_ZOOM, Math.round(pinchRef.current.startZoom * ratio * 100) / 100)
      )
      const worldX = (pinchRef.current.midX - pinchRef.current.startPanX) / pinchRef.current.startZoom
      const worldY = (pinchRef.current.midY - pinchRef.current.startPanY) / pinchRef.current.startZoom
      setZoom(nextZoom)
      setPan({
        x: pinchRef.current.midX - worldX * nextZoom,
        y: pinchRef.current.midY - worldY * nextZoom,
      })
    }
  }

  function handleViewportTouchEnd(event: ReactTouchEvent<HTMLDivElement>) {
    if (event.touches.length < 2) {
      pinchRef.current = null
    }
  }

  function handleAddCardComment(cardId: string, comment: BoardCardComment) {
    updateCurrentBoard((current) => ({
      ...current,
      cards: current.cards.map((card) =>
        card.id === cardId
          ? { ...card, comments: [...(card.comments ?? []), comment] }
          : card
      ),
    }))
  }

  function handleToggleCommentHeart(cardId: string, commentId: string) {
    updateCurrentBoard((current) => ({
      ...current,
      cards: current.cards.map((card) => {
        if (card.id !== cardId) return card
        return {
          ...card,
          comments: (card.comments ?? []).map((c) => {
            if (c.id !== commentId) return c
            const nextHearted = !c.heartedByMe
            return {
              ...c,
              heartedByMe: nextHearted,
              hearts: Math.max(0, c.hearts + (nextHearted ? 1 : -1)),
            }
          }),
        }
      }),
    }))
  }

  function handleAddBoardBuddy(buddy: BoardBuddy) {
    updateCurrentBoard((current) => {
      const existing = current.buddies && current.buddies.length > 0 ? current.buddies : DEFAULT_BOARD_BUDDIES
      return {
        ...current,
        buddies: [...existing, buddy],
      }
    })
    setNotice(`Added @${buddy.name} to board buddies`)
  }

  function selectTool(tool: CanvasTool) {
    setActiveTool(tool)
    if (tool !== 'select') {
      setLinkMode(false)
      setLinkSourceId(null)
      setLinkCursor(null)
    }
  }

  // Drawing + Erasing pointer handlers on overlay
  function eraseAtPoint(x: number, y: number) {
    if (!board || board.drawings.length === 0) return
    const toRemove = board.drawings.filter((stroke) => isPointNearStroke(x, y, stroke))
    if (toRemove.length === 0) return
    const removeIds = new Set(toRemove.map((s) => s.id))
    updateCurrentBoard((current) => ({
      ...current,
      drawings: current.drawings.filter((s) => !removeIds.has(s.id)),
    }))
  }

  function handleDrawOverlayPointerDown(event: ReactPointerEvent<HTMLElement>) {
    if (event.button !== 0) return
    const pt = getCanvasCoords(event.clientX, event.clientY)
    if (!pt) return
    event.preventDefault()

    if (activeTool === 'draw') {
      event.currentTarget.setPointerCapture(event.pointerId)
      const stroke: BoardStroke = {
        id: createStrokeId(),
        points: [pt],
        color: drawColor,
        thickness: drawThickness,
      }
      activeStrokeRef.current = stroke
      setActiveStroke(stroke)
    } else if (activeTool === 'eraser') {
      event.currentTarget.setPointerCapture(event.pointerId)
      isErasingRef.current = true
      eraseAtPoint(pt.x, pt.y)
    }
  }

  function handleDrawOverlayPointerMove(event: ReactPointerEvent<HTMLElement>) {
    const pt = getCanvasCoords(event.clientX, event.clientY)
    if (!pt) return

    if (activeTool === 'draw' && activeStrokeRef.current) {
      const current = activeStrokeRef.current
      const last = current.points[current.points.length - 1]
      if (Math.hypot(pt.x - last.x, pt.y - last.y) < 2) return
      const updated: BoardStroke = {
        ...current,
        points: [...current.points, pt],
      }
      activeStrokeRef.current = updated
      setActiveStroke(updated)
    } else if (activeTool === 'eraser' && isErasingRef.current) {
      eraseAtPoint(pt.x, pt.y)
    }
  }

  function handleDrawOverlayPointerUp() {
    if (activeTool === 'draw' && activeStrokeRef.current) {
      const finished = activeStrokeRef.current
      activeStrokeRef.current = null
      setActiveStroke(null)
      if (finished.points.length > 0) {
        updateCurrentBoard((current) => ({
          ...current,
          drawings: [...current.drawings, finished],
        }))
      }
    }
    isErasingRef.current = false
  }

  function handleClearDrawings() {
    if (!board || board.drawings.length === 0) return
    if (!window.confirm('Clear all drawings on this board?')) return
    updateCurrentBoard((current) => ({
      ...current,
      drawings: [],
    }))
    setNotice('Drawings cleared')
  }

  // Place Sticky or Text Box on canvas click
  function handleCanvasClick(event: React.MouseEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement | null
    if (target?.closest('[data-canvas-ui="true"]')) return

    if (activeTool === 'sticky') {
      const pt = getCanvasCoords(event.clientX, event.clientY)
      if (!pt) return
      const newSticky: BoardSticky = {
        id: createStickyId(),
        text: '',
        color: 'yellow',
        x: snapValue(pt.x - 100, snapToGrid),
        y: snapValue(pt.y - 30, snapToGrid),
      }
      updateCurrentBoard((current) => ({
        ...current,
        stickies: [...current.stickies, newSticky],
      }))
      setFocusStickyId(newSticky.id)
      setActiveTool('select')
      setNotice('Sticky note added')
      return
    }

    if (activeTool === 'text') {
      const pt = getCanvasCoords(event.clientX, event.clientY)
      if (!pt) return
      const newText: BoardTextBox = {
        id: createTextId(),
        text: '',
        size: 'medium',
        color: 'black',
        x: snapValue(pt.x - 60, snapToGrid),
        y: snapValue(pt.y - 20, snapToGrid),
      }
      updateCurrentBoard((current) => ({
        ...current,
        texts: [...current.texts, newText],
      }))
      setFocusTextId(newText.id)
      setSelectedTextId(newText.id)
      setActiveTool('select')
      setNotice('Text box added')
      return
    }

    if (!target?.closest('.board-card, .board-sticky, .board-textbox')) {
      setSelectedTextId(null)
      if (linkSourceId) {
        setLinkSourceId(null)
        setLinkCursor(null)
      }
    }
  }

  // Sticky actions
  function handleStickyPointerDown(event: ReactPointerEvent<HTMLElement>, sticky: BoardSticky) {
    if (event.button !== 0 || activeTool !== 'select') return
    const target = event.target as HTMLElement | null
    if (target?.closest('button, textarea, input')) return
    event.preventDefault()
    const session: DragSession = {
      kind: 'sticky',
      itemId: sticky.id,
      startClientX: event.clientX,
      startClientY: event.clientY,
      origX: sticky.x,
      origY: sticky.y,
      currentX: sticky.x,
      currentY: sticky.y,
      moved: false,
    }
    dragRef.current = session
    setDragState(session)
  }

  function handleUpdateSticky(stickyId: string, patch: Partial<BoardSticky>) {
    updateCurrentBoard((current) => ({
      ...current,
      stickies: current.stickies.map((s) => (s.id === stickyId ? { ...s, ...patch } : s)),
    }))
  }

  function handleDeleteSticky(stickyId: string) {
    updateCurrentBoard((current) => ({
      ...current,
      stickies: current.stickies.filter((s) => s.id !== stickyId),
    }))
  }

  // Text box actions
  function handleTextPointerDown(event: ReactPointerEvent<HTMLElement>, tb: BoardTextBox) {
    if (event.button !== 0 || activeTool !== 'select') return
    const target = event.target as HTMLElement | null
    if (target?.closest('button, textarea, input')) return
    event.preventDefault()
    setSelectedTextId(tb.id)
    const session: DragSession = {
      kind: 'text',
      itemId: tb.id,
      startClientX: event.clientX,
      startClientY: event.clientY,
      origX: tb.x,
      origY: tb.y,
      currentX: tb.x,
      currentY: tb.y,
      moved: false,
    }
    dragRef.current = session
    setDragState(session)
  }

  function handleUpdateTextBox(textId: string, patch: Partial<BoardTextBox>) {
    updateCurrentBoard((current) => ({
      ...current,
      texts: current.texts.map((tb) => (tb.id === textId ? { ...tb, ...patch } : tb)),
    }))
  }

  function handleDeleteTextBox(textId: string) {
    updateCurrentBoard((current) => ({
      ...current,
      texts: current.texts.filter((tb) => tb.id !== textId),
    }))
    if (selectedTextId === textId) setSelectedTextId(null)
  }

  // Image Upload -> Creates Image Card
  function handleTriggerImageUpload() {
    if (!requireWriter('Image Cards')) return
    imageInputRef.current?.click()
  }

  function handleImageFileSelected(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !board) return

    const validTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!validTypes.includes(file.type)) {
      setNotice('Please upload a JPG, PNG, or WEBP image.')
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setNotice('Image must be 5MB or smaller.')
      return
    }

    const reader = new FileReader()
    reader.onload = async () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : ''
      if (!rawDataUrl) return

      // Prevent adding duplicate identical image onto the same board
      if (board.cards.some((c) => c.imageData && c.imageData.trim() === rawDataUrl.trim())) {
        setNotice('This image is already on this board.')
        return
      }

      const cleanTitle = file.name.replace(/\.[^/.]+$/, '')
      const pos = computeViewportCenterPosition('medium')
      const defaultBookId =
        boardId === 'beyond-words-board'
          ? 'my-poetry'
          : boardId === 'i-scream-board'
            ? 'i-scream-novel'
            : ''

      const newCard: BoardCard = {
        id: createCardId(),
        type: 'Image / Mood',
        title: cleanTitle,
        notes: '',
        color: 'lavender',
        size: 'medium',
        collapsed: false,
        linkedBookId: defaultBookId,
        linkedChapter: '',
        createdAt: new Date().toISOString(),
        x: pos.x,
        y: pos.y,
        imageData: rawDataUrl,
      }

      // Attempt save with original base64; if browser localStorage quota is tight, gently compress
      const candidateBoards = boards.map((item) =>
        item.id === boardId ? { ...item, cards: [...item.cards, newCard] } : item
      )
      if (saveBoards(candidateBoards)) {
        setBoards(candidateBoards)
        setActiveTool('select')
        setNotice('Image card added')
      } else {
        const compressed = await compressImageDataUrl(rawDataUrl)
        const compressedCard: BoardCard = { ...newCard, imageData: compressed }
        const compressedBoards = boards.map((item) =>
          item.id === boardId ? { ...item, cards: [...item.cards, compressedCard] } : item
        )
        if (saveBoards(compressedBoards)) {
          setBoards(compressedBoards)
          setActiveTool('select')
          setNotice('Image card added (optimized for storage)')
        } else {
          setNotice('Browser storage is full — try a smaller image.')
        }
      }
    }
    reader.readAsDataURL(file)
  }

  // Export PNG / PDF
  async function handleExport(format: 'png' | 'pdf') {
    if (!requireWriter(`Export as ${format.toUpperCase()}`)) {
      setExportOpen(false)
      return
    }
    if (!board || exporting) return
    setExportOpen(false)
    setExporting(format)
    try {
      const filename =
        format === 'png'
          ? await exportBoardAsPng(board, cardHeights)
          : await exportBoardAsPdf(board, cardHeights)
      setNotice(`Downloaded ${filename}`)
    } catch {
      setNotice(`Could not export ${format.toUpperCase()}. Please try again.`)
    } finally {
      setExporting(null)
    }
  }

  // Card Links & Dragging
  function handleConnectAction(cardId: string) {
    if (!board) return
    if (!linkSourceId) {
      setLinkSourceId(cardId)
      return
    }
    if (linkSourceId === cardId) {
      setLinkSourceId(null)
      setLinkCursor(null)
      return
    }

    const alreadyExists = board.links.some(
      (link) =>
        (link.fromCardId === linkSourceId && link.toCardId === cardId) ||
        (link.fromCardId === cardId && link.toCardId === linkSourceId)
    )

    if (alreadyExists) {
      setNotice('These two cards are already linked.')
      setLinkSourceId(null)
      setLinkCursor(null)
      return
    }

    const newLink: BoardLink = {
      id: createLinkId(),
      fromCardId: linkSourceId,
      toCardId: cardId,
    }

    updateCurrentBoard((current) => ({
      ...current,
      links: [...current.links, newLink],
      linksInitialized: true,
    }))
    setLinkSourceId(null)
    setLinkCursor(null)
    setNotice('Link created')
  }

  function handleCardPointerDown(event: ReactPointerEvent<HTMLElement>, card: BoardCard) {
    if (event.button !== 0) return
    if (activeTool !== 'select') return
    const target = event.target as HTMLElement | null
    if (target?.closest('button, a, input, select, textarea, [data-link-handle="true"]')) {
      return
    }

    if (linkMode || linkSourceId) {
      event.preventDefault()
      handleConnectAction(card.id)
      return
    }

    event.preventDefault()
    const startPos = getItemPos('card', card.id, card.x, card.y)
    const session: DragSession = {
      kind: 'card',
      itemId: card.id,
      startClientX: event.clientX,
      startClientY: event.clientY,
      origX: startPos.x,
      origY: startPos.y,
      currentX: startPos.x,
      currentY: startPos.y,
      moved: false,
    }
    dragRef.current = session
    setDragState(session)
  }

  function handleCanvasPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!linkSourceId) return
    const pt = getCanvasCoords(event.clientX, event.clientY)
    if (pt) setLinkCursor(pt)
  }

  function handleDeleteLink(linkId: string) {
    updateCurrentBoard((current) => ({
      ...current,
      links: current.links.filter((link) => link.id !== linkId),
      linksInitialized: true,
    }))
    if (hoveredLinkId === linkId) {
      setHoveredLinkId(null)
    }
  }

  function handleClearLinks() {
    if (!board || board.links.length === 0) return
    if (!window.confirm('Delete all links on this board?')) return
    updateCurrentBoard((current) => ({
      ...current,
      links: [],
      linksInitialized: true,
    }))
    setLinkSourceId(null)
    setLinkCursor(null)
    setNotice('All links cleared')
  }

  function handleToggleCollapse(cardId: string) {
    updateCurrentBoard((current) => ({
      ...current,
      cards: current.cards.map((card) =>
        card.id === cardId ? { ...card, collapsed: !card.collapsed } : card
      ),
    }))
  }

  function computeViewportCenterPosition(size: BoardCardSize): { x: number; y: number } {
    const cardW = getCardWidth(size)
    const cardH = 180
    const scroller = canvasScrollRef.current
    if (scroller && scroller.clientWidth > 0 && scroller.clientHeight > 0) {
      const centerX = (scroller.clientWidth / 2 - pan.x) / zoom - cardW / 2
      const centerY = (scroller.clientHeight / 2 - pan.y) / zoom - cardH / 2
      const snappedX = snapValue(centerX, snapToGrid)
      const snappedY = snapValue(centerY, snapToGrid)
      const existingAtSpot = board?.cards.some(
        (c) => Math.abs(c.x - snappedX) < 24 && Math.abs(c.y - snappedY) < 24
      )
      return {
        x: existingAtSpot ? snappedX + 40 : snappedX,
        y: existingAtSpot ? snappedY + 40 : snappedY,
      }
    }
    const count = board?.cards.length ?? 0
    return {
      x: snapValue(320 + (count % 4) * 40, snapToGrid),
      y: snapValue(180 + (count % 4) * 40, snapToGrid),
    }
  }

  function openAddModal() {
    if (!requireWriter('Adding & Editing Board Cards')) return
    const defaultBookId =
      boardId === 'beyond-words-board'
        ? 'my-poetry'
        : boardId === 'i-scream-board'
          ? 'i-scream-novel'
          : ''
    setEditingCardId(null)
    setForm({
      ...DEFAULT_FORM,
      type:
        activeFilter !== 'All'
          ? activeFilter
          : boardId === 'beyond-words-board'
            ? 'Poem / Line'
            : 'Character',
      linkedBookId: defaultBookId,
      linkedChapter: '',
      imageData: undefined,
    })
    setModalOpen(true)
  }

  function openEditModal(card: BoardCard) {
    if (!requireWriter('Editing Board Cards')) return
    setEditingCardId(card.id)
    setForm({
      title: card.title,
      type: card.type,
      notes: card.notes,
      color: normalizeCardColor(card.color),
      size: card.size ?? 'medium',
      linkedBookId: card.linkedBookId,
      linkedChapter: card.linkedChapter,
      imageData: card.imageData,
    })
    setModalOpen(true)
  }

  function handleAddFromTemplate(template: StoryTemplate) {
    if (!requireWriter(`Story Template: ${template.label}`)) {
      setAddMenuOpen(false)
      return
    }
    if (!board) return
    setAddMenuOpen(false)
    const defaultBookId =
      boardId === 'beyond-words-board'
        ? 'my-poetry'
        : boardId === 'i-scream-board'
          ? 'i-scream-novel'
          : ''
    const pos = computeViewportCenterPosition('medium')
    const newCard: BoardCard = {
      id: createCardId(),
      title: template.defaultTitle,
      type: template.type,
      notes: template.notes,
      color: template.color,
      size: 'medium',
      collapsed: false,
      linkedBookId: defaultBookId,
      linkedChapter: '',
      createdAt: new Date().toISOString(),
      x: pos.x,
      y: pos.y,
      isTemplate: true,
    }
    updateCurrentBoard((current) => ({
      ...current,
      cards: [...current.cards, newCard],
    }))
    setActiveTool('select')
    openEditModal(newCard)
    setNotice(`${template.emoji} ${template.label} template added`)
  }

  function handleSaveCard(event: FormEvent) {
    event.preventDefault()
    if (!board) return
    const cleanTitle = form.title.trim()
    if (!cleanTitle && !form.imageData) return

    if (editingCardId) {
      updateCurrentBoard((current) => ({
        ...current,
        cards: current.cards.map((card) =>
          card.id === editingCardId
            ? {
                ...card,
                title: cleanTitle,
                type: form.type,
                notes: form.notes.trim(),
                color: form.color,
                size: form.size,
                linkedBookId: form.linkedBookId,
                linkedChapter: form.linkedBookId ? form.linkedChapter : '',
                isTemplate: false,
              }
            : card
        ),
      }))
    } else {
      const pos = computeViewportCenterPosition(form.size)
      const newCard: BoardCard = {
        id: createCardId(),
        title: cleanTitle,
        type: form.type,
        notes: form.notes.trim(),
        color: form.color,
        size: form.size,
        collapsed: false,
        linkedBookId: form.linkedBookId,
        linkedChapter: form.linkedBookId ? form.linkedChapter : '',
        createdAt: new Date().toISOString(),
        x: pos.x,
        y: pos.y,
      }
      updateCurrentBoard((current) => ({
        ...current,
        cards: [...current.cards, newCard],
      }))
    }

    setModalOpen(false)
    setEditingCardId(null)
  }

  function handleDeleteCard(cardId: string) {
    if (!requireWriter('Deleting Board Cards')) return
    if (!board) return
    if (!window.confirm('Delete this card?')) return
    updateCurrentBoard((current) => ({
      ...current,
      cards: current.cards.filter((card) => card.id !== cardId),
      links: current.links.filter(
        (link) => link.fromCardId !== cardId && link.toCardId !== cardId
      ),
    }))
    if (linkSourceId === cardId) {
      setLinkSourceId(null)
      setLinkCursor(null)
    }
  }

  function handleZoomIn() {
    setZoom((prev) => Math.min(MAX_ZOOM, Math.round((prev + ZOOM_STEP) * 100) / 100))
  }

  function handleZoomOut() {
    setZoom((prev) => Math.max(MIN_ZOOM, Math.round((prev - ZOOM_STEP) * 100) / 100))
  }

  function handleZoomReset() {
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }

  const filterOptions: CardFilter[] = ['All', ...BOARD_CARD_TYPES]

  const sourceCard = useMemo(
    () => (linkSourceId && board ? board.cards.find((c) => c.id === linkSourceId) ?? null : null),
    [linkSourceId, board]
  )

  function getLinkGeometry(fromCard: BoardCard, toCard: BoardCard) {
    const fromPos = getItemPos('card', fromCard.id, fromCard.x, fromCard.y)
    const toPos = getItemPos('card', toCard.id, toCard.x, toCard.y)
    const fromW = getCardWidth(fromCard.size)
    const toW = getCardWidth(toCard.size)
    const fromH = cardHeights[fromCard.id] ?? (fromCard.collapsed ? 78 : 185)
    const toH = cardHeights[toCard.id] ?? (toCard.collapsed ? 78 : 185)

    const fromCenterX = fromPos.x + fromW / 2
    const toCenterX = toPos.x + toW / 2
    const leftToRight = fromCenterX <= toCenterX

    const x1 = leftToRight ? fromPos.x + fromW : fromPos.x
    const y1 = fromPos.y + fromH / 2
    const x2 = leftToRight ? toPos.x : toPos.x + toW
    const y2 = toPos.y + toH / 2

    const horizontalGap = Math.abs(x2 - x1)
    const curveOffset = Math.max(60, horizontalGap * 0.45)
    const cx1 = leftToRight ? x1 + curveOffset : x1 - curveOffset
    const cx2 = leftToRight ? x2 - curveOffset : x2 + curveOffset

    const path = `M ${x1} ${y1} C ${cx1} ${y1}, ${cx2} ${y2}, ${x2} ${y2}`
    const midX = 0.125 * x1 + 0.375 * cx1 + 0.375 * cx2 + 0.125 * x2
    const midY = (y1 + y2) / 2

    return { path, x1, y1, x2, y2, midX, midY }
  }

  function getPreviewLinePath(): string | null {
    if (!sourceCard || !linkCursor) return null
    const pos = getItemPos('card', sourceCard.id, sourceCard.x, sourceCard.y)
    const w = getCardWidth(sourceCard.size)
    const h = cardHeights[sourceCard.id] ?? (sourceCard.collapsed ? 78 : 185)
    const leftToRight = linkCursor.x >= pos.x + w / 2
    const x1 = leftToRight ? pos.x + w : pos.x
    const y1 = pos.y + h / 2
    const x2 = linkCursor.x
    const y2 = linkCursor.y
    const offset = Math.max(48, Math.abs(x2 - x1) * 0.4)
    const cx1 = leftToRight ? x1 + offset : x1 - offset
    const cx2 = leftToRight ? x2 - offset : x2 + offset
    return `M ${x1} ${y1} C ${cx1} ${y1}, ${cx2} ${y2}, ${x2} ${y2}`
  }

  const previewPath = getPreviewLinePath()

  const activeCommentCard = useMemo(
    () => (commentCardId && board ? board.cards.find((c) => c.id === commentCardId) ?? null : null),
    [commentCardId, board]
  )

  const boardBuddies = useMemo(
    () => (board?.buddies && board.buddies.length > 0 ? board.buddies : DEFAULT_BOARD_BUDDIES),
    [board]
  )

  // Live Mini-Map world bounds & coordinate projection
  const miniMap = useMemo(() => {
    const mmW = isDesktop ? 168 : 112
    const mmH = isDesktop ? 108 : 72
    const pad = 160
    const vpWorldX = -pan.x / zoom
    const vpWorldY = -pan.y / zoom
    const vpWorldW = viewportSize.width / zoom
    const vpWorldH = viewportSize.height / zoom

    let minX = vpWorldX
    let minY = vpWorldY
    let maxX = vpWorldX + vpWorldW
    let maxY = vpWorldY + vpWorldH

    const cardRects: Array<{ id: string; x: number; y: number; w: number; h: number; color: string }> = []
    filteredCards.forEach((card, idx) => {
      const pos = getCardDisplayPos(card, idx)
      const w = getCardWidth(card.size)
      const h = cardHeights[card.id] ?? (card.collapsed ? 80 : 210)
      const colorCfg = getCardColorConfig(card.color)
      cardRects.push({ id: card.id, x: pos.x, y: pos.y, w, h, color: colorCfg.topBar })
      minX = Math.min(minX, pos.x)
      minY = Math.min(minY, pos.y)
      maxX = Math.max(maxX, pos.x + w)
      maxY = Math.max(maxY, pos.y + h)
    })

    const stickyRects: Array<{ id: string; x: number; y: number; color: string }> = []
    if (board) {
      for (const sticky of board.stickies) {
        const pos = getItemPos('sticky', sticky.id, sticky.x, sticky.y)
        const cfg = getStickyColorConfig(sticky.color)
        stickyRects.push({ id: sticky.id, x: pos.x, y: pos.y, color: cfg.dotHex })
        minX = Math.min(minX, pos.x)
        minY = Math.min(minY, pos.y)
        maxX = Math.max(maxX, pos.x + 200)
        maxY = Math.max(maxY, pos.y + 200)
      }
      for (const tb of board.texts) {
        const pos = getItemPos('text', tb.id, tb.x, tb.y)
        minX = Math.min(minX, pos.x)
        minY = Math.min(minY, pos.y)
        maxX = Math.max(maxX, pos.x + 220)
        maxY = Math.max(maxY, pos.y + 60)
      }
    }

    minX -= pad
    minY -= pad
    maxX += pad
    maxY += pad

    const worldW = Math.max(600, maxX - minX)
    const worldH = Math.max(400, maxY - minY)
    const scale = Math.min((mmW - 12) / worldW, (mmH - 12) / worldH)
    const offsetX = (mmW - worldW * scale) / 2
    const offsetY = (mmH - worldH * scale) / 2

    const toMmX = (wx: number) => offsetX + (wx - minX) * scale
    const toMmY = (wy: number) => offsetY + (wy - minY) * scale

    return {
      mmW,
      mmH,
      minX,
      minY,
      scale,
      offsetX,
      offsetY,
      cards: cardRects.map((c) => ({
        id: c.id,
        left: toMmX(c.x),
        top: toMmY(c.y),
        width: Math.max(6, c.w * scale),
        height: Math.max(5, c.h * scale),
        color: c.color,
      })),
      stickies: stickyRects.map((s) => ({
        id: s.id,
        left: toMmX(s.x),
        top: toMmY(s.y),
        color: s.color,
      })),
      viewport: {
        left: toMmX(vpWorldX),
        top: toMmY(vpWorldY),
        width: Math.max(12, vpWorldW * scale),
        height: Math.max(10, vpWorldH * scale),
      },
    }
  }, [filteredCards, board, pan, zoom, viewportSize, cardHeights, dragState, isDesktop, mobileDraggedIds])

  function handleMiniMapClick(event: React.MouseEvent<HTMLDivElement>) {
    event.stopPropagation()
    const rect = event.currentTarget.getBoundingClientRect()
    const clickX = event.clientX - rect.left
    const clickY = event.clientY - rect.top
    const worldX = (clickX - miniMap.offsetX) / miniMap.scale + miniMap.minX
    const worldY = (clickY - miniMap.offsetY) / miniMap.scale + miniMap.minY
    setPan({
      x: viewportSize.width / 2 - worldX * zoom,
      y: viewportSize.height / 2 - worldY * zoom,
    })
  }

  const canvasCursorClass =
    activeTool === 'draw'
      ? 'cursor-crosshair'
      : activeTool === 'eraser'
        ? 'cursor-cell'
        : activeTool === 'sticky' || activeTool === 'text'
          ? 'cursor-copy'
          : isPanning
            ? 'cursor-grabbing'
            : 'cursor-grab'

  // Suppress unused canvasDimensions warning while preserving board bounds memo
  void canvasDimensions

  return (
    <div className="min-h-screen bg-[#F3F0FF] text-[#4A3B7A]">
      <BoardsNav />

      {/* Hidden File Input for Image Cards */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleImageFileSelected}
        className="hidden"
      />

      <main className="mx-auto max-w-[1520px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/boards"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#DDD5F7] bg-white px-4 text-xs font-bold text-[#4A3B7A] transition hover:border-[#B8A9E6] hover:bg-[#E6E0FF]/60"
          >
            Back to Boards ←
          </Link>

          {notice && (
            <span className="rounded-full bg-[#4A3B7A] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm">
              {notice}
            </span>
          )}
        </div>

        {!ready ? (
          <div className="h-48 animate-pulse rounded-2xl border border-[#DDD5F7] bg-white/80" />
        ) : !board ? (
          <div className="rounded-2xl border border-dashed border-[#B8A9E6] bg-white p-12 text-center">
            <h1 className="font-serif-brand text-[28px] font-bold text-[#4A3B7A]">Board not found</h1>
            <p className="mt-2 text-sm font-medium text-[#6B5B9A]">
              This board may have been removed or the link is incorrect.
            </p>
            <Link
              href="/boards"
              className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#4A3B7A] px-4 text-sm font-bold text-white"
            >
              Back to Boards
            </Link>
          </div>
        ) : (
          <>
            {/* Board Header */}
            <section className="rounded-2xl border border-[#DDD5F7] bg-white shadow-[0_8px_24px_rgba(74,59,122,0.06)]">
              <div
                className="h-2 w-full rounded-t-2xl"
                style={{ background: 'linear-gradient(90deg, #E6E0FF 0%, #B8A9E6 60%, #4A3B7A 100%)' }}
              />
              <div className="flex flex-col justify-between gap-4 p-5 sm:p-6 lg:flex-row lg:items-center">
                <div>
                  <p className="eyebrow">
                    Infinite Board · {board.cards.length} {board.cards.length === 1 ? 'card' : 'cards'} •{' '}
                    {board.links.length} {board.links.length === 1 ? 'link' : 'links'}
                  </p>
                  <h1 className="font-serif-brand mt-1 text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#4A3B7A]">
                    {board.title}
                  </h1>
                  <p className="mt-1.5 max-w-2xl text-sm font-medium text-[#6B5B9A]">
                    {board.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Share with Buddy Button */}
                  <button
                    type="button"
                    onClick={() => setShareBuddyOpen(true)}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#C9BFEF] bg-[#E6E0FF] px-3.5 text-xs font-bold text-[#4A3B7A] transition hover:bg-[#B8A9E6] hover:text-white"
                  >
                    <Users size={14} />
                    <span>Share with Buddy</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTool('select')
                      setLinkMode((prev) => {
                        const next = !prev
                        if (!next) {
                          setLinkSourceId(null)
                          setLinkCursor(null)
                        }
                        return next
                      })
                    }}
                    className={`hidden h-10 items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition md:inline-flex ${
                      linkMode
                        ? 'border-[#4A3B7A] bg-[#4A3B7A] text-white'
                        : 'border-[#DDD5F7] bg-white text-[#4A3B7A] hover:border-[#B8A9E6] hover:bg-[#E6E0FF]/50'
                    }`}
                    aria-pressed={linkMode}
                  >
                    <Link2 size={15} />
                    {linkMode ? 'Link Mode: ON' : 'Link Mode: OFF'}
                  </button>

                  <button
                    type="button"
                    onClick={handleClearLinks}
                    disabled={board.links.length === 0}
                    className="hidden h-10 items-center justify-center gap-1.5 rounded-xl border border-[#DDD5F7] bg-white px-3.5 text-xs font-bold text-[#6B5B9A] transition hover:border-[#B8A9E6] hover:bg-[#E6E0FF]/50 hover:text-[#4A3B7A] disabled:cursor-not-allowed disabled:opacity-45 md:inline-flex"
                  >
                    <Unlink size={14} />
                    Clear Links
                  </button>

                  {/* Export Dropdown */}
                  <div ref={exportMenuRef} className="relative">
                    <button
                      type="button"
                      disabled={exporting !== null}
                      onClick={() => {
                        if (!requireWriter('Export PNG / PDF')) return
                        setExportOpen((prev) => !prev)
                      }}
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#DDD5F7] bg-white px-3.5 text-xs font-bold text-[#4A3B7A] transition hover:border-[#B8A9E6] hover:bg-[#E6E0FF]/50 disabled:opacity-60"
                      aria-expanded={exportOpen}
                      aria-haspopup="menu"
                    >
                      {!isWriter ? <Lock size={13} /> : <Download size={14} />}
                      <span>
                        {exporting === 'png'
                          ? 'Exporting PNG...'
                          : exporting === 'pdf'
                            ? 'Exporting PDF...'
                            : 'Export'}
                      </span>
                      <ChevronDown size={14} />
                    </button>

                    {exportOpen && (
                      <div
                        role="menu"
                        className="absolute left-0 z-50 mt-2 w-48 rounded-2xl border border-[#DDD5F7] bg-white p-1.5 shadow-[0_14px_34px_rgba(74,59,122,0.16)] sm:left-auto sm:right-0"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleExport('png')}
                          className="flex h-10 w-full items-center gap-2 rounded-xl px-3 text-left text-xs font-bold text-[#4A3B7A] transition hover:bg-[#E6E0FF]"
                        >
                          <Download size={14} className="text-[#4A3B7A]" />
                          Export as PNG
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleExport('pdf')}
                          className="flex h-10 w-full items-center gap-2 rounded-xl px-3 text-left text-xs font-bold text-[#4A3B7A] transition hover:bg-[#E6E0FF]"
                        >
                          <Download size={14} className="text-[#4A3B7A]" />
                          Export as PDF
                        </button>
                      </div>
                    )}
                  </div>

                  {/* + Add Card Dropdown (Blank + Story Templates) */}
                  <div ref={addMenuRef} className="relative">
                    <button
                      type="button"
                      onClick={() => {
                        if (!requireWriter('Add Cards & Story Templates')) return
                        setAddMenuOpen((prev) => !prev)
                      }}
                      aria-expanded={addMenuOpen}
                      aria-haspopup="menu"
                      className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#4A3B7A] px-4 text-xs font-bold text-white shadow-sm transition hover:bg-[#3A2D63]"
                    >
                      {!isWriter && <Lock size={14} />}
                      <span>+ Add Card</span>
                      <ChevronDown size={15} />
                    </button>

                    {addMenuOpen && (
                      <div
                        role="menu"
                        className="absolute right-0 z-50 mt-2 w-64 rounded-2xl border border-[#DDD5F7] bg-white p-1.5 shadow-[0_16px_40px_rgba(74,59,122,0.18)]"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setAddMenuOpen(false)
                            openAddModal()
                          }}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-extrabold text-[#4A3B7A] transition hover:bg-[#E6E0FF]"
                        >
                          <Plus size={14} className="text-[#4A3B7A]" />
                          <span>Blank Card</span>
                        </button>

                        <div className="my-1.5 flex items-center gap-2 px-2">
                          <span className="h-px flex-1 bg-[#E6E0FF]" />
                          <span className="text-[10px] font-black uppercase tracking-[0.14em] text-[#7E6DB0]">
                            Templates
                          </span>
                          <span className="h-px flex-1 bg-[#E6E0FF]" />
                        </div>

                        {STORY_TEMPLATES.map((template) => (
                          <button
                            key={template.id}
                            type="button"
                            role="menuitem"
                            onClick={() => handleAddFromTemplate(template)}
                            className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-extrabold text-[#4A3B7A] transition hover:bg-[#E6E0FF]"
                          >
                            <span className="flex items-center gap-2">
                              <span aria-hidden="true">{template.emoji}</span>
                              <span>{template.label}</span>
                            </span>
                            {template.hint && (
                              <span className="rounded-full bg-[#F3F0FF] px-2 py-0.5 text-[9px] font-bold text-[#6B5B9A]">
                                {template.hint}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* View-Only Demo Banner for Free Readers */}
            {!isWriter && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DDD5F7] bg-white px-5 py-3.5 text-xs font-semibold text-[#6B5B9A]">
                <span className="flex items-center gap-2">
                  <Sparkles size={14} className="shrink-0 text-[#4A3B7A]" />
                  Interactive Infinite Board — Pan, zoom, drag cards, comment with buddies &amp; sketch freely. Upgrade to Writer Studio for unlimited boards &amp; PNG/PDF export.
                </span>
                <button
                  type="button"
                  onClick={() => setUnlockFeature('Unlimited Boards, Templates & Export')}
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-[#4A3B7A] px-4 text-xs font-bold text-white transition hover:bg-[#3A2D63]"
                >
                  Unlock Writer Studio
                </button>
              </div>
            )}

            {/* Filter Pills (1 horizontal scroll row, light pills) + Primary SOLID deep purple Add Image button */}
            <div className="mt-5 flex flex-row items-center justify-between gap-2.5">
              <div
                className="no-scrollbar flex min-w-0 flex-1 flex-nowrap items-center gap-2 overflow-x-auto pb-1 md:pb-0"
                role="tablist"
                aria-label="Filter cards by type"
              >
                {filterOptions.map((option) => {
                  const count =
                    option === 'All'
                      ? board.cards.length
                      : board.cards.filter((card) => card.type === option).length
                  const isActive = activeFilter === option
                  return (
                    <button
                      key={option}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveFilter(option)}
                      className={`inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-xs font-bold transition ${
                        isActive
                          ? 'border-[#B8A9E6] bg-[#E6E0FF] text-[#4A3B7A]'
                          : 'border-[#DDD5F7] bg-white text-[#6B5B9A] hover:border-[#B8A9E6] hover:bg-[#E6E0FF]/50 hover:text-[#4A3B7A]'
                      }`}
                    >
                      <span>{option}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                          isActive
                            ? 'bg-white text-[#4A3B7A]'
                            : 'bg-[#F3F0FF] text-[#6B5B9A]'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  )
                })}
              </div>

              <button
                type="button"
                onClick={handleTriggerImageUpload}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#4A3B7A] px-4 text-xs font-bold text-white shadow-sm transition hover:bg-[#3A2D63]"
              >
                <ImageIcon size={15} />
                <span>Add Image</span>
              </button>
            </div>

            {/* UNIFIED CANVAS TOOLBAR (Laptop + Phone — Select, Draw, Eraser, Sticky, Text) */}
            <div className="mt-4 flex flex-col gap-2.5 rounded-2xl border border-[#DDD5F7] bg-white px-3.5 py-2.5 shadow-[0_4px_16px_rgba(74,59,122,0.05)] md:flex-row md:flex-wrap md:items-center md:justify-between md:px-4">
              <div
                className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto md:flex-wrap md:overflow-visible"
                role="toolbar"
                aria-label="Canvas tools"
              >
                {(
                  [
                    { id: 'select', label: 'Select', icon: MousePointer2 },
                    { id: 'draw', label: 'Draw', icon: PenTool },
                    { id: 'eraser', label: 'Eraser', icon: Eraser },
                    { id: 'sticky', label: 'Sticky', icon: StickyNote },
                    { id: 'text', label: 'Text', icon: Type },
                  ] as const
                ).map(({ id, label, icon: Icon }) => {
                  const active = activeTool === id
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => selectTool(id)}
                      aria-pressed={active}
                      className={`inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-bold transition ${
                        active
                          ? 'bg-[#4A3B7A] text-white shadow-sm'
                          : 'text-[#6B5B9A] hover:bg-[#E6E0FF] hover:text-[#4A3B7A]'
                      }`}
                    >
                      <Icon size={15} />
                      <span>{label}</span>
                    </button>
                  )
                })}
              </div>

              {/* Contextual sub-controls for Draw / Eraser / Sticky / Text / Select */}
              <div className="flex flex-wrap items-center gap-2">
                {activeTool === 'draw' && (
                  <>
                    <div className="flex items-center gap-1.5" aria-label="Drawing colors">
                      {DRAW_COLORS.map((swatch) => {
                        const selected = drawColor === swatch.hex
                        return (
                          <button
                            key={swatch.id}
                            type="button"
                            onClick={() => setDrawColor(swatch.hex)}
                            title={swatch.label}
                            aria-label={swatch.label}
                            style={{ backgroundColor: swatch.hex }}
                            className={`h-6 w-6 rounded-full border-2 transition ${
                              selected
                                ? 'scale-110 border-[#4A3B7A] ring-2 ring-[#B8A9E6]'
                                : 'border-white shadow-sm hover:scale-110'
                            }`}
                          />
                        )
                      })}
                    </div>

                    <span className="h-5 w-px bg-[#DDD5F7]" aria-hidden="true" />

                    <div className="flex items-center gap-1 rounded-xl bg-[#F3F0FF] p-1">
                      {DRAW_THICKNESSES.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setDrawThickness(t.id)}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition ${
                            drawThickness === t.id
                              ? 'bg-white text-[#4A3B7A] shadow-sm'
                              : 'text-[#6B5B9A] hover:text-[#4A3B7A]'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={handleClearDrawings}
                      disabled={board.drawings.length === 0}
                      className="inline-flex h-8 items-center gap-1 rounded-xl border border-[#DDD5F7] px-2.5 text-[11px] font-extrabold text-[#6B5B9A] transition hover:border-[#B8A9E6] hover:bg-[#E6E0FF] hover:text-[#4A3B7A] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Clear Drawings
                    </button>
                  </>
                )}

                {activeTool === 'eraser' && (
                  <>
                    <span className="text-xs font-bold text-[#6B5B9A]">
                      Click or drag across a stroke to erase
                    </span>
                    <button
                      type="button"
                      onClick={handleClearDrawings}
                      disabled={board.drawings.length === 0}
                      className="inline-flex h-8 items-center gap-1 rounded-xl border border-[#DDD5F7] px-2.5 text-[11px] font-extrabold text-[#6B5B9A] transition hover:border-[#B8A9E6] hover:bg-[#E6E0FF] hover:text-[#4A3B7A] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Clear Drawings
                    </button>
                  </>
                )}

                {activeTool === 'sticky' && (
                  <span className="text-xs font-extrabold text-[#4A3B7A]">
                    Tap anywhere on the infinite canvas to drop a sticky note (ESC to cancel)
                  </span>
                )}

                {activeTool === 'text' && (
                  <span className="text-xs font-extrabold text-[#4A3B7A]">
                    Tap anywhere on the infinite canvas to add free text (ESC to cancel)
                  </span>
                )}

                {activeTool === 'select' && (
                  <span className="text-xs font-semibold text-[#7E6DB0]">
                    {linkMode
                      ? 'Link Mode ON — tap two cards to connect them'
                      : 'Drag empty space to pan • Pinch or +/- to zoom • Drag cards anywhere infinitely'}
                  </span>
                )}
              </div>
            </div>

            {/* Link in-progress banner */}
            {sourceCard && (
              <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-[#B8A9E6] bg-[#E6E0FF] px-4 py-2.5 text-xs font-extrabold text-[#4A3B7A]">
                <span>
                  Connecting from <strong>“{sourceCard.title || 'Image Card'}”</strong> — click another card or edge dot to finish linking.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setLinkSourceId(null)
                    setLinkCursor(null)
                  }}
                  className="rounded-lg bg-white px-2.5 py-1 text-xs font-extrabold text-[#4A3B7A] hover:bg-[#F3F0FF]"
                >
                  Cancel (ESC)
                </button>
              </div>
            )}

            {/* UNIFIED INFINITE MILANOTE CANVAS (Works identically on Laptop + Phone!) */}
            <div className="relative mt-4">
              <div
                ref={canvasScrollRef}
                onPointerDown={handleViewportPointerDown}
                onPointerMove={handleCanvasPointerMove}
                onClick={handleCanvasClick}
                onWheel={handleViewportWheel}
                onTouchStart={handleViewportTouchStart}
                onTouchMove={handleViewportTouchMove}
                onTouchEnd={handleViewportTouchEnd}
                style={{
                  backgroundImage: 'radial-gradient(#C7BAE9 1.3px, transparent 1.3px)',
                  backgroundSize: `${Math.max(12, 24 * zoom)}px ${Math.max(12, 24 * zoom)}px`,
                  backgroundPosition: `${pan.x}px ${pan.y}px`,
                }}
                className={`relative h-[calc(100vh-260px)] min-h-[620px] w-full select-none overflow-hidden rounded-2xl border border-[#DDD5F7] bg-[#F3F0FF] shadow-inner touch-none ${canvasCursorClass}`}
                aria-label="Infinite board canvas"
              >
                {/* Transformed Infinite World Layer */}
                <div
                  ref={canvasSurfaceRef}
                  style={{
                    transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                    transformOrigin: '0 0',
                  }}
                  className="absolute left-0 top-0 h-0 w-0"
                >
                  {/* SVG Curved Links Layer */}
                  <svg
                    width="1"
                    height="1"
                    className="pointer-events-none absolute left-0 top-0 z-10 overflow-visible"
                  >
                    {visibleLinks.map((link) => {
                      const fromCard = board.cards.find((c) => c.id === link.fromCardId)
                      const toCard = board.cards.find((c) => c.id === link.toCardId)
                      if (!fromCard || !toCard) return null

                      const geom = getLinkGeometry(fromCard, toCard)
                      const isHovered = hoveredLinkId === link.id

                      return (
                        <g
                          key={link.id}
                          className={activeTool === 'select' ? 'pointer-events-auto' : 'pointer-events-none'}
                          onMouseEnter={() => setHoveredLinkId(link.id)}
                          onMouseLeave={() =>
                            setHoveredLinkId((prev) => (prev === link.id ? null : prev))
                          }
                        >
                          <path
                            d={geom.path}
                            fill="none"
                            stroke="transparent"
                            strokeWidth={18}
                            className="cursor-pointer"
                          />
                          <path
                            d={geom.path}
                            fill="none"
                            stroke={isHovered ? '#4A3B7A' : '#B8A9E6'}
                            strokeWidth={isHovered ? 3 : 2.4}
                            strokeLinecap="round"
                          />
                          <circle
                            cx={geom.x1}
                            cy={geom.y1}
                            r={3.5}
                            fill={isHovered ? '#4A3B7A' : '#B8A9E6'}
                          />
                          <circle
                            cx={geom.x2}
                            cy={geom.y2}
                            r={4}
                            fill={isHovered ? '#4A3B7A' : '#B8A9E6'}
                          />
                          <g
                            transform={`translate(${geom.midX}, ${geom.midY})`}
                            onClick={(event) => {
                              event.stopPropagation()
                              handleDeleteLink(link.id)
                            }}
                            className={`cursor-pointer transition-opacity ${
                              isHovered ? 'opacity-100' : 'opacity-0'
                            }`}
                            role="button"
                            aria-label="Delete link"
                          >
                            <circle r={12} fill="#ffffff" stroke="#4A3B7A" strokeWidth={1.8} />
                            <path
                              d="M -4 -4 L 4 4 M 4 -4 L -4 4"
                              stroke="#4A3B7A"
                              strokeWidth={2}
                              strokeLinecap="round"
                            />
                          </g>
                        </g>
                      )
                    })}

                    {previewPath && (
                      <path
                        d={previewPath}
                        fill="none"
                        stroke="#4A3B7A"
                        strokeWidth={2.2}
                        strokeDasharray="6 6"
                        strokeLinecap="round"
                      />
                    )}
                  </svg>

                  {/* Draggable Cards — True Per-Card Tag Colors + Comment Button */}
                  {filteredCards.map((card, idx) => {
                    const colorCfg = getCardColorConfig(card.color)
                    const linkedBook = getLinkedBookOption(card.linkedBookId)
                    const pos = getCardDisplayPos(card, idx)
                    const cardW = getCardWidth(card.size)
                    const isDragging = dragState?.kind === 'card' && dragState.itemId === card.id
                    const isLinkSource = linkSourceId === card.id
                    const interactive = activeTool === 'select'
                    const commentCount = (card.comments ?? []).length

                    return (
                      <article
                        key={card.id}
                        ref={(node) => registerCardNode(card.id, node)}
                        data-card-color={colorCfg.id}
                        onPointerDown={(event) => handleCardPointerDown(event, card)}
                        style={{
                          left: pos.x,
                          top: pos.y,
                          width: cardW,
                          backgroundColor: colorCfg.bg,
                          borderColor: colorCfg.border,
                          color: colorCfg.text,
                        }}
                        className={`board-card group absolute rounded-2xl border-2 transition-shadow ${
                          !interactive
                            ? 'pointer-events-none z-20 shadow-[0_8px_22px_rgba(74,59,122,0.08)]'
                            : isDragging
                              ? 'z-30 cursor-grabbing shadow-[0_22px_48px_rgba(74,59,122,0.2)] ring-2 ring-[#4A3B7A]'
                              : isLinkSource
                                ? 'z-[25] cursor-pointer shadow-[0_14px_34px_rgba(74,59,122,0.18)] ring-2 ring-[#4A3B7A]'
                                : linkMode
                                  ? 'z-20 cursor-crosshair shadow-[0_8px_22px_rgba(74,59,122,0.08)] hover:ring-2 hover:ring-[#4A3B7A]'
                                  : 'z-20 cursor-grab shadow-[0_8px_22px_rgba(74,59,122,0.08)] hover:shadow-[0_14px_30px_rgba(74,59,122,0.13)]'
                        }`}
                      >
                        {/* Left Edge Link Dot Handle */}
                        <button
                          type="button"
                          data-link-handle="true"
                          onClick={(event) => {
                            event.stopPropagation()
                            if (activeTool === 'select') handleConnectAction(card.id)
                          }}
                          title={
                            isLinkSource
                              ? 'Click to cancel link'
                              : linkSourceId
                                ? `Link to ${card.title || 'Image Card'}`
                                : `Start link from ${card.title || 'Image Card'}`
                          }
                          aria-label={`Link handle left for ${card.title || 'Image Card'}`}
                          className={`absolute -left-2.5 top-1/2 z-30 h-5 w-5 -translate-y-1/2 rounded-full border-2 transition ${
                            isLinkSource
                              ? 'scale-125 border-white bg-[#4A3B7A] shadow-[0_0_0_4px_rgba(184,169,230,0.45)]'
                              : linkSourceId || linkMode
                                ? 'border-[#4A3B7A] bg-white hover:scale-125 hover:bg-[#4A3B7A]'
                                : 'border-[#B8A9E6] bg-white opacity-80 group-hover:opacity-100 hover:scale-125 hover:border-[#4A3B7A] hover:bg-[#4A3B7A]'
                          }`}
                        />

                        {/* Right Edge Link Dot Handle */}
                        <button
                          type="button"
                          data-link-handle="true"
                          onClick={(event) => {
                            event.stopPropagation()
                            if (activeTool === 'select') handleConnectAction(card.id)
                          }}
                          title={
                            isLinkSource
                              ? 'Click to cancel link'
                              : linkSourceId
                                ? `Link to ${card.title || 'Image Card'}`
                                : `Start link from ${card.title || 'Image Card'}`
                          }
                          aria-label={`Link handle right for ${card.title || 'Image Card'}`}
                          className={`absolute -right-2.5 top-1/2 z-30 h-5 w-5 -translate-y-1/2 rounded-full border-2 transition ${
                            isLinkSource
                              ? 'scale-125 border-white bg-[#4A3B7A] shadow-[0_0_0_4px_rgba(184,169,230,0.45)]'
                              : linkSourceId || linkMode
                                ? 'border-[#4A3B7A] bg-white hover:scale-125 hover:bg-[#4A3B7A]'
                                : 'border-[#B8A9E6] bg-white opacity-80 group-hover:opacity-100 hover:scale-125 hover:border-[#4A3B7A] hover:bg-[#4A3B7A]'
                          }`}
                        />

                        {/* Card Top Border — Uses card's OWN colour tag */}
                        <div
                          className="h-2 w-full rounded-t-[14px]"
                          style={{ backgroundColor: colorCfg.topBar }}
                        />

                        <div className="p-5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {/* Tag Pill — Uses card's OWN colour tag */}
                              <span
                                className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold"
                                style={{
                                  backgroundColor: colorCfg.pillBg,
                                  borderColor: colorCfg.border,
                                  color: colorCfg.text,
                                }}
                              >
                                {getTypeIcon(card.type)}
                                {card.type}
                              </span>
                              {card.isTemplate && (
                                <span className="rounded-full bg-[#E6E0FF] px-2 py-0.5 text-[10px] font-bold text-[#4A3B7A]">
                                  Template
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-0.5">
                              <button
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation()
                                  handleToggleCollapse(card.id)
                                }}
                                className="rounded-lg px-1.5 py-1 text-[11px] font-bold opacity-75 transition hover:bg-black/5 hover:opacity-100"
                                title={card.collapsed ? 'Expand card' : 'Collapse card'}
                                aria-label={
                                  card.collapsed
                                    ? `Expand ${card.title || 'card'}`
                                    : `Collapse ${card.title || 'card'}`
                                }
                              >
                                {card.collapsed ? '▼' : '▲'}
                              </button>
                              <button
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation()
                                  openEditModal(card)
                                }}
                                className="rounded-lg p-1.5 opacity-75 transition hover:bg-black/5 hover:opacity-100"
                                title="Edit card"
                                aria-label={`Edit ${card.title || 'card'}`}
                              >
                                <Pencil size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation()
                                  handleDeleteCard(card.id)
                                }}
                                className="rounded-lg p-1.5 opacity-75 transition hover:bg-black/5 hover:opacity-100"
                                title="Delete card"
                                aria-label={`Delete ${card.title || 'card'}`}
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>

                          {card.title && (
                            <h2
                              className="board-card-title mt-3 text-[16px] font-bold leading-snug"
                              style={{ color: colorCfg.text }}
                            >
                              {card.title}
                            </h2>
                          )}

                          {!card.collapsed && (
                            <>
                              {card.imageData && (
                                <div
                                  className="relative mt-3 overflow-hidden rounded-xl border bg-white/80"
                                  style={{ borderColor: colorCfg.border }}
                                >
                                  <img
                                    src={card.imageData}
                                    alt={card.title || 'Uploaded mood image'}
                                    draggable={false}
                                    onLoad={measureCardHeights}
                                    className="block max-h-56 w-full object-cover"
                                  />
                                </div>
                              )}

                              {card.notes && (
                                <p className="mt-2 whitespace-pre-wrap text-[13px] font-medium leading-5 opacity-90">
                                  {card.notes}
                                </p>
                              )}

                              <div
                                className="mt-4 space-y-2.5 border-t pt-3"
                                style={{ borderColor: colorCfg.border }}
                              >
                                {linkedBook && (
                                  <div className="space-y-2">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span
                                        className="inline-flex items-center gap-1 rounded-lg bg-white/85 px-2 py-0.5 text-[10px] font-bold ring-1"
                                        style={{ color: colorCfg.text, borderColor: colorCfg.border }}
                                      >
                                        <BookOpen size={11} style={{ color: colorCfg.topBar }} />
                                        {linkedBook.label}
                                      </span>
                                      {card.linkedChapter && (
                                        <span className="rounded-lg bg-white/85 px-2 py-0.5 text-[10px] font-semibold opacity-85 ring-1 ring-black/10">
                                          {card.linkedChapter}
                                        </span>
                                      )}
                                    </div>

                                    {/* Open in Book button — Uses card's OWN colour tag */}
                                    <Link
                                      href={buildReaderUrl({
                                        bookId: card.linkedBookId,
                                        chapter: card.linkedChapter || undefined,
                                        boardId: board.id,
                                        cardTitle: card.title || linkedBook.label,
                                      })}
                                      onClick={(event) => event.stopPropagation()}
                                      style={{
                                        backgroundColor: colorCfg.buttonBg,
                                        color: colorCfg.text,
                                        borderColor: colorCfg.border,
                                      }}
                                      className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-extrabold transition hover:brightness-95"
                                    >
                                      {card.linkedChapter ? '📖 Open in Book →' : '📖 Open Book →'}
                                    </Link>
                                  </div>
                                )}

                                {/* Card Footer: Date + Comment Button with Count + Color Tag */}
                                <div className="flex items-center justify-between gap-2 pt-0.5 text-[10px] font-semibold opacity-85">
                                  <span className="inline-flex items-center gap-1">
                                    <Calendar size={11} />
                                    {formatBoardDate(card.createdAt)}
                                  </span>

                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={(event) => {
                                        event.stopPropagation()
                                        setCommentCardId(card.id)
                                      }}
                                      aria-label={`Comments for ${card.title || 'card'} (${commentCount})`}
                                      style={{
                                        backgroundColor: colorCfg.pillBg,
                                        color: colorCfg.text,
                                      }}
                                      className="inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[11px] font-extrabold transition hover:brightness-95"
                                    >
                                      <MessageCircle size={12} />
                                      <span>{commentCount}</span>
                                    </button>

                                    <span className="inline-flex items-center gap-1">
                                      <span
                                        className="h-2.5 w-2.5 rounded-full border border-black/15"
                                        style={{ backgroundColor: colorCfg.dot }}
                                      />
                                      {colorCfg.label}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </>
                          )}
                        </div>
                      </article>
                    )
                  })}

                  {/* Sticky Notes */}
                  {board.stickies.map((sticky) => {
                    const cfg = getStickyColorConfig(sticky.color)
                    const pos = getItemPos('sticky', sticky.id, sticky.x, sticky.y)
                    const isDragging =
                      dragState?.kind === 'sticky' && dragState.itemId === sticky.id
                    const interactive = activeTool === 'select'

                    return (
                      <div
                        key={sticky.id}
                        onPointerDown={(event) => handleStickyPointerDown(event, sticky)}
                        style={{
                          left: pos.x,
                          top: pos.y,
                          width: 200,
                          height: 200,
                          backgroundColor: cfg.bgHex,
                          borderColor: cfg.borderHex,
                        }}
                        className={`board-sticky absolute flex flex-col overflow-hidden rounded-xl border transition-shadow ${
                          !interactive
                            ? 'pointer-events-none z-20 shadow-[0_8px_18px_rgba(74,59,122,0.12)]'
                            : isDragging
                              ? 'z-30 cursor-grabbing shadow-[0_20px_36px_rgba(74,59,122,0.22)] ring-2 ring-[#4A3B7A]/40'
                              : 'z-[25] cursor-grab shadow-[0_8px_20px_rgba(74,59,122,0.12)] hover:shadow-[0_12px_26px_rgba(74,59,122,0.16)]'
                        }`}
                      >
                        <div
                          style={{ backgroundColor: cfg.headerHex }}
                          className="flex h-7 shrink-0 items-center justify-between px-2"
                        >
                          <div className="flex items-center gap-1">
                            {STICKY_COLORS.map((swatch) => (
                              <button
                                key={swatch.id}
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation()
                                  handleUpdateSticky(sticky.id, { color: swatch.id as StickyColor })
                                }}
                                title={swatch.label}
                                aria-label={`Sticky color ${swatch.label}`}
                                style={{ backgroundColor: swatch.dotHex }}
                                className={`h-3.5 w-3.5 rounded-full border ${
                                  sticky.color === swatch.id
                                    ? 'scale-110 border-[#4A3B7A]'
                                    : 'border-white/80 opacity-85 hover:opacity-100'
                                }`}
                              />
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation()
                              handleDeleteSticky(sticky.id)
                            }}
                            className="rounded p-0.5 text-[#4A3B7A] transition hover:bg-black/10"
                            aria-label="Delete sticky note"
                            title="Delete sticky note"
                          >
                            <X size={13} />
                          </button>
                        </div>

                        <textarea
                          autoFocus={focusStickyId === sticky.id}
                          value={sticky.text}
                          onFocus={() => {
                            if (focusStickyId === sticky.id) setFocusStickyId(null)
                          }}
                          onChange={(event) =>
                            handleUpdateSticky(sticky.id, { text: event.target.value })
                          }
                          placeholder="Write a sticky note..."
                          className="h-full w-full flex-1 resize-none bg-transparent p-3 text-[13px] font-bold leading-5 text-[#4A3B7A] outline-none placeholder:text-[#7E6DB0]/70"
                        />
                      </div>
                    )
                  })}

                  {/* Free Text Boxes */}
                  {board.texts.map((tb) => {
                    const sizeCfg = getTextBoxSizeConfig(tb.size)
                    const colorCfg = getTextBoxColorConfig(tb.color)
                    const pos = getItemPos('text', tb.id, tb.x, tb.y)
                    const isDragging = dragState?.kind === 'text' && dragState.itemId === tb.id
                    const isSelected = selectedTextId === tb.id
                    const interactive = activeTool === 'select'

                    return (
                      <div
                        key={tb.id}
                        onPointerDown={(event) => handleTextPointerDown(event, tb)}
                        style={{ left: pos.x, top: pos.y }}
                        className={`board-textbox group absolute min-w-[180px] max-w-[440px] rounded-xl px-2 py-1 transition ${
                          !interactive
                            ? 'pointer-events-none z-20'
                            : isDragging
                              ? 'z-30 cursor-grabbing bg-white/85 shadow-lg ring-2 ring-[#4A3B7A]/40'
                              : isSelected
                                ? 'z-[25] bg-white/80 ring-1 ring-[#B8A9E6]'
                                : 'z-[25] hover:bg-white/60 hover:ring-1 hover:ring-[#DDD5F7]'
                        }`}
                      >
                        {interactive && (
                          <div
                            className={`mb-1 flex items-center gap-1.5 rounded-lg border border-[#DDD5F7] bg-white px-2 py-1 shadow-sm transition-opacity ${
                              isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                            }`}
                          >
                            <span
                              className="cursor-grab text-[#7E6DB0]"
                              title="Drag to move text"
                            >
                              <GripHorizontal size={13} />
                            </span>
                            <div className="flex items-center gap-0.5">
                              {TEXT_BOX_SIZES.map((s) => (
                                <button
                                  key={s.id}
                                  type="button"
                                  onClick={(event) => {
                                    event.stopPropagation()
                                    handleUpdateTextBox(tb.id, { size: s.id as TextBoxSize })
                                  }}
                                  className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold ${
                                    tb.size === s.id
                                      ? 'bg-[#E6E0FF] text-[#4A3B7A]'
                                      : 'text-[#7E6DB0] hover:text-[#4A3B7A]'
                                  }`}
                                  title={s.label}
                                >
                                  {s.label[0]}
                                </button>
                              ))}
                            </div>
                            <span className="h-3.5 w-px bg-[#DDD5F7]" />
                            <div className="flex items-center gap-1">
                              {TEXT_BOX_COLORS.map((c) => (
                                <button
                                  key={c.id}
                                  type="button"
                                  onClick={(event) => {
                                    event.stopPropagation()
                                    handleUpdateTextBox(tb.id, { color: c.id as TextBoxColor })
                                  }}
                                  title={c.label}
                                  aria-label={`Text color ${c.label}`}
                                  className={`h-3.5 w-3.5 rounded-full ${c.dotClass} ${
                                    tb.color === c.id ? 'ring-2 ring-[#B8A9E6] ring-offset-1' : ''
                                  }`}
                                />
                              ))}
                            </div>
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation()
                                handleDeleteTextBox(tb.id)
                              }}
                              className="ml-auto rounded p-0.5 text-[#7E6DB0] hover:bg-[#E6E0FF] hover:text-[#4A3B7A]"
                              aria-label="Delete text box"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        )}

                        <input
                          type="text"
                          autoFocus={focusTextId === tb.id}
                          value={tb.text}
                          onFocus={() => {
                            setSelectedTextId(tb.id)
                            if (focusTextId === tb.id) setFocusTextId(null)
                          }}
                          onChange={(event) =>
                            handleUpdateTextBox(tb.id, { text: event.target.value })
                          }
                          placeholder="Click to type..."
                          style={{ color: colorCfg.hex }}
                          className={`w-full bg-transparent font-extrabold tracking-[-0.02em] outline-none placeholder:font-bold placeholder:text-[#8E80BA]/70 ${sizeCfg.className}`}
                        />
                      </div>
                    )
                  })}

                  {/* SVG Freehand Drawings Layer (transformed with world layer) */}
                  <svg
                    width="1"
                    height="1"
                    className="pointer-events-none absolute left-0 top-0 z-[28] overflow-visible"
                  >
                    {board.drawings.map((stroke) => (
                      <path
                        key={stroke.id}
                        d={strokePointsToPath(stroke.points)}
                        fill="none"
                        stroke={stroke.color}
                        strokeWidth={getStrokeWidth(stroke.thickness)}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    ))}

                    {activeStroke && (
                      <path
                        d={strokePointsToPath(activeStroke.points)}
                        fill="none"
                        stroke={activeStroke.color}
                        strokeWidth={getStrokeWidth(activeStroke.thickness)}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    )}
                  </svg>
                </div>

                {/* Full-Viewport Draw / Eraser Pointer Capture Layer (works at any infinite coordinate!) */}
                {(activeTool === 'draw' || activeTool === 'eraser') && (
                  <div
                    onPointerDown={handleDrawOverlayPointerDown}
                    onPointerMove={handleDrawOverlayPointerMove}
                    onPointerUp={handleDrawOverlayPointerUp}
                    onPointerCancel={handleDrawOverlayPointerUp}
                    className={`absolute inset-0 z-[35] touch-none ${canvasCursorClass}`}
                  />
                )}

                {/* Empty Filter / Board State inside Canvas */}
                {filteredCards.length === 0 &&
                  board.stickies.length === 0 &&
                  board.texts.length === 0 && (
                    <div
                      data-canvas-ui="true"
                      className="absolute left-1/2 top-1/2 z-30 w-[min(90%,380px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-dashed border-[#B8A9E6] bg-white/95 p-8 text-center shadow-sm"
                    >
                      <Sparkles className="mx-auto text-[#B8A9E6]" size={28} />
                      <h2 className="mt-3 text-lg font-extrabold text-[#4A3B7A]">
                        {activeFilter === 'All'
                          ? 'No cards on this board yet'
                          : `No ${activeFilter} cards yet`}
                      </h2>
                      <p className="mt-1 text-sm font-medium text-[#6B5B9A]">
                        {activeFilter === 'All'
                          ? 'Click + Add Card, Sticky, Text, Image, or Draw to start.'
                          : 'Switch back to All to see your other cards and links.'}
                      </p>
                      <div className="mt-5 flex justify-center gap-2">
                        {activeFilter !== 'All' && (
                          <button
                            type="button"
                            onClick={() => setActiveFilter('All')}
                            className="button-secondary"
                          >
                            Show All Cards
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={openAddModal}
                          className="inline-flex h-10 items-center rounded-xl bg-[#4A3B7A] px-4 text-xs font-extrabold text-white"
                        >
                          + Add Card
                        </button>
                      </div>
                    </div>
                  )}

                {/* Bottom-Left Floating Zoom + Snap + Reset Controls */}
                <div
                  data-canvas-ui="true"
                  className="absolute bottom-2.5 left-2.5 z-40 flex items-center gap-1 rounded-2xl border border-[#DDD5F7] bg-white/95 px-1.5 py-1 shadow-[0_8px_24px_rgba(74,59,122,0.14)] backdrop-blur-sm sm:bottom-3 sm:left-3 sm:gap-1.5 sm:px-2.5 sm:py-1.5"
                >
                  <button
                    type="button"
                    onClick={() => setSnapToGrid((prev) => !prev)}
                    className={`hidden items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-bold transition sm:inline-flex ${
                      snapToGrid
                        ? 'bg-[#E6E0FF] text-[#4A3B7A]'
                        : 'text-[#6B5B9A] hover:bg-[#F3F0FF] hover:text-[#4A3B7A]'
                    }`}
                    title="Snap cards to 20px grid"
                    aria-pressed={snapToGrid}
                  >
                    <Grid3X3 size={14} />
                    <span>Snap: {snapToGrid ? 'ON' : 'OFF'}</span>
                  </button>

                  <span className="hidden h-5 w-px bg-[#DDD5F7] sm:inline-block" aria-hidden="true" />

                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={handleZoomOut}
                      disabled={zoom <= MIN_ZOOM}
                      className="grid h-7 w-7 place-items-center rounded-xl text-[#4A3B7A] transition hover:bg-[#E6E0FF] disabled:cursor-not-allowed disabled:opacity-40 sm:h-8 sm:w-8"
                      aria-label="Zoom out"
                      title="Zoom out"
                    >
                      <Minus size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={handleZoomReset}
                      className="min-w-[40px] rounded-xl px-1 py-1 text-center text-[11px] font-extrabold text-[#4A3B7A] transition hover:bg-[#E6E0FF] sm:min-w-[48px] sm:px-1.5 sm:text-xs"
                      title="Reset zoom and position"
                    >
                      {Math.round(zoom * 100)}%
                    </button>
                    <button
                      type="button"
                      onClick={handleZoomIn}
                      disabled={zoom >= MAX_ZOOM}
                      className="grid h-7 w-7 place-items-center rounded-xl text-[#4A3B7A] transition hover:bg-[#E6E0FF] disabled:cursor-not-allowed disabled:opacity-40 sm:h-8 sm:w-8"
                      aria-label="Zoom in"
                      title="Zoom in"
                    >
                      <Plus size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={handleZoomReset}
                      className="ml-0.5 inline-flex h-7 items-center gap-1 rounded-xl border border-[#DDD5F7] bg-[#F3F0FF] px-2 text-[11px] font-bold text-[#4A3B7A] transition hover:bg-[#E6E0FF] sm:h-8 sm:px-2.5"
                      title="Reset zoom & pan to 100%"
                    >
                      <RotateCcw size={12} />
                      <span>Reset</span>
                    </button>
                  </div>
                </div>

                {/* Bottom-Right Live Mini-Map (Click to Pan!) */}
                <div
                  data-canvas-ui="true"
                  className="absolute bottom-2.5 right-2.5 z-40 overflow-hidden rounded-2xl border border-[#C9BFEF] bg-white/95 p-1 shadow-[0_8px_24px_rgba(74,59,122,0.16)] backdrop-blur-sm sm:bottom-3 sm:right-3 sm:p-1.5"
                  aria-label="Board mini-map"
                >
                  <div className="mb-1 flex items-center justify-between px-1">
                    <span className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-[#7E6DB0]">
                      Mini-Map
                    </span>
                    <span className="text-[9px] font-bold text-[#6B5B9A]">
                      {filteredCards.length} cards
                    </span>
                  </div>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={handleMiniMapClick}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') handleZoomReset()
                    }}
                    style={{ width: miniMap.mmW, height: miniMap.mmH }}
                    title="Click mini-map to jump anywhere on the infinite board"
                    className="relative cursor-pointer overflow-hidden rounded-xl border border-[#E6E0FF] bg-[#F3F0FF]"
                  >
                    {miniMap.cards.map((mc) => (
                      <span
                        key={mc.id}
                        style={{
                          left: mc.left,
                          top: mc.top,
                          width: mc.width,
                          height: mc.height,
                          backgroundColor: mc.color,
                        }}
                        className="absolute rounded-[3px] opacity-90"
                      />
                    ))}

                    {miniMap.stickies.map((ms) => (
                      <span
                        key={ms.id}
                        style={{
                          left: ms.left,
                          top: ms.top,
                          backgroundColor: ms.color,
                        }}
                        className="absolute h-2 w-2 rounded-[2px]"
                      />
                    ))}

                    {/* Current Viewport Indicator Box */}
                    <span
                      style={{
                        left: miniMap.viewport.left,
                        top: miniMap.viewport.top,
                        width: miniMap.viewport.width,
                        height: miniMap.viewport.height,
                      }}
                      className="pointer-events-none absolute rounded-[4px] border-2 border-[#4A3B7A] bg-[#B8A9E6]/25"
                    />
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Add / Edit Card Modal */}
      {modalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="card-modal-title"
        >
          <div className="modal-card !w-[min(100%,540px)] max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 id="card-modal-title" className="font-serif-brand text-xl font-bold text-[#4A3B7A]">
                {editingCardId ? 'Edit Card' : 'Add Card'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 text-[#6B5B9A] hover:bg-[#E6E0FF]"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveCard} className="mt-4 space-y-4">
              {form.imageData && (
                <div className="overflow-hidden rounded-xl border border-[#DDD5F7] bg-white">
                  <img
                    src={form.imageData}
                    alt={form.title || 'Card image preview'}
                    className="max-h-44 w-full object-cover"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="card-title-input"
                  className="block text-xs font-extrabold uppercase tracking-[0.12em] text-[#7E6DB0]"
                >
                  Title {form.imageData ? '(Optional)' : '*'}
                </label>
                <input
                  id="card-title-input"
                  type="text"
                  required={!form.imageData}
                  value={form.title}
                  onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
                  placeholder="e.g. Zaelin, Cottage Room, Footprint..."
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#DDD5F7] bg-white px-3.5 text-sm font-semibold text-[#4A3B7A] outline-none focus:border-[#4A3B7A] focus:ring-4 focus:ring-[#B8A9E6]/30"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="card-type-select"
                    className="block text-xs font-extrabold uppercase tracking-[0.12em] text-[#7E6DB0]"
                  >
                    Type
                  </label>
                  <select
                    id="card-type-select"
                    value={form.type}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, type: event.target.value as BoardCardType }))
                    }
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#DDD5F7] bg-white px-3.5 text-sm font-bold text-[#4A3B7A] outline-none focus:border-[#4A3B7A]"
                  >
                    {BOARD_CARD_TYPES.map((typeOption) => (
                      <option key={typeOption} value={typeOption}>
                        {typeOption}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#7E6DB0]">
                    Card Size
                  </p>
                  <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                    {BOARD_CARD_SIZES.map((sizeOption) => {
                      const active = form.size === sizeOption.id
                      return (
                        <button
                          key={sizeOption.id}
                          type="button"
                          onClick={() => setForm((prev) => ({ ...prev, size: sizeOption.id }))}
                          className={`h-11 rounded-xl border text-xs font-extrabold transition ${
                            active
                              ? 'border-[#4A3B7A] bg-[#E6E0FF] text-[#4A3B7A]'
                              : 'border-[#DDD5F7] bg-white text-[#6B5B9A] hover:border-[#B8A9E6]'
                          }`}
                          title={`${sizeOption.width}px wide`}
                        >
                          {sizeOption.label}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="card-notes-input"
                  className="block text-xs font-extrabold uppercase tracking-[0.12em] text-[#7E6DB0]"
                >
                  Notes
                </label>
                <textarea
                  id="card-notes-input"
                  rows={4}
                  value={form.notes}
                  onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
                  placeholder="Write details, lines, mood notes, or scene beats..."
                  className="mt-1.5 w-full rounded-xl border border-[#DDD5F7] bg-white p-3.5 text-sm font-semibold text-[#4A3B7A] outline-none focus:border-[#4A3B7A] focus:ring-4 focus:ring-[#B8A9E6]/30"
                />
              </div>

              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#7E6DB0]">
                  Color Tag
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {BOARD_CARD_COLORS.map((swatch) => {
                    const selected = form.color === swatch.id
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, color: swatch.id }))}
                        title={swatch.label}
                        aria-label={swatch.label}
                        aria-pressed={selected}
                        className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-extrabold transition ${
                          selected
                            ? 'border-[#4A3B7A] bg-[#E6E0FF] text-[#4A3B7A] ring-2 ring-[#B8A9E6]/50'
                            : 'border-[#DDD5F7] bg-white text-[#6B5B9A] hover:border-[#B8A9E6]'
                        }`}
                      >
                        <span
                          className="h-4 w-4 rounded-full border border-black/15"
                          style={{ backgroundColor: swatch.dot }}
                        />
                        <span>{swatch.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="card-book-select"
                    className="block text-xs font-extrabold uppercase tracking-[0.12em] text-[#7E6DB0]"
                  >
                    Linked Book
                  </label>
                  <select
                    id="card-book-select"
                    value={form.linkedBookId}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        linkedBookId: event.target.value,
                        linkedChapter: '',
                      }))
                    }
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#DDD5F7] bg-white px-3 text-sm font-bold text-[#4A3B7A] outline-none focus:border-[#4A3B7A]"
                  >
                    <option value="">None</option>
                    {BOARD_LINKABLE_BOOKS.map((bookOption) => (
                      <option key={bookOption.id} value={bookOption.id}>
                        {bookOption.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="card-chapter-select"
                    className="block text-xs font-extrabold uppercase tracking-[0.12em] text-[#7E6DB0]"
                  >
                    Linked Chapter
                  </label>
                  <select
                    id="card-chapter-select"
                    value={form.linkedChapter}
                    disabled={!selectedBookOption}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, linkedChapter: event.target.value }))
                    }
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#DDD5F7] bg-white px-3 text-sm font-bold text-[#4A3B7A] outline-none focus:border-[#4A3B7A] disabled:cursor-not-allowed disabled:bg-[#F3F0FF] disabled:text-[#8E80BA]"
                  >
                    <option value="">None</option>
                    {selectedBookOption?.chapters.map((chapter) => (
                      <option key={chapter} value={chapter}>
                        {chapter}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {selectedBookOption ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DDD5F7] bg-[#F3F0FF] px-3.5 py-2.5 text-xs">
                  <span className="font-bold text-[#6B5B9A]">
                    Will link to:{' '}
                    <strong className="font-extrabold text-[#4A3B7A]">
                      {selectedBookOption.label}
                      {form.linkedChapter ? ` → ${form.linkedChapter}` : ''}
                    </strong>
                  </span>
                  <a
                    href={buildReaderUrl({
                      bookId: form.linkedBookId,
                      chapter: form.linkedChapter || undefined,
                      boardId: board?.id,
                      cardTitle: form.title.trim() || selectedBookOption.label,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#4A3B7A] px-2.5 py-1 text-[11px] font-extrabold text-white transition hover:bg-[#3A2D63]"
                  >
                    Test Open in Book ↗
                  </a>
                </div>
              ) : (
                <p className="text-xs font-semibold text-[#7E6DB0]">
                  Link a book to enable Open in Book
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="button-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-[#4A3B7A] px-5 text-sm font-extrabold text-white transition hover:bg-[#3A2D63]"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Card Comments Thread Modal (Avatar + Name + Time + Reply + ❤️ React + @mentions) */}
      <CardCommentsModal
        card={activeCommentCard}
        buddies={boardBuddies}
        onClose={() => setCommentCardId(null)}
        onAddComment={handleAddCardComment}
        onToggleHeart={handleToggleCommentHeart}
      />

      {/* Share with Buddy Modal */}
      <ShareBuddyModal
        open={shareBuddyOpen}
        boardId={board?.id ?? boardId}
        boardTitle={board?.title ?? 'Idea Board'}
        buddies={boardBuddies}
        onClose={() => setShareBuddyOpen(false)}
        onAddBuddy={handleAddBoardBuddy}
      />

      <WriterUnlockModal
        open={unlockFeature !== null}
        featureName={unlockFeature ?? undefined}
        onClose={() => setUnlockFeature(null)}
      />
    </div>
  )
}
