'use client'

import {
  ChangeEvent,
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
  ArrowLeft,
  Check,
  ChevronDown,
  Crop,
  Download,
  Eraser,
  Highlighter,
  Image as ImageIcon,
  Lasso,
  Layers,
  LayoutTemplate,
  MessageCircle,
  Minus,
  MousePointer2,
  PenTool,
  Plus,
  RotateCcw,
  RotateCw,
  Save,
  Scissors,
  Search,
  Shapes,
  Sparkles,
  Square,
  Sticker,
  Trash2,
  Type,
  Undo2,
  Users,
} from 'lucide-react'
import { SiteNav } from '@/components/SiteNav'
import {
  DEFAULT_BOARD_BUDDIES,
  type BoardBuddy,
  type BoardCardComment,
} from '@/lib/boards'
import { loadWriteState } from '@/lib/writeData'
import {
  applyWhiteBackgroundCutout,
  buildTemplatePage,
  createStudioId,
  exportJournalPageAsPdf,
  exportJournalPageAsPng,
  getJournalFontCss,
  getJournalStrokeWidth,
  HIGHLIGHT_BLOCK_COLORS,
  JOURNAL_PEN_COLORS,
  JOURNAL_PEN_SIZES,
  loadJournalStudioPages,
  saveJournalStudioPages,
  type JournalFontId,
  type JournalImageItem,
  type JournalImageKind,
  type JournalPenSize,
  type JournalShapeItem,
  type JournalShapeKind,
  type JournalStroke,
  type JournalStudioPage,
  type JournalTemplateId,
  type JournalTextItem,
  type JournalTool,
} from '@/lib/journalStudio'
import {
  CustomTitleModal,
  JournalBuddyModal,
  PinterestImportModal,
  StickerDrawerModal,
} from '@/components/journal/JournalStudioModals'

const MIN_ZOOM = 0.35
const MAX_ZOOM = 2.4
const ZOOM_STEP = 0.15
const A4_W = 794
const A4_H = 1123

type SelectedTarget =
  | { kind: 'image'; id: string }
  | { kind: 'text'; id: string }
  | { kind: 'shape'; id: string }
  | null

function pointsToSvgPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return ''
  if (points.length === 1) {
    const p = points[0]
    return `M ${p.x} ${p.y} L ${p.x + 0.5} ${p.y + 0.5}`
  }
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
}

function pointInPolygon(x: number, y: number, poly: { x: number; y: number }[]): boolean {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x
    const yi = poly[i].y
    const xj = poly[j].x
    const yj = poly[j].y
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 0.0001) + xi
    if (intersect) inside = !inside
  }
  return inside
}

function distToSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax
  const dy = by - ay
  const lenSq = dx * dx + dy * dy
  if (lenSq === 0) return Math.hypot(px - ax, py - ay)
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq))
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
}

function isNearStroke(px: number, py: number, stroke: JournalStroke): boolean {
  const threshold = Math.max(14, getJournalStrokeWidth(stroke.size, stroke.kind) + 8)
  if (stroke.points.length === 1) {
    return Math.hypot(px - stroke.points[0].x, py - stroke.points[0].y) <= threshold
  }
  for (let i = 1; i < stroke.points.length; i += 1) {
    const a = stroke.points[i - 1]
    const b = stroke.points[i]
    if (distToSegment(px, py, a.x, a.y, b.x, b.y) <= threshold) return true
  }
  return false
}

export function JournalStudioView() {
  const [pages, setPages] = useState<JournalStudioPage[]>([])
  const [activePageId, setActivePageId] = useState<string>('')
  const [ready, setReady] = useState(false)
  const [isDesktop, setIsDesktop] = useState(true)
  const [notice, setNotice] = useState('')

  // Tools & style settings
  const [activeTool, setActiveTool] = useState<JournalTool>('select')
  const [penColor, setPenColor] = useState<string>(JOURNAL_PEN_COLORS[0].hex)
  const [penSize, setPenSize] = useState<JournalPenSize>('M')
  const [blockColorIdx, setBlockColorIdx] = useState(0)
  const [shapeKind, setShapeKind] = useState<JournalShapeKind>('rounded')

  // Selection & Lasso group selection
  const [selected, setSelected] = useState<SelectedTarget>(null)
  const [lassoIds, setLassoIds] = useState<string[]>([])
  const [lassoPoly, setLassoPoly] = useState<{ x: number; y: number }[]>([])

  // Active drawing / highlight block / freehand crop drafts
  const [activeStroke, setActiveStroke] = useState<JournalStroke | null>(null)
  const activeStrokeRef = useRef<JournalStroke | null>(null)
  const isErasingRef = useRef(false)
  const [draftBlock, setDraftBlock] = useState<{
    startX: number
    startY: number
    x: number
    y: number
    width: number
    height: number
  } | null>(null)
  const [cropPoints, setCropPoints] = useState<{ x: number; y: number }[]>([])
  const cropPointsRef = useRef<{ x: number; y: number }[]>([])

  // Infinite / A4 Canvas Pan & Zoom
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 32, y: 20 })
  const [isPanning, setIsPanning] = useState(false)
  const panRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null)
  const pinchRef = useRef<{
    dist: number
    startZoom: number
    startPanX: number
    startPanY: number
    midX: number
    midY: number
  } | null>(null)
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const [viewportSize, setViewportSize] = useState({ width: 1000, height: 680 })

  // Drag / Resize / Rotate item state
  const itemDragRef = useRef<{
    mode: 'move' | 'resize' | 'rotate' | 'lasso-move'
    kind: 'image' | 'text' | 'shape' | 'group'
    id: string
    startClientX: number
    startClientY: number
    origX: number
    origY: number
    origW: number
    origH: number
    origRot: number
    centerScreenX: number
    centerScreenY: number
    groupOrigins?: Record<string, { x: number; y: number }>
  } | null>(null)

  // Modals & Dropdowns
  const [pinterestOpen, setPinterestOpen] = useState(false)
  const [stickerDrawerOpen, setStickerDrawerOpen] = useState(false)
  const [titleMakerOpen, setTitleMakerOpen] = useState(false)
  const [buddyModalOpen, setBuddyModalOpen] = useState(false)
  const [buddyInitialTab, setBuddyInitialTab] = useState<'comments' | 'share'>('comments')
  const [templateMenuOpen, setTemplateMenuOpen] = useState(false)
  const [exportMenuOpen, setExportMenuOpen] = useState(false)
  const [exporting, setExporting] = useState<'png' | 'pdf' | null>(null)
  const [cuttingOut, setCuttingOut] = useState(false)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const templateMenuRef = useRef<HTMLDivElement | null>(null)
  const exportMenuRef = useRef<HTMLDivElement | null>(null)

  const showNotice = useCallback((msg: string) => {
    setNotice(msg)
  }, [])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 2600)
    return () => window.clearTimeout(timer)
  }, [notice])

  // Load pages & honour ?id=, ?entry=, or ?template= query parameters
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    const syncDesktop = () => {
      setIsDesktop(mq.matches)
      if (!mq.matches) {
        setZoom(0.45)
        setPan({ x: 8, y: 12 })
      }
    }
    syncDesktop()
    mq.addEventListener('change', syncDesktop)

    const stored = loadJournalStudioPages()
    const params = new URLSearchParams(window.location.search)
    const paramId = params.get('id')
    const paramEntry = params.get('entry')
    const paramTemplate = params.get('template') as JournalTemplateId | null

    let nextPages = [...stored]
    let targetId = stored[0]?.id ?? ''

    if (paramId && stored.some((p) => p.id === paramId)) {
      targetId = paramId
    } else if (paramEntry) {
      const existingLinked = stored.find((p) => p.linkedEntryId === paramEntry || p.id === `entry-${paramEntry}`)
      if (existingLinked) {
        targetId = existingLinked.id
      } else {
        const writeState = loadWriteState()
        const entry = writeState.journalEntries.find((e) => e.id === paramEntry)
        if (entry) {
          const created = buildTemplatePage('blank', entry.title, {
            id: entry.id,
            title: entry.title,
            date: entry.fullDate,
            content: entry.content,
          })
          nextPages = [created, ...stored]
          saveJournalStudioPages(nextPages)
          targetId = created.id
        }
      }
    } else if (paramTemplate === 'flourish' || paramTemplate === 'happydownloads' || paramTemplate === 'blank') {
      const created = buildTemplatePage(paramTemplate)
      nextPages = [created, ...stored]
      saveJournalStudioPages(nextPages)
      targetId = created.id
    }

    setPages(nextPages)
    setActivePageId(targetId)
    setReady(true)

    return () => mq.removeEventListener('change', syncDesktop)
  }, [])

  // Close dropdown menus on outside click
  useEffect(() => {
    const onDown = (event: MouseEvent) => {
      if (templateMenuRef.current && !templateMenuRef.current.contains(event.target as Node)) {
        setTemplateMenuOpen(false)
      }
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) {
        setExportMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  // Track viewport size for mini-map
  useEffect(() => {
    const el = viewportRef.current
    if (!el) return
    const update = () => {
      setViewportSize({
        width: Math.max(200, el.clientWidth),
        height: Math.max(240, el.clientHeight),
      })
    }
    update()
    if (typeof ResizeObserver === 'undefined') return
    const obs = new ResizeObserver(update)
    obs.observe(el)
    return () => obs.disconnect()
  }, [ready])

  const page = useMemo(
    () => pages.find((p) => p.id === activePageId) ?? pages[0] ?? null,
    [pages, activePageId]
  )

  const updatePage = useCallback(
    (updater: (current: JournalStudioPage) => JournalStudioPage, persist = true) => {
      setPages((prev) => {
        const next = prev.map((p) =>
          p.id === activePageId ? { ...updater(p), updatedAt: new Date().toISOString() } : p
        )
        if (persist) saveJournalStudioPages(next)
        return next
      })
    },
    [activePageId]
  )

  const getWorldCoords = useCallback(
    (clientX: number, clientY: number) => {
      const el = viewportRef.current
      if (!el) return { x: 200, y: 200 }
      const rect = el.getBoundingClientRect()
      return {
        x: (clientX - rect.left - pan.x) / zoom,
        y: (clientY - rect.top - pan.y) / zoom,
      }
    },
    [pan, zoom]
  )

  // Panning lifecycle
  useEffect(() => {
    if (!isPanning) return
    const onMove = (event: PointerEvent) => {
      const p = panRef.current
      if (!p) return
      setPan({ x: p.origX + (event.clientX - p.startX), y: p.origY + (event.clientY - p.startY) })
    }
    const onUp = () => {
      panRef.current = null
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

  // Item drag / resize / rotate lifecycle
  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const d = itemDragRef.current
      if (!d) return
      const dx = (event.clientX - d.startClientX) / zoom
      const dy = (event.clientY - d.startClientY) / zoom

      if (d.mode === 'lasso-move' && d.groupOrigins) {
        const origins = d.groupOrigins
        updatePage(
          (cur) => ({
            ...cur,
            images: cur.images.map((im) =>
              origins[im.id] ? { ...im, x: origins[im.id].x + dx, y: origins[im.id].y + dy } : im
            ),
            texts: cur.texts.map((t) =>
              origins[t.id] ? { ...t, x: origins[t.id].x + dx, y: origins[t.id].y + dy } : t
            ),
            shapes: cur.shapes.map((s) =>
              origins[s.id] ? { ...s, x: origins[s.id].x + dx, y: origins[s.id].y + dy } : s
            ),
          }),
          false
        )
        return
      }

      if (d.mode === 'move') {
        if (d.kind === 'image') {
          updatePage(
            (cur) => ({
              ...cur,
              images: cur.images.map((im) => (im.id === d.id ? { ...im, x: d.origX + dx, y: d.origY + dy } : im)),
            }),
            false
          )
        } else if (d.kind === 'text') {
          updatePage(
            (cur) => ({
              ...cur,
              texts: cur.texts.map((t) => (t.id === d.id ? { ...t, x: d.origX + dx, y: d.origY + dy } : t)),
            }),
            false
          )
        } else if (d.kind === 'shape') {
          updatePage(
            (cur) => ({
              ...cur,
              shapes: cur.shapes.map((s) => (s.id === d.id ? { ...s, x: d.origX + dx, y: d.origY + dy } : s)),
            }),
            false
          )
        }
      } else if (d.mode === 'resize') {
        const nextW = Math.max(48, Math.round(d.origW + dx))
        const nextH = Math.max(36, Math.round(d.origH + dy))
        if (d.kind === 'image') {
          updatePage(
            (cur) => ({
              ...cur,
              images: cur.images.map((im) => (im.id === d.id ? { ...im, width: nextW, height: nextH } : im)),
            }),
            false
          )
        } else if (d.kind === 'shape') {
          updatePage(
            (cur) => ({
              ...cur,
              shapes: cur.shapes.map((s) => (s.id === d.id ? { ...s, width: nextW, height: nextH } : s)),
            }),
            false
          )
        } else if (d.kind === 'text') {
          updatePage(
            (cur) => ({
              ...cur,
              texts: cur.texts.map((t) => (t.id === d.id ? { ...t, width: Math.max(120, nextW) } : t)),
            }),
            false
          )
        }
      } else if (d.mode === 'rotate') {
        const angle =
          (Math.atan2(event.clientY - d.centerScreenY, event.clientX - d.centerScreenX) * 180) / Math.PI + 90
        const rounded = Math.round(angle)
        if (d.kind === 'image') {
          updatePage(
            (cur) => ({
              ...cur,
              images: cur.images.map((im) => (im.id === d.id ? { ...im, rotation: rounded } : im)),
            }),
            false
          )
        } else if (d.kind === 'shape') {
          updatePage(
            (cur) => ({
              ...cur,
              shapes: cur.shapes.map((s) => (s.id === d.id ? { ...s, rotation: rounded } : s)),
            }),
            false
          )
        } else if (d.kind === 'text') {
          updatePage(
            (cur) => ({
              ...cur,
              texts: cur.texts.map((t) => (t.id === d.id ? { ...t, rotation: rounded } : t)),
            }),
            false
          )
        }
      }
    }

    const onUp = () => {
      if (itemDragRef.current) {
        itemDragRef.current = null
        setPages((prev) => {
          saveJournalStudioPages(prev)
          return prev
        })
      }
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [zoom, updatePage])

  const selectedImage = useMemo(() => {
    if (!page || selected?.kind !== 'image') return null
    return page.images.find((i) => i.id === selected.id) ?? null
  }, [page, selected])

  const selectedText = useMemo(() => {
    if (!page || selected?.kind !== 'text') return null
    return page.texts.find((t) => t.id === selected.id) ?? null
  }, [page, selected])

  const selectedShape = useMemo(() => {
    if (!page || selected?.kind !== 'shape') return null
    return page.shapes.find((s) => s.id === selected.id) ?? null
  }, [page, selected])

  // Drop new image / sticker / washi / scrap onto viewport center
  function addImageToCanvas(item: {
    src: string
    label: string
    width: number
    height: number
    kind: JournalImageKind
  }) {
    if (!page) return
    const centerX = Math.max(40, Math.round((viewportSize.width / 2 - pan.x) / zoom - item.width / 2))
    const centerY = Math.max(40, Math.round((viewportSize.height / 2 - pan.y) / zoom - item.height / 2))
    const maxZ = Math.max(2, ...page.images.map((i) => i.zIndex))
    const created: JournalImageItem = {
      id: createStudioId('img'),
      kind: item.kind,
      src: item.src,
      label: item.label,
      x: centerX,
      y: centerY,
      width: item.width,
      height: item.height,
      rotation: item.kind === 'washi' ? -10 : item.kind === 'image' ? -3 : 0,
      opacity: item.kind === 'washi' ? 0.94 : 1,
      zIndex: maxZ + 1,
    }
    updatePage((cur) => ({ ...cur, images: [...cur.images, created] }))
    setSelected({ kind: 'image', id: created.id })
    setActiveTool('select')
    showNotice(`Added "${item.label}" — drag, resize, or rotate`)
  }

  function handleUploadDeviceImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : ''
      if (!dataUrl) return
      const probe = new Image()
      probe.onload = () => {
        const maxSide = 260
        const ratio = Math.min(1, maxSide / Math.max(probe.naturalWidth || 220, probe.naturalHeight || 220))
        addImageToCanvas({
          src: dataUrl,
          label: file.name.replace(/\.[^/.]+$/, '') || 'Photo',
          width: Math.max(90, Math.round((probe.naturalWidth || 220) * ratio)),
          height: Math.max(90, Math.round((probe.naturalHeight || 220) * ratio)),
          kind: 'image',
        })
      }
      probe.onerror = () => {
        addImageToCanvas({
          src: dataUrl,
          label: file.name.replace(/\.[^/.]+$/, '') || 'Photo',
          width: 220,
          height: 220,
          kind: 'image',
        })
      }
      probe.src = dataUrl
    }
    reader.readAsDataURL(file)
  }

  function addCustomTitleToCanvas(cfg: {
    text: string
    fontFamily: JournalFontId
    fontSize: number
    color: string
    outlineColor?: string
    outlineWidth?: number
  }) {
    if (!page) return
    const centerX = Math.max(40, Math.round((viewportSize.width / 2 - pan.x) / zoom - 200))
    const centerY = Math.max(40, Math.round((viewportSize.height / 2 - pan.y) / zoom - 40))
    const created: JournalTextItem = {
      id: createStudioId('txt'),
      text: cfg.text,
      x: centerX,
      y: centerY,
      width: 440,
      fontFamily: cfg.fontFamily,
      fontSize: cfg.fontSize,
      color: cfg.color,
      outlineColor: cfg.outlineColor,
      outlineWidth: cfg.outlineWidth,
      isCustomTitle: true,
      rotation: 0,
      zIndex: 12,
    }
    updatePage((cur) => ({ ...cur, texts: [...cur.texts, created] }))
    setSelected({ kind: 'text', id: created.id })
    setActiveTool('select')
    showNotice('Custom title added to spread')
  }

  async function handleStickerCutout() {
    if (!selectedImage || cuttingOut) return
    setCuttingOut(true)
    try {
      const processed = await applyWhiteBackgroundCutout(selectedImage.src)
      updatePage((cur) => ({
        ...cur,
        images: cur.images.map((im) =>
          im.id === selectedImage.id ? { ...im, src: processed, cutoutApplied: true } : im
        ),
      }))
      showNotice('Sticker cutout applied (white background removed)')
    } finally {
      setCuttingOut(false)
    }
  }

  function handleDeleteSelected() {
    if (!selected || !page) return
    if (selected.kind === 'image') {
      updatePage((cur) => ({ ...cur, images: cur.images.filter((i) => i.id !== selected.id) }))
    } else if (selected.kind === 'text') {
      updatePage((cur) => ({ ...cur, texts: cur.texts.filter((t) => t.id !== selected.id) }))
    } else if (selected.kind === 'shape') {
      updatePage((cur) => ({ ...cur, shapes: cur.shapes.filter((s) => s.id !== selected.id) }))
    }
    setSelected(null)
    showNotice('Item removed')
  }

  function handleApplyTemplate(templateId: JournalTemplateId) {
    setTemplateMenuOpen(false)
    const fresh = buildTemplatePage(templateId)
    const nextPages = [fresh, ...pages]
    setPages(nextPages)
    saveJournalStudioPages(nextPages)
    setActivePageId(fresh.id)
    setSelected(null)
    setLassoIds([])
    setActiveTool('select')
    showNotice(
      templateId === 'flourish'
        ? 'Loaded Flourish Quick Junk Journal template'
        : templateId === 'happydownloads'
          ? 'Loaded HappyDownloads Travel Highlight Spread'
          : 'Created new blank studio page'
    )
  }

  function handleSaveToLibrary() {
    if (!page) return
    saveJournalStudioPages(pages)
    showNotice('Saved to Library > My Journals')
  }

  async function handleExport(format: 'png' | 'pdf') {
    if (!page || exporting) return
    setExportMenuOpen(false)
    setExporting(format)
    try {
      const filename =
        format === 'png'
          ? await exportJournalPageAsPng(page)
          : await exportJournalPageAsPdf(page)
      showNotice(`Exported ${filename}`)
    } catch {
      showNotice(`Could not export ${format.toUpperCase()}`)
    } finally {
      setExporting(null)
    }
  }

  // Viewport pointer handlers
  function handleViewportPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return
    const target = event.target as HTMLElement | null
    if (target?.closest('[data-studio-ui="true"]')) return

    const pt = getWorldCoords(event.clientX, event.clientY)

    // Tool: Pen or Highlighter
    if (activeTool === 'pen' || activeTool === 'highlighter') {
      event.preventDefault()
      const stroke: JournalStroke = {
        id: createStudioId('str'),
        kind: activeTool,
        color: penColor,
        size: penSize,
        points: [pt],
      }
      activeStrokeRef.current = stroke
      setActiveStroke(stroke)
      return
    }

    // Tool: Eraser
    if (activeTool === 'eraser') {
      event.preventDefault()
      isErasingRef.current = true
      if (page && page.strokes.some((s) => isNearStroke(pt.x, pt.y, s))) {
        updatePage((cur) => ({
          ...cur,
          strokes: cur.strokes.filter((s) => !isNearStroke(pt.x, pt.y, s)),
        }))
      }
      return
    }

    // Tool: Freehand Crop (trace around selected photo!)
    if (activeTool === 'freehand-crop') {
      if (!selectedImage) {
        showNotice('Tap a photo first, then trace around it to crop')
        setActiveTool('select')
        return
      }
      event.preventDefault()
      cropPointsRef.current = [pt]
      setCropPoints([pt])
      return
    }

    // Tool: Highlight Block OR Shape (drag to draw!)
    if (activeTool === 'highlight-block' || activeTool === 'shape') {
      event.preventDefault()
      setDraftBlock({ startX: pt.x, startY: pt.y, x: pt.x, y: pt.y, width: 10, height: 10 })
      return
    }

    // Tool: Lasso freehand selection
    if (activeTool === 'lasso') {
      event.preventDefault()
      setLassoIds([])
      setLassoPoly([pt])
      return
    }

    // Tool: Text drop
    if (activeTool === 'text') {
      if (target?.closest('[data-studio-item="true"]')) return
      const created: JournalTextItem = {
        id: createStudioId('txt'),
        text: 'Type your memory...',
        x: Math.round(pt.x - 90),
        y: Math.round(pt.y - 16),
        width: 260,
        fontFamily: 'handwritten',
        fontSize: 18,
        color: '#4A3B7A',
        rotation: 0,
        zIndex: 12,
      }
      updatePage((cur) => ({ ...cur, texts: [...cur.texts, created] }))
      setSelected({ kind: 'text', id: created.id })
      setActiveTool('select')
      return
    }

    // Tool: Select -> empty space pans infinite canvas
    if (target?.closest('[data-studio-item="true"], button, textarea, input')) return
    setSelected(null)
    setLassoIds([])
    panRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      origX: pan.x,
      origY: pan.y,
    }
    setIsPanning(true)
  }

  function handleViewportPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const pt = getWorldCoords(event.clientX, event.clientY)

    if ((activeTool === 'pen' || activeTool === 'highlighter') && activeStrokeRef.current) {
      const last = activeStrokeRef.current.points[activeStrokeRef.current.points.length - 1]
      if (Math.hypot(pt.x - last.x, pt.y - last.y) < 2) return
      const updated = { ...activeStrokeRef.current, points: [...activeStrokeRef.current.points, pt] }
      activeStrokeRef.current = updated
      setActiveStroke(updated)
      return
    }

    if (activeTool === 'eraser' && isErasingRef.current && page) {
      if (page.strokes.some((s) => isNearStroke(pt.x, pt.y, s))) {
        updatePage((cur) => ({
          ...cur,
          strokes: cur.strokes.filter((s) => !isNearStroke(pt.x, pt.y, s)),
        }))
      }
      return
    }

    if (activeTool === 'freehand-crop' && cropPointsRef.current.length > 0) {
      const last = cropPointsRef.current[cropPointsRef.current.length - 1]
      if (Math.hypot(pt.x - last.x, pt.y - last.y) >= 4) {
        const next = [...cropPointsRef.current, pt]
        cropPointsRef.current = next
        setCropPoints(next)
      }
      return
    }

    if ((activeTool === 'highlight-block' || activeTool === 'shape') && draftBlock) {
      const x = Math.min(draftBlock.startX, pt.x)
      const y = Math.min(draftBlock.startY, pt.y)
      const width = Math.abs(pt.x - draftBlock.startX)
      const height = Math.abs(pt.y - draftBlock.startY)
      setDraftBlock({ ...draftBlock, x, y, width, height })
      return
    }

    if (activeTool === 'lasso' && lassoPoly.length > 0) {
      const last = lassoPoly[lassoPoly.length - 1]
      if (Math.hypot(pt.x - last.x, pt.y - last.y) >= 6) {
        setLassoPoly((prev) => [...prev, pt])
      }
    }
  }

  function handleViewportPointerUp() {
    if (activeStrokeRef.current) {
      const finished = activeStrokeRef.current
      activeStrokeRef.current = null
      setActiveStroke(null)
      updatePage((cur) => ({ ...cur, strokes: [...cur.strokes, finished] }))
    }

    isErasingRef.current = false

    // Complete Freehand Crop!
    if (activeTool === 'freehand-crop' && cropPointsRef.current.length >= 3 && selectedImage) {
      const pts = cropPointsRef.current
      const polygonStr = pts
        .map((p) => {
          const xPct = Math.max(0, Math.min(100, ((p.x - selectedImage.x) / selectedImage.width) * 100))
          const yPct = Math.max(0, Math.min(100, ((p.y - selectedImage.y) / selectedImage.height) * 100))
          return `${xPct.toFixed(1)}% ${yPct.toFixed(1)}%`
        })
        .join(', ')
      updatePage((cur) => ({
        ...cur,
        images: cur.images.map((im) =>
          im.id === selectedImage.id ? { ...im, clipPath: `polygon(${polygonStr})` } : im
        ),
      }))
      cropPointsRef.current = []
      setCropPoints([])
      setActiveTool('select')
      showNotice('Freehand crop applied!')
      return
    }
    cropPointsRef.current = []
    setCropPoints([])

    // Complete Highlight Block or Shape!
    if ((activeTool === 'highlight-block' || activeTool === 'shape') && draftBlock) {
      const color = HIGHLIGHT_BLOCK_COLORS[blockColorIdx] ?? HIGHLIGHT_BLOCK_COLORS[0]
      const w = Math.max(120, Math.round(draftBlock.width))
      const h = Math.max(64, Math.round(draftBlock.height))
      const created: JournalShapeItem = {
        id: createStudioId('shp'),
        kind: activeTool === 'highlight-block' ? 'highlight-block' : shapeKind,
        x: Math.round(draftBlock.x),
        y: Math.round(draftBlock.y),
        width: w,
        height: h,
        fillColor: color.fill,
        borderColor: color.border,
        opacity: activeTool === 'highlight-block' ? 0.78 : 0.9,
        rotation: 0,
        zIndex: 1,
      }
      updatePage((cur) => ({ ...cur, shapes: [...cur.shapes, created] }))
      setSelected({ kind: 'shape', id: created.id })
      setDraftBlock(null)
      setActiveTool('select')
      showNotice(activeTool === 'highlight-block' ? 'Highlight block placed behind text' : 'Shape added')
      return
    }

    // Complete Lasso selection!
    if (activeTool === 'lasso' && lassoPoly.length >= 3 && page) {
      const captured: string[] = []
      for (const im of page.images) {
        if (pointInPolygon(im.x + im.width / 2, im.y + im.height / 2, lassoPoly)) captured.push(im.id)
      }
      for (const t of page.texts) {
        if (pointInPolygon(t.x + t.width / 2, t.y + 20, lassoPoly)) captured.push(t.id)
      }
      for (const s of page.shapes) {
        if (pointInPolygon(s.x + s.width / 2, s.y + s.height / 2, lassoPoly)) captured.push(s.id)
      }
      setLassoIds(captured)
      setLassoPoly([])
      setActiveTool('select')
      showNotice(
        captured.length > 0
          ? `Lasso selected ${captured.length} item${captured.length === 1 ? '' : 's'} — drag any to move group`
          : 'No items inside lasso loop'
      )
      return
    }
    setLassoPoly([])
  }

  function handleWheel(event: ReactWheelEvent<HTMLDivElement>) {
    if (event.ctrlKey || event.metaKey) {
      event.preventDefault()
      const el = viewportRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const cx = event.clientX - rect.left
      const cy = event.clientY - rect.top
      const factor = event.deltaY < 0 ? 1.08 : 0.92
      const nextZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(zoom * factor * 100) / 100))
      const wx = (cx - pan.x) / zoom
      const wy = (cy - pan.y) / zoom
      setZoom(nextZoom)
      setPan({ x: cx - wx * nextZoom, y: cy - wy * nextZoom })
    }
  }

  function handleTouchStart(event: ReactTouchEvent<HTMLDivElement>) {
    if (event.touches.length === 2 && viewportRef.current) {
      const [t1, t2] = [event.touches[0], event.touches[1]]
      const rect = viewportRef.current.getBoundingClientRect()
      pinchRef.current = {
        dist: Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY),
        startZoom: zoom,
        startPanX: pan.x,
        startPanY: pan.y,
        midX: (t1.clientX + t2.clientX) / 2 - rect.left,
        midY: (t1.clientY + t2.clientY) / 2 - rect.top,
      }
      panRef.current = null
      setIsPanning(false)
    }
  }

  function handleTouchMove(event: ReactTouchEvent<HTMLDivElement>) {
    if (event.touches.length === 2 && pinchRef.current && pinchRef.current.dist > 0) {
      const [t1, t2] = [event.touches[0], event.touches[1]]
      const ratio = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY) / pinchRef.current.dist
      const nextZoom = Math.min(
        MAX_ZOOM,
        Math.max(MIN_ZOOM, Math.round(pinchRef.current.startZoom * ratio * 100) / 100)
      )
      const wx = (pinchRef.current.midX - pinchRef.current.startPanX) / pinchRef.current.startZoom
      const wy = (pinchRef.current.midY - pinchRef.current.startPanY) / pinchRef.current.startZoom
      setZoom(nextZoom)
      setPan({
        x: pinchRef.current.midX - wx * nextZoom,
        y: pinchRef.current.midY - wy * nextZoom,
      })
    }
  }

  function handleTouchEnd(event: ReactTouchEvent<HTMLDivElement>) {
    if (event.touches.length < 2) pinchRef.current = null
  }

  function handleZoomIn() {
    setZoom((z) => Math.min(MAX_ZOOM, Math.round((z + ZOOM_STEP) * 100) / 100))
  }
  function handleZoomOut() {
    setZoom((z) => Math.max(MIN_ZOOM, Math.round((z - ZOOM_STEP) * 100) / 100))
  }
  function handleZoomReset() {
    setZoom(isDesktop ? 1 : 0.45)
    setPan(isDesktop ? { x: 32, y: 20 } : { x: 8, y: 12 })
  }

  function startItemMove(
    event: ReactPointerEvent<HTMLElement>,
    kind: 'image' | 'text' | 'shape',
    item: { id: string; x: number; y: number; width: number; height?: number; rotation: number }
  ) {
    if (activeTool !== 'select' || event.button !== 0) return
    const target = event.target as HTMLElement | null
    if (target?.closest('button, input, textarea, [data-handle="true"]')) return
    event.stopPropagation()
    setSelected({ kind, id: item.id })

    if (lassoIds.length > 1 && lassoIds.includes(item.id) && page) {
      const groupOrigins: Record<string, { x: number; y: number }> = {}
      page.images.forEach((im) => {
        if (lassoIds.includes(im.id)) groupOrigins[im.id] = { x: im.x, y: im.y }
      })
      page.texts.forEach((t) => {
        if (lassoIds.includes(t.id)) groupOrigins[t.id] = { x: t.x, y: t.y }
      })
      page.shapes.forEach((s) => {
        if (lassoIds.includes(s.id)) groupOrigins[s.id] = { x: s.x, y: s.y }
      })
      itemDragRef.current = {
        mode: 'lasso-move',
        kind: 'group',
        id: item.id,
        startClientX: event.clientX,
        startClientY: event.clientY,
        origX: item.x,
        origY: item.y,
        origW: item.width,
        origH: item.height ?? 60,
        origRot: item.rotation,
        centerScreenX: 0,
        centerScreenY: 0,
        groupOrigins,
      }
      return
    }

    itemDragRef.current = {
      mode: 'move',
      kind,
      id: item.id,
      startClientX: event.clientX,
      startClientY: event.clientY,
      origX: item.x,
      origY: item.y,
      origW: item.width,
      origH: item.height ?? 60,
      origRot: item.rotation,
      centerScreenX: 0,
      centerScreenY: 0,
    }
  }

  function startItemResize(
    event: ReactPointerEvent<HTMLButtonElement>,
    kind: 'image' | 'text' | 'shape',
    item: { id: string; x: number; y: number; width: number; height?: number; rotation: number }
  ) {
    event.stopPropagation()
    event.preventDefault()
    itemDragRef.current = {
      mode: 'resize',
      kind,
      id: item.id,
      startClientX: event.clientX,
      startClientY: event.clientY,
      origX: item.x,
      origY: item.y,
      origW: item.width,
      origH: item.height ?? 60,
      origRot: item.rotation,
      centerScreenX: 0,
      centerScreenY: 0,
    }
  }

  function startItemRotate(
    event: ReactPointerEvent<HTMLButtonElement>,
    kind: 'image' | 'text' | 'shape',
    item: { id: string; x: number; y: number; width: number; height?: number; rotation: number }
  ) {
    event.stopPropagation()
    event.preventDefault()
    const el = viewportRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const centerScreenX = rect.left + pan.x + (item.x + item.width / 2) * zoom
    const centerScreenY = rect.top + pan.y + (item.y + (item.height ?? 60) / 2) * zoom
    itemDragRef.current = {
      mode: 'rotate',
      kind,
      id: item.id,
      startClientX: event.clientX,
      startClientY: event.clientY,
      origX: item.x,
      origY: item.y,
      origW: item.width,
      origH: item.height ?? 60,
      origRot: item.rotation,
      centerScreenX,
      centerScreenY,
    }
  }

  // Mini-Map calculation
  const miniMap = useMemo(() => {
    const mmW = isDesktop ? 160 : 108
    const mmH = isDesktop ? 104 : 70
    const vpX = -pan.x / zoom
    const vpY = -pan.y / zoom
    const vpW = viewportSize.width / zoom
    const vpH = viewportSize.height / zoom

    let minX = Math.min(0, vpX)
    let minY = Math.min(0, vpY)
    let maxX = Math.max(A4_W, vpX + vpW)
    let maxY = Math.max(A4_H, vpY + vpH)

    if (page) {
      for (const im of page.images) {
        minX = Math.min(minX, im.x)
        minY = Math.min(minY, im.y)
        maxX = Math.max(maxX, im.x + im.width)
        maxY = Math.max(maxY, im.y + im.height)
      }
      for (const shp of page.shapes) {
        minX = Math.min(minX, shp.x)
        minY = Math.min(minY, shp.y)
        maxX = Math.max(maxX, shp.x + shp.width)
        maxY = Math.max(maxY, shp.y + shp.height)
      }
    }

    minX -= 80
    minY -= 80
    maxX += 80
    maxY += 80

    const worldW = Math.max(600, maxX - minX)
    const worldH = Math.max(600, maxY - minY)
    const scale = Math.min((mmW - 10) / worldW, (mmH - 10) / worldH)
    const offsetX = (mmW - worldW * scale) / 2
    const offsetY = (mmH - worldH * scale) / 2

    const tx = (wx: number) => offsetX + (wx - minX) * scale
    const ty = (wy: number) => offsetY + (wy - minY) * scale

    return {
      mmW,
      mmH,
      minX,
      minY,
      scale,
      offsetX,
      offsetY,
      sheet: { left: tx(0), top: ty(0), width: A4_W * scale, height: A4_H * scale },
      items: [
        ...(page?.shapes ?? []).map((s) => ({
          id: s.id,
          left: tx(s.x),
          top: ty(s.y),
          width: Math.max(4, s.width * scale),
          height: Math.max(4, s.height * scale),
          color: s.borderColor,
        })),
        ...(page?.images ?? []).map((im) => ({
          id: im.id,
          left: tx(im.x),
          top: ty(im.y),
          width: Math.max(4, im.width * scale),
          height: Math.max(4, im.height * scale),
          color: '#B8A9E6',
        })),
      ],
      viewport: {
        left: tx(vpX),
        top: ty(vpY),
        width: Math.max(10, vpW * scale),
        height: Math.max(10, vpH * scale),
      },
    }
  }, [page, pan, zoom, viewportSize, isDesktop])

  function handleMiniMapClick(event: React.MouseEvent<HTMLDivElement>) {
    event.stopPropagation()
    const rect = event.currentTarget.getBoundingClientRect()
    const wx = (event.clientX - rect.left - miniMap.offsetX) / miniMap.scale + miniMap.minX
    const wy = (event.clientY - rect.top - miniMap.offsetY) / miniMap.scale + miniMap.minY
    setPan({ x: viewportSize.width / 2 - wx * zoom, y: viewportSize.height / 2 - wy * zoom })
  }

  function handleAddComment(comment: BoardCardComment) {
    updatePage((cur) => ({ ...cur, comments: [...(cur.comments ?? []), comment] }))
  }

  function handleToggleHeart(commentId: string) {
    updatePage((cur) => ({
      ...cur,
      comments: (cur.comments ?? []).map((c) => {
        if (c.id !== commentId) return c
        const next = !c.heartedByMe
        return { ...c, heartedByMe: next, hearts: Math.max(0, c.hearts + (next ? 1 : -1)) }
      }),
    }))
  }

  function handleAddBuddy(buddy: BoardBuddy) {
    updatePage((cur) => ({
      ...cur,
      buddies: [...(cur.buddies?.length ? cur.buddies : DEFAULT_BOARD_BUDDIES), buddy],
    }))
    showNotice(`Added @${buddy.name} to journal buddies`)
  }

  const canvasCursor =
    activeTool === 'pen' || activeTool === 'highlighter' || activeTool === 'freehand-crop' || activeTool === 'highlight-block' || activeTool === 'shape' || activeTool === 'lasso'
      ? 'cursor-crosshair'
      : activeTool === 'eraser'
        ? 'cursor-cell'
        : activeTool === 'text'
          ? 'cursor-text'
          : isPanning
            ? 'cursor-grabbing'
            : 'cursor-grab'

  const primaryTools: { id: JournalTool; label: string; icon: typeof MousePointer2 }[] = [
    { id: 'select', label: 'Select', icon: MousePointer2 },
    { id: 'pen', label: 'Pen', icon: PenTool },
    { id: 'highlighter', label: 'Highlighter', icon: Highlighter },
    { id: 'eraser', label: 'Eraser', icon: Eraser },
    { id: 'text', label: 'Text', icon: Type },
    { id: 'sticker', label: 'Sticker', icon: Sticker },
    { id: 'image', label: 'Image', icon: ImageIcon },
    { id: 'shape', label: 'Shape', icon: Shapes },
    { id: 'lasso', label: 'Lasso', icon: Lasso },
  ]

  return (
    <div className="min-h-screen bg-[#F3F0FF] text-[#4A3B7A]">
      <SiteNav active="write" maxWidthClass="max-w-[1520px]" />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/svg+xml"
        onChange={handleUploadDeviceImage}
        className="hidden"
      />

      <main className="mx-auto max-w-[1520px] px-3 py-4 sm:px-6 lg:px-8">
        {/* Top Studio Bar */}
        <section className="rounded-2xl border border-[#DDD5F7] bg-white shadow-[0_8px_24px_rgba(74,59,122,0.06)]">
          <div className="h-1.5 w-full rounded-t-2xl bg-gradient-to-r from-[#E6E0FF] via-[#B8A9E6] to-[#4A3B7A]" />

          <div className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 flex-wrap items-center gap-2.5">
              <Link
                href="/journal"
                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-[#DDD5F7] bg-[#F3F0FF] px-3 text-xs font-bold text-[#4A3B7A] transition hover:bg-[#E6E0FF]"
              >
                <ArrowLeft size={14} />
                <span>My Journals</span>
              </Link>

              {page && (
                <input
                  type="text"
                  value={page.title}
                  onChange={(e) => updatePage((cur) => ({ ...cur, title: e.target.value }))}
                  aria-label="Journal page title"
                  className="font-serif-brand h-10 min-w-[180px] flex-1 rounded-xl border border-transparent bg-transparent px-2 text-[20px] font-bold text-[#4A3B7A] outline-none transition hover:border-[#DDD5F7] focus:border-[#B8A9E6] focus:bg-[#F3F0FF]/50 sm:max-w-sm"
                />
              )}

              {notice && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4A3B7A] px-3 py-1 text-xs font-bold text-white">
                  <Check size={13} />
                  {notice}
                </span>
              )}
            </div>

            {/* Right Actions: Templates, Paper/Mode, Save, Export, Share with Buddy */}
            <div className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 lg:flex-wrap lg:overflow-visible lg:pb-0">
              {/* Templates Dropdown */}
              <div ref={templateMenuRef} className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setTemplateMenuOpen((v) => !v)}
                  className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#C9BFEF] bg-[#F3F0FF] px-3 text-xs font-bold text-[#4A3B7A] transition hover:bg-[#E6E0FF]"
                >
                  <LayoutTemplate size={14} />
                  <span>Templates</span>
                  <ChevronDown size={14} />
                </button>
                {templateMenuOpen && (
                  <div
                    role="menu"
                    className="absolute left-0 z-50 mt-2 w-64 rounded-2xl border border-[#DDD5F7] bg-white p-1.5 shadow-[0_16px_40px_rgba(74,59,122,0.18)] lg:left-auto lg:right-0"
                  >
                    <button
                      type="button"
                      onClick={() => handleApplyTemplate('flourish')}
                      className="flex w-full flex-col rounded-xl px-3 py-2.5 text-left transition hover:bg-[#E6E0FF]"
                    >
                      <span className="text-xs font-extrabold text-[#4A3B7A]">Quick Junk Journal</span>
                      <span className="text-[11px] font-medium text-[#6B5B9A]">
                        Flourish style — tilted collage, washi tape &amp; paper scraps
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApplyTemplate('happydownloads')}
                      className="flex w-full flex-col rounded-xl px-3 py-2.5 text-left transition hover:bg-[#E6E0FF]"
                    >
                      <span className="text-xs font-extrabold text-[#4A3B7A]">Travel Highlight Spread</span>
                      <span className="text-[11px] font-medium text-[#6B5B9A]">
                        HappyDownloads style — Photos / Highlights / Memories blocks
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApplyTemplate('blank')}
                      className="flex w-full flex-col rounded-xl px-3 py-2.5 text-left transition hover:bg-[#E6E0FF]"
                    >
                      <span className="text-xs font-extrabold text-[#4A3B7A]">Blank Canvas Spread</span>
                      <span className="text-[11px] font-medium text-[#6B5B9A]">
                        Fresh paper sheet ready for drawing &amp; stickers
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {/* Paper & Canvas Mode Quick Toggle */}
              {page && (
                <div className="inline-flex h-10 shrink-0 items-center rounded-xl border border-[#DDD5F7] bg-[#F3F0FF] p-1 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => updatePage((cur) => ({ ...cur, paperBg: cur.paperBg === 'cream' ? 'white' : 'cream' }))}
                    className="rounded-lg bg-white px-2.5 py-1 text-[#4A3B7A] shadow-sm"
                    title="Switch White / Cream paper"
                  >
                    {page.paperBg === 'cream' ? 'Cream Paper' : 'White Paper'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updatePage((cur) => ({
                        ...cur,
                        canvasMode: cur.canvasMode === 'a4' ? 'infinite' : 'a4',
                      }))
                    }
                    className="ml-1 rounded-lg px-2.5 py-1 text-[#6B5B9A] hover:bg-white hover:text-[#4A3B7A]"
                    title="Switch A4 Page / Infinite Canvas"
                  >
                    {page.canvasMode === 'a4' ? 'A4 Page' : 'Infinite'}
                  </button>
                </div>
              )}

              {/* Share with Buddy + Comments */}
              <button
                type="button"
                onClick={() => {
                  setBuddyInitialTab('comments')
                  setBuddyModalOpen(true)
                }}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#C9BFEF] bg-white px-3 text-xs font-bold text-[#4A3B7A] transition hover:bg-[#E6E0FF]"
              >
                <MessageCircle size={14} />
                <span>{(page?.comments ?? []).length}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setBuddyInitialTab('share')
                  setBuddyModalOpen(true)
                }}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#C9BFEF] bg-[#E6E0FF] px-3.5 text-xs font-bold text-[#4A3B7A] transition hover:bg-[#B8A9E6] hover:text-white"
              >
                <Users size={14} />
                <span>Share with Buddy</span>
              </button>

              {/* Export Dropdown */}
              <div ref={exportMenuRef} className="relative shrink-0">
                <button
                  type="button"
                  disabled={exporting !== null}
                  onClick={() => setExportMenuOpen((v) => !v)}
                  className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#DDD5F7] bg-white px-3.5 text-xs font-bold text-[#4A3B7A] transition hover:bg-[#E6E0FF]"
                >
                  <Download size={14} />
                  <span>{exporting ? `Exporting ${exporting.toUpperCase()}...` : 'Export'}</span>
                  <ChevronDown size={14} />
                </button>
                {exportMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 z-50 mt-2 w-48 rounded-2xl border border-[#DDD5F7] bg-white p-1.5 shadow-[0_14px_34px_rgba(74,59,122,0.18)]"
                  >
                    <button
                      type="button"
                      onClick={() => void handleExport('png')}
                      className="flex h-10 w-full items-center gap-2 rounded-xl px-3 text-left text-xs font-bold text-[#4A3B7A] hover:bg-[#E6E0FF]"
                    >
                      <Download size={14} />
                      Export PNG (IG / Pinterest)
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleExport('pdf')}
                      className="flex h-10 w-full items-center gap-2 rounded-xl px-3 text-left text-xs font-bold text-[#4A3B7A] hover:bg-[#E6E0FF]"
                    >
                      <Download size={14} />
                      Export PDF
                    </button>
                  </div>
                )}
              </div>

              {/* Save to Library > My Journals */}
              <button
                type="button"
                onClick={handleSaveToLibrary}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#4A3B7A] px-4 text-xs font-bold text-white shadow-sm transition hover:bg-[#3A2D63]"
              >
                <Save size={14} />
                <span>Save</span>
              </button>
            </div>
          </div>
        </section>

        {/* Horizontal Tools Bar (Paper + Noteful + Pinterest + Flourish + HappyDownloads) */}
        <section className="mt-3 rounded-2xl border border-[#DDD5F7] bg-white px-3 py-2.5 shadow-[0_4px_16px_rgba(74,59,122,0.05)]">
          <div className="flex flex-col gap-2.5">
            {/* Row 1: Primary 9 tools + Pinterest + Flourish/HappyDownloads signature tools (scrolls horizontally on 390px, NEVER cut off!) */}
            <div
              className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5"
              role="toolbar"
              aria-label="Journal Studio tools"
            >
              {primaryTools.map(({ id, label, icon: Icon }) => {
                const active = activeTool === id
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      if (id === 'sticker') {
                        setStickerDrawerOpen(true)
                      } else if (id === 'image') {
                        setPinterestOpen(true)
                      } else {
                        setActiveTool(id)
                      }
                    }}
                    className={`inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-bold transition ${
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

              <span className="mx-1 h-6 w-px shrink-0 bg-[#DDD5F7]" aria-hidden="true" />

              {/* Search Pinterest CTA */}
              <button
                type="button"
                onClick={() => setPinterestOpen(true)}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#4A3B7A] px-3.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#3A2D63]"
              >
                <Search size={14} />
                <span>Search Pinterest</span>
              </button>

              {/* Flourish: Freehand Crop */}
              <button
                type="button"
                aria-pressed={activeTool === 'freehand-crop'}
                onClick={() => {
                  if (!selectedImage) {
                    showNotice('Tap a photo on the page first, then trace around it to Freehand Crop')
                  }
                  setActiveTool('freehand-crop')
                }}
                className={`inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 text-xs font-bold transition ${
                  activeTool === 'freehand-crop'
                    ? 'border-[#4A3B7A] bg-[#4A3B7A] text-white'
                    : 'border-[#C9BFEF] bg-[#F3F0FF] text-[#4A3B7A] hover:bg-[#E6E0FF]'
                }`}
              >
                <Crop size={14} />
                <span>Freehand Crop</span>
              </button>

              {/* HappyDownloads: Highlight Blocks */}
              <button
                type="button"
                aria-pressed={activeTool === 'highlight-block'}
                onClick={() => setActiveTool('highlight-block')}
                className={`inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 text-xs font-bold transition ${
                  activeTool === 'highlight-block'
                    ? 'border-[#4A3B7A] bg-[#4A3B7A] text-white'
                    : 'border-[#C9BFEF] bg-[#F3F0FF] text-[#4A3B7A] hover:bg-[#E6E0FF]'
                }`}
              >
                <Square size={14} />
                <span>Highlight Block</span>
              </button>

              {/* HappyDownloads: Custom Title Maker */}
              <button
                type="button"
                onClick={() => setTitleMakerOpen(true)}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#C9BFEF] bg-[#F3F0FF] px-3 text-xs font-bold text-[#4A3B7A] transition hover:bg-[#E6E0FF]"
              >
                <Sparkles size={14} />
                <span>Title Maker</span>
              </button>
            </div>

            {/* Row 2: Contextual Options (Pen Colours/Sizes, Highlight Block Colours, or Selected Item Controls) */}
            <div className="no-scrollbar flex flex-nowrap items-center justify-between gap-3 overflow-x-auto border-t border-[#E6E0FF] pt-2 text-xs">
              {(activeTool === 'pen' || activeTool === 'highlighter') && (
                <div className="flex shrink-0 items-center gap-3">
                  <div className="flex items-center gap-1.5" aria-label="Pen colours">
                    <span className="text-[11px] font-bold text-[#7E6DB0]">Colour:</span>
                    {JOURNAL_PEN_COLORS.map((swatch) => (
                      <button
                        key={swatch.id}
                        type="button"
                        onClick={() => setPenColor(swatch.hex)}
                        title={swatch.label}
                        aria-label={swatch.label}
                        style={{ backgroundColor: swatch.hex }}
                        className={`h-6 w-6 rounded-full border-2 transition ${
                          penColor === swatch.hex
                            ? 'scale-110 border-[#4A3B7A] ring-2 ring-[#B8A9E6]'
                            : 'border-white shadow-sm hover:scale-105'
                        }`}
                      />
                    ))}
                  </div>

                  <span className="h-5 w-px bg-[#DDD5F7]" />

                  <div className="flex items-center gap-1 rounded-xl bg-[#F3F0FF] p-1">
                    {JOURNAL_PEN_SIZES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setPenSize(s.id)}
                        className={`h-7 min-w-[30px] rounded-lg px-2 text-xs font-extrabold transition ${
                          penSize === s.id
                            ? 'bg-[#4A3B7A] text-white'
                            : 'text-[#6B5B9A] hover:bg-[#E6E0FF] hover:text-[#4A3B7A]'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={!page || page.strokes.length === 0}
                    onClick={() =>
                      updatePage((cur) => ({ ...cur, strokes: cur.strokes.slice(0, -1) }))
                    }
                    className="inline-flex h-8 items-center gap-1 rounded-xl border border-[#DDD5F7] px-2.5 text-[11px] font-bold text-[#4A3B7A] hover:bg-[#E6E0FF] disabled:opacity-40"
                  >
                    <Undo2 size={13} />
                    Undo Ink
                  </button>
                </div>
              )}

              {(activeTool === 'highlight-block' || activeTool === 'shape') && (
                <div className="flex shrink-0 items-center gap-2.5">
                  <span className="text-[11px] font-bold text-[#7E6DB0]">
                    {activeTool === 'highlight-block'
                      ? 'Drag on canvas to place a Highlight Block behind text:'
                      : 'Drag on canvas to draw shape:'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {HIGHLIGHT_BLOCK_COLORS.map((c, idx) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setBlockColorIdx(idx)}
                        title={c.label}
                        style={{ backgroundColor: c.fill, borderColor: c.border }}
                        className={`h-6 w-6 rounded-full border-2 ${
                          blockColorIdx === idx ? 'scale-110 ring-2 ring-[#4A3B7A]' : ''
                        }`}
                      />
                    ))}
                  </div>
                  {activeTool === 'shape' && (
                    <div className="flex items-center gap-1 rounded-xl bg-[#F3F0FF] p-1">
                      {(['rounded', 'rect', 'circle', 'pill'] as JournalShapeKind[]).map((sk) => (
                        <button
                          key={sk}
                          type="button"
                          onClick={() => setShapeKind(sk)}
                          className={`rounded-lg px-2 py-1 text-[11px] font-bold capitalize ${
                            shapeKind === sk ? 'bg-[#4A3B7A] text-white' : 'text-[#6B5B9A]'
                          }`}
                        >
                          {sk}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTool === 'freehand-crop' && (
                <span className="shrink-0 font-bold text-[#4A3B7A]">
                  ✂️ Freehand Crop active — trace a loop directly over {selectedImage ? `"${selectedImage.label}"` : 'your selected photo'} to cut any organic shape!
                </span>
              )}

              {activeTool === 'lasso' && (
                <span className="shrink-0 font-bold text-[#4A3B7A]">
                  Lasso active — draw a loop around multiple items to select and move them together.
                </span>
              )}

              {activeTool === 'eraser' && (
                <span className="shrink-0 font-bold text-[#6B5B9A]">
                  Drag over any pen or highlighter stroke to erase it.
                </span>
              )}

              {activeTool === 'text' && (
                <span className="shrink-0 font-bold text-[#4A3B7A]">
                  Tap anywhere on the page to place a text box, or open Title Maker for styled titles.
                </span>
              )}

              {activeTool === 'select' && selectedImage && (
                <div className="flex shrink-0 items-center gap-2">
                  <span className="font-extrabold text-[#4A3B7A]">{selectedImage.label}</span>
                  <button
                    type="button"
                    onClick={() => setActiveTool('freehand-crop')}
                    className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#E6E0FF] px-2.5 text-[11px] font-bold text-[#4A3B7A] hover:bg-[#B8A9E6] hover:text-white"
                  >
                    <Crop size={12} />
                    Freehand Crop
                  </button>
                  {selectedImage.clipPath && (
                    <button
                      type="button"
                      onClick={() =>
                        updatePage((cur) => ({
                          ...cur,
                          images: cur.images.map((im) =>
                            im.id === selectedImage.id ? { ...im, clipPath: undefined } : im
                          ),
                        }))
                      }
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#DDD5F7] px-2.5 text-[11px] font-bold text-[#6B5B9A] hover:bg-[#F3F0FF]"
                    >
                      Reset Crop
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={cuttingOut}
                    onClick={() => void handleStickerCutout()}
                    className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#E6E0FF] px-2.5 text-[11px] font-bold text-[#4A3B7A] hover:bg-[#B8A9E6] hover:text-white"
                  >
                    <Scissors size={12} />
                    {cuttingOut ? 'Cutting...' : 'Sticker Cutout'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updatePage((cur) => ({
                        ...cur,
                        images: cur.images.map((im) =>
                          im.id === selectedImage.id ? { ...im, rotation: im.rotation - 15 } : im
                        ),
                      }))
                    }
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#DDD5F7] px-2 text-[11px] font-bold text-[#4A3B7A] hover:bg-[#E6E0FF]"
                    title="Rotate left 15°"
                  >
                    <RotateCcw size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updatePage((cur) => ({
                        ...cur,
                        images: cur.images.map((im) =>
                          im.id === selectedImage.id ? { ...im, rotation: im.rotation + 15 } : im
                        ),
                      }))
                    }
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#DDD5F7] px-2 text-[11px] font-bold text-[#4A3B7A] hover:bg-[#E6E0FF]"
                    title="Rotate right 15°"
                  >
                    <RotateCw size={12} />
                  </button>
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#6B5B9A]">
                    <span>Opacity</span>
                    <input
                      type="range"
                      min={0.2}
                      max={1}
                      step={0.05}
                      value={selectedImage.opacity}
                      onChange={(e) =>
                        updatePage((cur) => ({
                          ...cur,
                          images: cur.images.map((im) =>
                            im.id === selectedImage.id ? { ...im, opacity: Number(e.target.value) } : im
                          ),
                        }))
                      }
                      className="w-16 accent-[#4A3B7A]"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={handleDeleteSelected}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#DDD5F7] px-2.5 text-[11px] font-bold text-[#4A3B7A] hover:bg-[#E6E0FF]"
                  >
                    <Trash2 size={12} />
                    Delete
                  </button>
                </div>
              )}

              {activeTool === 'select' && (selectedText || selectedShape) && (
                <div className="flex shrink-0 items-center gap-2">
                  <span className="inline-flex items-center gap-1 font-extrabold text-[#4A3B7A]">
                    <Layers size={13} />
                    {selectedText ? 'Selected Text' : 'Selected Block / Shape'}
                  </span>
                  {selectedShape && (
                    <div className="flex items-center gap-1">
                      {HIGHLIGHT_BLOCK_COLORS.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() =>
                            updatePage((cur) => ({
                              ...cur,
                              shapes: cur.shapes.map((s) =>
                                s.id === selectedShape.id
                                  ? { ...s, fillColor: c.fill, borderColor: c.border }
                                  : s
                              ),
                            }))
                          }
                          style={{ backgroundColor: c.fill, borderColor: c.border }}
                          className="h-5 w-5 rounded-full border"
                          title={c.label}
                        />
                      ))}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={handleDeleteSelected}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#DDD5F7] px-2.5 text-[11px] font-bold text-[#4A3B7A] hover:bg-[#E6E0FF]"
                  >
                    <Trash2 size={12} />
                    Delete
                  </button>
                </div>
              )}

              {activeTool === 'select' && !selectedImage && !selectedText && !selectedShape && (
                <span className="shrink-0 font-semibold text-[#7E6DB0]">
                  Drag empty space to pan • Tap any sticker to drag, resize, rotate, Freehand Crop, or Sticker Cutout • Search Pinterest to drop images
                </span>
              )}
            </div>
          </div>
        </section>

        {/* INFINITE / A4 JOURNAL CANVAS */}
        <section className="relative mt-3">
          <div
            ref={viewportRef}
            onPointerDown={handleViewportPointerDown}
            onPointerMove={handleViewportPointerMove}
            onPointerUp={handleViewportPointerUp}
            onPointerCancel={handleViewportPointerUp}
            onWheel={handleWheel}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            style={{
              backgroundColor:
                page?.canvasMode === 'infinite'
                  ? page.paperBg === 'cream'
                    ? '#FDFBF5'
                    : '#FFFFFF'
                  : '#EAE5FA',
              backgroundImage: 'radial-gradient(#C7BAE9 1.2px, transparent 1.2px)',
              backgroundSize: `${Math.max(12, 24 * zoom)}px ${Math.max(12, 24 * zoom)}px`,
              backgroundPosition: `${pan.x}px ${pan.y}px`,
            }}
            className={`relative h-[calc(100vh-250px)] min-h-[580px] w-full select-none overflow-hidden rounded-2xl border border-[#DDD5F7] shadow-inner touch-none ${canvasCursor}`}
            aria-label="HaVen Journal Studio canvas"
          >
            {/* World Layer */}
            {page && (
              <div
                style={{
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                  transformOrigin: '0 0',
                }}
                className="absolute left-0 top-0 h-0 w-0"
              >
                {/* A4 Paper Sheet Backdrop (visible in A4 Page mode) */}
                {page.canvasMode === 'a4' && (
                  <div
                    style={{
                      width: A4_W,
                      height: A4_H,
                      backgroundColor: page.paperBg === 'cream' ? '#FDFBF5' : '#FFFFFF',
                      backgroundImage: 'radial-gradient(rgba(184,169,230,0.32) 1px, transparent 1px)',
                      backgroundSize: '24px 24px',
                    }}
                    className="pointer-events-none absolute left-0 top-0 rounded-xl border border-[#DDD5F7] shadow-[0_18px_48px_rgba(74,59,122,0.14)]"
                  />
                )}

                {/* 1. Highlight Blocks & Shapes (behind text & images!) */}
                {page.shapes.map((shp) => {
                  const isSel =
                    (selected?.kind === 'shape' && selected.id === shp.id) || lassoIds.includes(shp.id)
                  const radius =
                    shp.kind === 'circle'
                      ? '9999px'
                      : shp.kind === 'pill'
                        ? '9999px'
                        : shp.kind === 'rect'
                          ? '4px'
                          : '18px'

                  return (
                    <div
                      key={shp.id}
                      data-studio-item="true"
                      onPointerDown={(e) => startItemMove(e, 'shape', shp)}
                      style={{
                        left: shp.x,
                        top: shp.y,
                        width: shp.width,
                        height: shp.height,
                        transform: `rotate(${shp.rotation}deg)`,
                        backgroundColor: shp.fillColor,
                        borderColor: shp.borderColor,
                        opacity: shp.opacity,
                        borderRadius: radius,
                        zIndex: 2,
                      }}
                      className={`absolute border-2 ${
                        activeTool === 'select' ? 'cursor-grab' : 'pointer-events-none'
                      } ${isSel ? 'ring-2 ring-[#4A3B7A] ring-offset-2' : ''}`}
                    >
                      {isSel && activeTool === 'select' && (
                        <button
                          type="button"
                          data-handle="true"
                          onPointerDown={(e) => startItemResize(e, 'shape', shp)}
                          aria-label="Resize shape"
                          className="absolute -bottom-2 -right-2 h-4 w-4 cursor-nwse-resize rounded-full border-2 border-white bg-[#4A3B7A] shadow"
                        />
                      )}
                    </div>
                  )
                })}

                {/* 2. Draggable, Resizable, Rotatable Images / Stickers / Washi / Paper Scraps */}
                {[...page.images]
                  .sort((a, b) => a.zIndex - b.zIndex)
                  .map((im) => {
                    const isSel =
                      (selected?.kind === 'image' && selected.id === im.id) || lassoIds.includes(im.id)
                    return (
                      <div
                        key={im.id}
                        data-studio-item="true"
                        onPointerDown={(e) => startItemMove(e, 'image', im)}
                        style={{
                          left: im.x,
                          top: im.y,
                          width: im.width,
                          height: im.height,
                          transform: `rotate(${im.rotation}deg)`,
                          opacity: im.opacity,
                          zIndex: im.zIndex + 5,
                        }}
                        className={`absolute ${
                          activeTool === 'select' ? 'cursor-grab' : 'pointer-events-none'
                        } ${isSel ? 'ring-2 ring-[#4A3B7A] ring-offset-2' : ''}`}
                      >
                        <img
                          src={im.src}
                          alt={im.label}
                          draggable={false}
                          style={{
                            clipPath: im.clipPath,
                            filter: im.cutoutApplied
                              ? 'drop-shadow(0 6px 10px rgba(74,59,122,0.22))'
                              : undefined,
                          }}
                          className="h-full w-full select-none object-contain"
                        />

                        {isSel && activeTool === 'select' && (
                          <>
                            <button
                              type="button"
                              data-handle="true"
                              onPointerDown={(e) => startItemRotate(e, 'image', im)}
                              aria-label={`Rotate ${im.label}`}
                              title="Drag to rotate"
                              className="absolute -top-7 left-1/2 grid h-6 w-6 -translate-x-1/2 cursor-grab place-items-center rounded-full border-2 border-white bg-[#4A3B7A] text-white shadow"
                            >
                              <RotateCw size={11} />
                            </button>
                            <button
                              type="button"
                              data-handle="true"
                              onPointerDown={(e) => startItemResize(e, 'image', im)}
                              aria-label={`Resize ${im.label}`}
                              title="Drag to resize"
                              className="absolute -bottom-2 -right-2 h-4 w-4 cursor-nwse-resize rounded-full border-2 border-white bg-[#4A3B7A] shadow"
                            />
                          </>
                        )}
                      </div>
                    )
                  })}

                {/* 3. Editable Text Boxes & Custom Outlined Titles */}
                {page.texts.map((txt) => {
                  const isSel =
                    (selected?.kind === 'text' && selected.id === txt.id) || lassoIds.includes(txt.id)
                  return (
                    <div
                      key={txt.id}
                      data-studio-item="true"
                      onPointerDown={(e) => startItemMove(e, 'text', txt)}
                      style={{
                        left: txt.x,
                        top: txt.y,
                        width: txt.width,
                        transform: `rotate(${txt.rotation}deg)`,
                        zIndex: 25,
                      }}
                      className={`absolute rounded-xl p-1 ${
                        activeTool === 'select' ? 'cursor-grab' : 'pointer-events-none'
                      } ${isSel ? 'bg-white/40 ring-2 ring-[#4A3B7A]' : 'hover:ring-1 hover:ring-[#B8A9E6]'}`}
                    >
                      <textarea
                        value={txt.text}
                        rows={Math.max(1, txt.text.split('\n').length)}
                        onFocus={() => setSelected({ kind: 'text', id: txt.id })}
                        onChange={(e) =>
                          updatePage((cur) => ({
                            ...cur,
                            texts: cur.texts.map((t) =>
                              t.id === txt.id ? { ...t, text: e.target.value } : t
                            ),
                          }))
                        }
                        style={{
                          fontFamily: getJournalFontCss(txt.fontFamily),
                          fontSize: `${txt.fontSize}px`,
                          color: txt.color,
                          fontWeight: txt.isCustomTitle ? 700 : 600,
                          WebkitTextStroke:
                            txt.outlineColor && txt.outlineWidth
                              ? `${txt.outlineWidth}px ${txt.outlineColor}`
                              : undefined,
                          paintOrder: 'stroke fill',
                          lineHeight: 1.3,
                        }}
                        className="w-full resize-none overflow-hidden bg-transparent outline-none"
                      />
                    </div>
                  )
                })}

                {/* 4. Pen, Highlighter, Draft Block, Freehand Crop & Lasso SVG Layer */}
                <svg
                  width="1"
                  height="1"
                  className="pointer-events-none absolute left-0 top-0 z-30 overflow-visible"
                >
                  {page.strokes.map((s) => (
                    <path
                      key={s.id}
                      d={pointsToSvgPath(s.points)}
                      fill="none"
                      stroke={s.color}
                      strokeOpacity={s.kind === 'highlighter' ? 0.35 : 1}
                      strokeWidth={getJournalStrokeWidth(s.size, s.kind)}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ))}

                  {activeStroke && (
                    <path
                      d={pointsToSvgPath(activeStroke.points)}
                      fill="none"
                      stroke={activeStroke.color}
                      strokeOpacity={activeStroke.kind === 'highlighter' ? 0.35 : 1}
                      strokeWidth={getJournalStrokeWidth(activeStroke.size, activeStroke.kind)}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}

                  {draftBlock && (
                    <rect
                      x={draftBlock.x}
                      y={draftBlock.y}
                      width={draftBlock.width}
                      height={draftBlock.height}
                      rx={14}
                      fill={HIGHLIGHT_BLOCK_COLORS[blockColorIdx]?.fill ?? '#E6E0FF'}
                      fillOpacity={0.55}
                      stroke="#4A3B7A"
                      strokeWidth={2}
                      strokeDasharray="6 4"
                    />
                  )}

                  {cropPoints.length > 1 && (
                    <path
                      d={`${pointsToSvgPath(cropPoints)} Z`}
                      fill="rgba(184,169,230,0.22)"
                      stroke="#4A3B7A"
                      strokeWidth={2.5}
                      strokeDasharray="6 4"
                    />
                  )}

                  {lassoPoly.length > 1 && (
                    <path
                      d={`${pointsToSvgPath(lassoPoly)} Z`}
                      fill="rgba(184,169,230,0.18)"
                      stroke="#4A3B7A"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                    />
                  )}
                </svg>
              </div>
            )}

            {/* Bottom-Left Floating Zoom + Reset Controls (Matches Boards, zero mobile overlap!) */}
            <div
              data-studio-ui="true"
              className="absolute bottom-2.5 left-2.5 z-40 flex items-center gap-0.5 rounded-2xl border border-[#DDD5F7] bg-white/95 px-1.5 py-1 shadow-[0_8px_24px_rgba(74,59,122,0.14)] backdrop-blur-sm sm:bottom-3 sm:left-3 sm:gap-1 sm:px-2.5 sm:py-1.5"
            >
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={zoom <= MIN_ZOOM}
                aria-label="Zoom out"
                className="grid h-7 w-7 place-items-center rounded-xl text-[#4A3B7A] hover:bg-[#E6E0FF] disabled:opacity-40 sm:h-8 sm:w-8"
              >
                <Minus size={14} />
              </button>
              <button
                type="button"
                onClick={handleZoomReset}
                className="min-w-[40px] rounded-xl px-1 py-1 text-center text-[11px] font-extrabold text-[#4A3B7A] hover:bg-[#E6E0FF] sm:min-w-[48px] sm:text-xs"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                type="button"
                onClick={handleZoomIn}
                disabled={zoom >= MAX_ZOOM}
                aria-label="Zoom in"
                className="grid h-7 w-7 place-items-center rounded-xl text-[#4A3B7A] hover:bg-[#E6E0FF] disabled:opacity-40 sm:h-8 sm:w-8"
              >
                <Plus size={14} />
              </button>
              <button
                type="button"
                onClick={handleZoomReset}
                className="ml-0.5 inline-flex h-7 items-center gap-1 rounded-xl border border-[#DDD5F7] bg-[#F3F0FF] px-2 text-[11px] font-bold text-[#4A3B7A] hover:bg-[#E6E0FF] sm:h-8 sm:px-2.5"
              >
                <RotateCcw size={12} />
                <span>Reset</span>
              </button>
            </div>

            {/* Bottom-Right Live Clickable Mini-Map */}
            <div
              data-studio-ui="true"
              className="absolute bottom-2.5 right-2.5 z-40 overflow-hidden rounded-2xl border border-[#C9BFEF] bg-white/95 p-1 shadow-[0_8px_24px_rgba(74,59,122,0.16)] backdrop-blur-sm sm:bottom-3 sm:right-3 sm:p-1.5"
              aria-label="Journal mini-map"
            >
              <div className="mb-1 flex items-center justify-between px-1">
                <span className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-[#7E6DB0]">
                  Mini-Map
                </span>
                <span className="text-[9px] font-bold text-[#6B5B9A]">
                  {page?.canvasMode === 'a4' ? 'A4' : '∞'}
                </span>
              </div>
              <div
                role="button"
                tabIndex={0}
                onClick={handleMiniMapClick}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') handleZoomReset()
                }}
                style={{ width: miniMap.mmW, height: miniMap.mmH }}
                className="relative cursor-pointer overflow-hidden rounded-xl border border-[#E6E0FF] bg-[#F3F0FF]"
              >
                <span
                  style={{
                    left: miniMap.sheet.left,
                    top: miniMap.sheet.top,
                    width: miniMap.sheet.width,
                    height: miniMap.sheet.height,
                  }}
                  className="absolute rounded-[2px] border border-[#C9BFEF] bg-white"
                />
                {miniMap.items.map((mi) => (
                  <span
                    key={mi.id}
                    style={{
                      left: mi.left,
                      top: mi.top,
                      width: mi.width,
                      height: mi.height,
                      backgroundColor: mi.color,
                    }}
                    className="absolute rounded-[2px] opacity-85"
                  />
                ))}
                <span
                  style={{
                    left: miniMap.viewport.left,
                    top: miniMap.viewport.top,
                    width: miniMap.viewport.width,
                    height: miniMap.viewport.height,
                  }}
                  className="pointer-events-none absolute rounded-[3px] border-2 border-[#4A3B7A] bg-[#B8A9E6]/25"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Modals */}
      <PinterestImportModal
        open={pinterestOpen}
        onClose={() => setPinterestOpen(false)}
        onSelectImage={addImageToCanvas}
        onUploadFile={() => fileInputRef.current?.click()}
      />

      <StickerDrawerModal
        open={stickerDrawerOpen}
        onClose={() => setStickerDrawerOpen(false)}
        onSelectAsset={addImageToCanvas}
      />

      <CustomTitleModal
        open={titleMakerOpen}
        onClose={() => setTitleMakerOpen(false)}
        onCreateTitle={addCustomTitleToCanvas}
      />

      {page && (
        <JournalBuddyModal
          open={buddyModalOpen}
          pageId={page.id}
          pageTitle={page.title}
          comments={page.comments ?? []}
          buddies={page.buddies ?? DEFAULT_BOARD_BUDDIES}
          initialTab={buddyInitialTab}
          onClose={() => setBuddyModalOpen(false)}
          onAddComment={handleAddComment}
          onToggleHeart={handleToggleHeart}
          onAddBuddy={handleAddBuddy}
        />
      )}
    </div>
  )
}
