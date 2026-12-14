'use client'

import { KeyboardEvent, PointerEvent, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Archive,
  ArrowLeft,
  Bold,
  BookOpen,
  Calendar,
  Check,
  Cloud,
  CloudRain,
  Download,
  Feather,
  FileText,
  Film,
  Frown,
  Italic,
  Keyboard,
  Lightbulb,
  ListChecks,
  Lock,
  Meh,
  Moon,
  PenTool,
  Plus,
  Settings,
  Share2,
  Smile,
  Sparkles,
  Star,
  Sun,
  Target,
  Trash2,
  Underline,
  Unlock,
  UserRound,
} from 'lucide-react'
import { StylusPanel } from '@/components/write/StylusPanel'
import { StylusNotesWorkspace } from '@/components/write/StylusNotesWorkspace'
import { WriterUnlockModal } from '@/components/WriterUnlockModal'
import { SiteNav } from '@/components/SiteNav'
import { getWriterEntitlement } from '@/lib/pricing'
import {
  countLineSyllables,
  countWords,
  formatSavedTime,
  INITIAL_WRITE_STATE,
  loadStylusDefaultFocus,
  loadWriteState,
  saveStylusPenColor,
  WRITE_STORAGE_KEY,
  type HaVenWriteState,
  type JournalEntry,
  type JournalMood,
  type JournalWeather,
  type NovelChapter,
  type PoemItem,
  type ScriptScene,
  type ScriptBlockType,
  type StylusColor,
  type StylusNoteItem,
  type WriteList,
  type WriteTab,
} from '@/lib/writeData'

type HaVenWriteViewProps = {
  onBackToLibrary?: () => void
  onOpenSettings?: () => void
  onToast?: (message: string) => void
}

const WRITE_TABS: { id: WriteTab; label: string; icon: typeof BookOpen }[] = [
  { id: 'stylus', label: 'Stylus Notes', icon: PenTool },
  { id: 'novels', label: 'Novels', icon: BookOpen },
  { id: 'poetry', label: 'Poetry', icon: Feather },
  { id: 'lists', label: 'Lists', icon: ListChecks },
  { id: 'journal', label: 'Journal', icon: Calendar },
]

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Shift', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'Backspace'],
]

const SCRIPT_TABS: { id: ScriptBlockType; label: string }[] = [
  { id: 'scene', label: 'Scene' },
  { id: 'action', label: 'Action' },
  { id: 'character', label: 'Character' },
  { id: 'dialogue', label: 'Dialogue' },
]

const JOURNAL_MOODS: { mood: JournalMood; icon: typeof Smile }[] = [
  { mood: 'Happy', icon: Smile },
  { mood: 'Calm', icon: Meh },
  { mood: 'Excited', icon: Sparkles },
  { mood: 'Sad', icon: Frown },
]

const WEATHER_ORDER: JournalWeather[] = ['Sunny', 'Cloudy', 'Rainy', 'Starry']

const JOURNAL_PROMPTS = [
  'What made you smile today?',
  'What small moment felt peaceful today?',
  'What new idea stayed with you today?',
  'Who showed kindness to you today?',
]

export function HaVenWriteView({ onBackToLibrary, onOpenSettings, onToast }: HaVenWriteViewProps) {
  const [state, setState] = useState<HaVenWriteState>(INITIAL_WRITE_STATE)
  const [hydrated, setHydrated] = useState(false)
  const [shiftOn, setShiftOn] = useState(false)
  const [activeScriptTab, setActiveScriptTab] = useState<ScriptBlockType>('scene')
  const [scriptFormat, setScriptFormat] = useState({ bold: false, italic: false, underline: false })
  const [newListItemText, setNewListItemText] = useState('')
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [localToast, setLocalToast] = useState('')
  const [stylusFocusMode, setStylusFocusMode] = useState(false)
  const [defaultStylusFocus, setDefaultStylusFocus] = useState(false)

  const mainCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const mainDrawingRef = useRef(false)
  const mainLastPtRef = useRef<{ x: number; y: number } | null>(null)
  const [isWriter, setIsWriter] = useState(false)
  const [unlockFeature, setUnlockFeature] = useState<string | null>(null)

  const notify = (msg: string) => {
    if (onToast) {
      onToast(msg)
    } else {
      setLocalToast(msg)
    }
  }

  useEffect(() => {
    if (!localToast) return
    const timer = window.setTimeout(() => setLocalToast(''), 2500)
    return () => window.clearTimeout(timer)
  }, [localToast])

  useEffect(() => {
    const loaded = loadWriteState()
    const focusPref = loadStylusDefaultFocus()
    setState(loaded)
    setDefaultStylusFocus(focusPref)
    if (focusPref && loaded.activeTab === 'stylus' && loaded.stylusNotes.length > 0) {
      setStylusFocusMode(true)
    }
    setHydrated(true)
    const sync = () => {
      setIsWriter(getWriterEntitlement().isWriter)
      setDefaultStylusFocus(loadStylusDefaultFocus())
    }
    sync()
    window.addEventListener('storage', sync)
    window.addEventListener('haven-entitlement-change', sync)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('haven-entitlement-change', sync)
    }
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(WRITE_STORAGE_KEY, JSON.stringify(state))
    } catch {
      // ignore storage quota errors
    }
  }, [state, hydrated])

  useEffect(() => () => {
    window.speechSynthesis?.cancel()
  }, [])

  const updateState = (updater: (prev: HaVenWriteState) => HaVenWriteState, touchSave = true) => {
    if (touchSave && !isWriter) {
      setUnlockFeature('HaVen Write Studio')
      return
    }
    setState((prev) => {
      const next = updater(prev)
      if (!touchSave) return next
      return { ...next, lastSavedLabel: formatSavedTime(new Date()) }
    })
  }

  // Active item selectors
  const activeChapter = useMemo(
    () => state.chapters.find((c) => c.id === state.selectedChapterId) ?? state.chapters[0],
    [state.chapters, state.selectedChapterId]
  )
  const activePoem = useMemo(
    () => state.poems.find((p) => p.id === state.selectedPoemId) ?? state.poems[0],
    [state.poems, state.selectedPoemId]
  )
  const activeScene = useMemo(
    () => state.scenes.find((s) => s.id === state.selectedSceneId) ?? state.scenes[0],
    [state.scenes, state.selectedSceneId]
  )
  const visibleLists = useMemo(
    () => state.lists.filter((l) => Boolean(l.archived) === state.showArchivedLists),
    [state.lists, state.showArchivedLists]
  )
  const activeList = useMemo(
    () =>
      visibleLists.find((l) => l.id === state.selectedListId) ??
      state.lists.find((l) => l.id === state.selectedListId) ??
      state.lists[0],
    [visibleLists, state.lists, state.selectedListId]
  )
  const activeJournal = useMemo(
    () => state.journalEntries.find((j) => j.id === state.selectedJournalId) ?? state.journalEntries[0],
    [state.journalEntries, state.selectedJournalId]
  )

  // Hydrate Novels main drawing canvas when in Draw with Stylus mode
  useEffect(() => {
    if (state.activeTab !== 'novels' || state.novelMode !== 'draw') return
    const canvas = mainCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    if (!activeChapter.mainDrawingDataUrl) return
    const img = new window.Image()
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    }
    img.src = activeChapter.mainDrawingDataUrl
  }, [state.activeTab, state.novelMode, activeChapter.id, activeChapter.mainDrawingDataUrl])

  // Active stylus note & sketch getters/setters across all 5 tabs
  const currentStylusNote =
    state.activeTab === 'novels'
      ? activeChapter.stylusNote
      : state.activeTab === 'poetry'
        ? activePoem.stylusNote
        : state.activeTab === 'screenwriting'
          ? activeScene.stylusNote
          : state.activeTab === 'lists'
            ? activeList.stylusNote
            : activeJournal.stylusNote

  const currentSketchUrl =
    state.activeTab === 'novels'
      ? activeChapter.sketchDataUrl
      : state.activeTab === 'poetry'
        ? activePoem.sketchDataUrl
        : state.activeTab === 'screenwriting'
          ? activeScene.sketchDataUrl
          : state.activeTab === 'lists'
            ? activeList.sketchDataUrl
            : activeJournal.sketchDataUrl

  const handleStylusNoteChange = (value: string) => {
    updateState((prev) => {
      if (prev.activeTab === 'novels') {
        return {
          ...prev,
          chapters: prev.chapters.map((c) => (c.id === activeChapter.id ? { ...c, stylusNote: value } : c)),
        }
      }
      if (prev.activeTab === 'poetry') {
        return {
          ...prev,
          poems: prev.poems.map((p) => (p.id === activePoem.id ? { ...p, stylusNote: value } : p)),
        }
      }
      if (prev.activeTab === 'screenwriting') {
        return {
          ...prev,
          scenes: prev.scenes.map((s) => (s.id === activeScene.id ? { ...s, stylusNote: value } : s)),
        }
      }
      if (prev.activeTab === 'lists') {
        return {
          ...prev,
          lists: prev.lists.map((l) => (l.id === activeList.id ? { ...l, stylusNote: value } : l)),
        }
      }
      return {
        ...prev,
        journalEntries: prev.journalEntries.map((j) =>
          j.id === activeJournal.id ? { ...j, stylusNote: value } : j
        ),
      }
    })
  }

  const handleSketchChange = (dataUrl: string) => {
    updateState((prev) => {
      if (prev.activeTab === 'novels') {
        return {
          ...prev,
          chapters: prev.chapters.map((c) => (c.id === activeChapter.id ? { ...c, sketchDataUrl: dataUrl } : c)),
        }
      }
      if (prev.activeTab === 'poetry') {
        return {
          ...prev,
          poems: prev.poems.map((p) => (p.id === activePoem.id ? { ...p, sketchDataUrl: dataUrl } : p)),
        }
      }
      if (prev.activeTab === 'screenwriting') {
        return {
          ...prev,
          scenes: prev.scenes.map((s) => (s.id === activeScene.id ? { ...s, sketchDataUrl: dataUrl } : s)),
        }
      }
      if (prev.activeTab === 'lists') {
        return {
          ...prev,
          lists: prev.lists.map((l) => (l.id === activeList.id ? { ...l, sketchDataUrl: dataUrl } : l)),
        }
      }
      return {
        ...prev,
        journalEntries: prev.journalEntries.map((j) =>
          j.id === activeJournal.id ? { ...j, sketchDataUrl: dataUrl } : j
        ),
      }
    })
  }

  const handlePenColorChange = (stylusColor: StylusColor) => {
    saveStylusPenColor(stylusColor)
    updateState((prev) => ({ ...prev, stylusColor }), false)
  }

  const handleCreateStylusNote = () => {
    const created: StylusNoteItem = {
      id: `sn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: 'Untitled Note',
      body: '',
      drawingDataUrl: '',
      updatedAt: formatSavedTime(new Date()),
      isSeed: false,
    }
    updateState((prev) => ({
      ...prev,
      activeTab: 'stylus',
      stylusNotes: [created, ...prev.stylusNotes],
      selectedStylusNoteId: created.id,
    }))
    if (defaultStylusFocus) {
      setStylusFocusMode(true)
    }
  }

  const handleUpdateStylusNote = (id: string, patch: Partial<StylusNoteItem>) => {
    const nowLabel = formatSavedTime(new Date())
    updateState((prev) => ({
      ...prev,
      stylusNotes: prev.stylusNotes.map((n) =>
        n.id === id ? { ...n, ...patch, updatedAt: nowLabel, isSeed: false } : n
      ),
    }))
  }

  const handleDeleteStylusNote = (id: string) => {
    updateState((prev) => {
      const remaining = prev.stylusNotes.filter((n) => n.id !== id)
      return {
        ...prev,
        stylusNotes: remaining,
        selectedStylusNoteId:
          prev.selectedStylusNoteId === id ? (remaining[0]?.id ?? null) : prev.selectedStylusNoteId,
      }
    })
  }

  const handleOpenStylusFocusFromPanel = () => {
    if (state.stylusNotes.length === 0) {
      const created: StylusNoteItem = {
        id: `sn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: 'Quick Stylus Note',
        body: currentStylusNote || '',
        drawingDataUrl: currentSketchUrl || '',
        updatedAt: formatSavedTime(new Date()),
        isSeed: false,
      }
      updateState((prev) => ({
        ...prev,
        activeTab: 'stylus',
        stylusNotes: [created],
        selectedStylusNoteId: created.id,
      }))
    } else {
      updateState((prev) => ({ ...prev, activeTab: 'stylus' }), false)
    }
    setStylusFocusMode(true)
  }

  // Plain-text summary of current tab for TTS / Export / Share
  const getActiveExportPayload = (): { filename: string; text: string } => {
    if (state.activeTab === 'stylus') {
      const note =
        state.stylusNotes.find((n) => n.id === state.selectedStylusNoteId) ?? state.stylusNotes[0]
      return {
        filename: `${(note?.title || 'stylus-note').toLowerCase().replace(/\s+/g, '-')}.txt`,
        text: note ? `${note.title}\n\n${note.body}` : '',
      }
    }
    if (state.activeTab === 'novels') {
      return {
        filename: `${activeChapter.title.toLowerCase().replace(/\s+/g, '-')}.txt`,
        text: `${activeChapter.title}\n\n${activeChapter.content}`,
      }
    }
    if (state.activeTab === 'poetry') {
      return {
        filename: `${activePoem.title.toLowerCase().replace(/\s+/g, '-')}.txt`,
        text: `${activePoem.title}\n\n${activePoem.lines.join('\n')}`,
      }
    }
    if (state.activeTab === 'screenwriting') {
      return {
        filename: `${activeScene.title.toLowerCase().replace(/\s+/g, '-')}.txt`,
        text: activeScene.blocks.map((b) => b.text).join('\n\n'),
      }
    }
    if (state.activeTab === 'lists') {
      return {
        filename: `${activeList.title.toLowerCase().replace(/\s+/g, '-')}.txt`,
        text: `${activeList.title}\n\n${activeList.items.map((i) => `[${i.done ? 'x' : ' '}] ${i.text}`).join('\n')}`,
      }
    }
    return {
      filename: `${activeJournal.shortDate.toLowerCase().replace(/\s+/g, '-')}-${activeJournal.title
        .toLowerCase()
        .replace(/\s+/g, '-')}.txt`,
      text: `${activeJournal.fullDate} — ${activeJournal.title}\nMood: ${activeJournal.mood} | Weather: ${activeJournal.weather}\n\n${activeJournal.content}`,
    }
  }

  const handleToggleSpeak = () => {
    if (isSpeaking) {
      window.speechSynthesis?.cancel()
      setIsSpeaking(false)
      notify('Text-To-Speech paused')
      return
    }
    const { text } = getActiveExportPayload()
    if (!text.trim()) {
      notify('Write a few words first to listen')
      return
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      notify('Text-To-Speech is not available in this browser')
      return
    }
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)
    setIsSpeaking(true)
    window.speechSynthesis.speak(utterance)
    notify('Reading your work aloud')
  }

  const handleExport = () => {
    if (!isWriter) {
      setUnlockFeature('Export from HaVen Write')
      return
    }
    const { filename, text } = getActiveExportPayload()
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.click()
    URL.revokeObjectURL(url)
    notify(`Exported ${filename}`)
  }

  const handleShare = async () => {
    const { text } = getActiveExportPayload()
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
        notify('Copied to clipboard to share')
        return
      }
    } catch {
      // fall through
    }
    notify('Ready to share your HaVen Write draft')
  }

  // Novel handlers
  const updateNovelContent = (content: string) => {
    updateState((prev) => ({
      ...prev,
      chapters: prev.chapters.map((c) =>
        c.id === activeChapter.id ? { ...c, content, statusLabel: 'Saved just now' } : c
      ),
    }))
  }

  const handleNewChapter = () => {
    const nextNumber = state.chapters.length + 1
    const created: NovelChapter = {
      id: `ch-${Date.now()}`,
      title: `Chapter ${nextNumber}`,
      statusLabel: 'Draft',
      content: '',
      stylusNote: `Notes for Chapter ${nextNumber}...`,
    }
    updateState((prev) => ({
      ...prev,
      chapters: [...prev.chapters, created],
      selectedChapterId: created.id,
    }))
    notify(`Created ${created.title}`)
  }

  const handleVirtualKey = (key: string) => {
    if (key === 'Shift') {
      setShiftOn((prev) => !prev)
      return
    }
    if (key === 'Backspace') {
      updateNovelContent(activeChapter.content.slice(0, -1))
      return
    }
    if (key === 'Space') {
      updateNovelContent(`${activeChapter.content} `)
      return
    }
    if (key === 'Return') {
      updateNovelContent(`${activeChapter.content}\n`)
      return
    }
    const char = shiftOn ? key.toUpperCase() : key.toLowerCase()
    updateNovelContent(`${activeChapter.content}${char}`)
    if (shiftOn) setShiftOn(false)
  }

  // Main canvas drawing handlers (Novels -> Draw with Stylus)
  const getMainCanvasPoint = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = mainCanvasRef.current
    if (!canvas) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    }
  }

  const handleMainPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    if (state.palmRejection && event.pointerType === 'touch' && (event.width > 32 || event.height > 32)) return
    event.currentTarget.setPointerCapture(event.pointerId)
    mainDrawingRef.current = true
    mainLastPtRef.current = getMainCanvasPoint(event)
  }

  const handleMainPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!mainDrawingRef.current || !mainLastPtRef.current) return
    const canvas = mainCanvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const next = getMainCanvasPoint(event)
    ctx.save()
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    if (state.stylusTool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out'
      ctx.lineWidth = state.stylusPressure === 'hard' ? 20 : 12
    } else {
      ctx.globalCompositeOperation = 'source-over'
      ctx.strokeStyle = state.stylusColor
      ctx.lineWidth = state.stylusPressure === 'hard' ? 5 : 2.2
    }
    ctx.beginPath()
    ctx.moveTo(mainLastPtRef.current.x, mainLastPtRef.current.y)
    ctx.lineTo(next.x, next.y)
    ctx.stroke()
    ctx.restore()
    mainLastPtRef.current = next
  }

  const handleMainPointerUp = () => {
    if (!mainDrawingRef.current) return
    mainDrawingRef.current = false
    mainLastPtRef.current = null
    const canvas = mainCanvasRef.current
    if (!canvas) return
    const dataUrl = canvas.toDataURL('image/png')
    updateState((prev) => ({
      ...prev,
      chapters: prev.chapters.map((c) =>
        c.id === activeChapter.id ? { ...c, mainDrawingDataUrl: dataUrl } : c
      ),
    }))
  }

  // Poetry handlers
  const handleNewPoem = () => {
    const nextNumber = state.poems.length + 1
    const created: PoemItem = {
      id: `poem-${Date.now()}`,
      listLabel: `Poem ${nextNumber} • Untitled Poem`,
      title: `Untitled Poem ${nextNumber}`,
      align: 'left',
      targetSyllables: 8,
      rhymes: ['light', 'night', 'bright'],
      lines: ['Soft moonlight drifts across the floor,'],
      stylusNote: 'Keep the imagery gentle and rhythmic.',
    }
    updateState((prev) => ({
      ...prev,
      poems: [...prev.poems, created],
      selectedPoemId: created.id,
    }))
    notify(`Created Poem ${nextNumber}`)
  }

  const updatePoem = (updater: (poem: PoemItem) => PoemItem) => {
    updateState((prev) => ({
      ...prev,
      poems: prev.poems.map((p) => (p.id === activePoem.id ? updater(p) : p)),
    }))
  }

  const handlePoemLineKeyDown = (event: KeyboardEvent<HTMLInputElement>, index: number) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      updatePoem((poem) => {
        const nextLines = [...poem.lines]
        nextLines.splice(index + 1, 0, '')
        return { ...poem, lines: nextLines }
      })
    } else if (event.key === 'Backspace' && activePoem.lines[index] === '' && activePoem.lines.length > 1) {
      event.preventDefault()
      updatePoem((poem) => ({
        ...poem,
        lines: poem.lines.filter((_, i) => i !== index),
      }))
    }
  }

  // Screenwriting handlers
  const handleNewScene = () => {
    const nextNumber = state.scenes.length + 1
    const created: ScriptScene = {
      id: `scene-${Date.now()}`,
      numberLabel: `Scene ${nextNumber}`,
      title: `New Scene ${nextNumber}`,
      blocks: [
        { id: `sb-${Date.now()}-1`, type: 'scene', text: `Scene ${nextNumber} - INT. LOCATION - NIGHT` },
        { id: `sb-${Date.now()}-2`, type: 'action', text: 'Describe the setting and quiet movement here.' },
      ],
      stylusNote: `Storyboard notes for Scene ${nextNumber}`,
    }
    updateState((prev) => ({
      ...prev,
      scenes: [...prev.scenes, created],
      selectedSceneId: created.id,
    }))
    notify(`Created ${created.numberLabel}`)
  }

  const updateScene = (updater: (scene: ScriptScene) => ScriptScene) => {
    updateState((prev) => ({
      ...prev,
      scenes: prev.scenes.map((s) => (s.id === activeScene.id ? updater(s) : s)),
    }))
  }

  const addScriptBlock = (type: ScriptBlockType) => {
    const defaults: Record<ScriptBlockType, string> = {
      scene: `Scene ${state.scenes.length} - EXT. NIGHT SKY - LATER`,
      action: 'A soft breeze stirs the curtains.',
      character: 'CHARACTER,',
      dialogue: 'Listen closely...',
      parenthetical: '(softly)',
    }
    updateScene((scene) => ({
      ...scene,
      blocks: [...scene.blocks, { id: `blk-${Date.now()}`, type, text: defaults[type] }],
    }))
    setActiveScriptTab(type)
  }

  // Lists handlers
  const handleNewList = () => {
    const nextNumber = state.lists.length + 1
    const created: WriteList = {
      id: `list-${Date.now()}`,
      numberLabel: `List ${nextNumber}`,
      title: `New Story List ${nextNumber}`,
      priority: 3,
      items: [{ id: `li-${Date.now()}`, text: 'First idea', done: false }],
      stylusNote: 'Quick brainstorm notes...',
    }
    updateState((prev) => ({
      ...prev,
      showArchivedLists: false,
      lists: [...prev.lists, created],
      selectedListId: created.id,
    }))
    notify(`Created ${created.numberLabel}`)
  }

  const updateList = (updater: (list: WriteList) => WriteList) => {
    updateState((prev) => ({
      ...prev,
      lists: prev.lists.map((l) => (l.id === activeList.id ? updater(l) : l)),
    }))
  }

  const handleAddListItem = () => {
    const trimmed = newListItemText.trim()
    if (!trimmed) return
    updateList((list) => ({
      ...list,
      items: [...list.items, { id: `li-${Date.now()}`, text: trimmed, done: false }],
    }))
    setNewListItemText('')
  }

  // Journal handlers
  const handleNewJournalEntry = () => {
    const today = new Date()
    const shortDate = today.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    const fullDate = today.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
    const created: JournalEntry = {
      id: `j-${Date.now()}`,
      shortDate,
      fullDate,
      title: 'New journal reflection',
      mood: 'Calm',
      content: '',
      prompt: JOURNAL_PROMPTS[state.journalEntries.length % JOURNAL_PROMPTS.length],
      weather: 'Sunny',
      stylusNote: 'Sketch or jot how today felt...',
    }
    updateState((prev) => ({
      ...prev,
      journalEntries: [created, ...prev.journalEntries],
      selectedJournalId: created.id,
    }))
    notify(`Created entry for ${shortDate}`)
  }

  const updateJournal = (updater: (entry: JournalEntry) => JournalEntry) => {
    updateState((prev) => ({
      ...prev,
      journalEntries: prev.journalEntries.map((j) => (j.id === activeJournal.id ? updater(j) : j)),
    }))
  }

  // Novel metrics
  const novelWordCount = countWords(activeChapter.content)
  const novelCharCount = activeChapter.content.length
  const novelReadMinutes = Math.max(1, Math.round(novelWordCount / 130))
  const novelGoalPercent = Math.min(100, Math.round((novelWordCount / state.novelTargetWords) * 100))

  // List metrics
  const listDoneCount = activeList.items.filter((i) => i.done).length
  const listTotalCount = activeList.items.length
  const listProgressPercent = listTotalCount ? Math.round((listDoneCount / listTotalCount) * 100) : 0

  const renderWeatherIcon = (weather: JournalWeather) => {
    if (weather === 'Rainy') return <CloudRain size={16} className="text-[#B8A9E6]" />
    if (weather === 'Cloudy') return <Cloud size={16} className="text-[#B8A9E6]" />
    if (weather === 'Starry') return <Moon size={16} className="text-[#B8A9E6]" />
    return <Sun size={16} className="text-[#B8A9E6]" />
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F0FF] text-[#4A3B7A]">
      {/* Brand Top Nav + 5 Write Mode Tabs (hidden in Stylus Focus Mode) */}
      {!stylusFocusMode && (
      <>
        <SiteNav
          active="write"
          maxWidthClass="max-w-[1600px]"
          rightSlot={
            onOpenSettings ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onOpenSettings}
                  aria-label="Settings"
                  title="Settings & Storage"
                  className="grid h-10 w-10 place-items-center rounded-xl text-[#6B5B9A] transition hover:bg-[#E6E0FF] hover:text-[#4A3B7A]"
                >
                  <Settings size={17} />
                </button>
                <button
                  type="button"
                  onClick={onOpenSettings}
                  aria-label="Profile"
                  title="Profile"
                  className="grid h-10 w-10 place-items-center rounded-full bg-[#E6E0FF] text-[#4A3B7A] transition hover:bg-[#E6E0FF]"
                >
                  <UserRound size={17} />
                </button>
              </div>
            ) : undefined
          }
        />

        <div className="border-b border-[#DDD5F7] bg-[#FFFFFF]/95 px-4 py-2.5 sm:px-6 lg:px-8">
          {!isWriter && (
            <div className="mx-auto mb-2.5 flex max-w-[1600px] flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#DDD5F7] bg-[#F3F0FF] px-4 py-2.5 text-xs font-semibold text-[#6B5B9A]">
              <span className="flex items-center gap-2">
                <Lock size={14} className="shrink-0 text-[#B8A9E6]" />
                HaVen Write (Stylus Notes, Novels, Poetry, Lists, Journal + Dictionary, Transcribe &amp; TTS) is locked in Free Reader mode.
              </span>
              <button
                type="button"
                onClick={() => setUnlockFeature('HaVen Write Studio')}
                className="inline-flex h-10 items-center justify-center rounded-xl bg-[#4A3B7A] px-4 text-xs font-bold text-[#FFFFFF] transition hover:bg-[#3A2D63]"
              >
                Unlock Writer Studio — $39 Founder
              </button>
            </div>
          )}

          <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3">
            <nav
              className="no-scrollbar flex w-full flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 lg:w-auto lg:overflow-visible lg:pb-0"
              aria-label="HaVen Write modes"
            >
              {WRITE_TABS.map(({ id, label, icon: Icon }) => {
                const active = state.activeTab === id
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      updateState((prev) => ({ ...prev, activeTab: id }), false)
                      if (id === 'stylus' && defaultStylusFocus && state.stylusNotes.length > 0) {
                        setStylusFocusMode(true)
                      } else if (id !== 'stylus') {
                        setStylusFocusMode(false)
                      }
                    }}
                    className={`inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3.5 text-xs font-bold transition ${
                      active
                        ? 'border-[#B8A9E6] bg-[#E6E0FF] text-[#4A3B7A]'
                        : 'border-transparent bg-transparent text-[#6B5B9A] hover:bg-[#E6E0FF] hover:text-[#4A3B7A]'
                    }`}
                  >
                    <Icon size={15} className={active ? 'text-[#B8A9E6]' : 'text-[#7E6DB0]'} />
                    {label}
                  </button>
                )
              })}
            </nav>

            {onBackToLibrary && (
              <button
                type="button"
                onClick={onBackToLibrary}
                className="hidden h-10 shrink-0 items-center gap-1.5 rounded-xl border border-[#C9BFEF] bg-[#FFFFFF] px-3.5 text-xs font-bold text-[#4A3B7A] transition hover:border-[#B8A9E6] hover:bg-[#E6E0FF]/50 lg:inline-flex"
              >
                <ArrowLeft size={14} />
                Library
              </button>
            )}
          </div>
        </div>
      </>
      )}

      {/* 3-COLUMN WORKSPACE (or Dedicated Stylus Notes Workspace) */}
      {state.activeTab === 'stylus' ? (
        <div className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 sm:px-6">
          <StylusNotesWorkspace
            notes={state.stylusNotes}
            selectedNoteId={state.selectedStylusNoteId}
            onSelectNote={(id) => updateState((prev) => ({ ...prev, selectedStylusNoteId: id }), false)}
            onCreateNote={handleCreateStylusNote}
            onUpdateNote={handleUpdateStylusNote}
            onDeleteNote={handleDeleteStylusNote}
            penColor={state.stylusColor}
            onPenColorChange={handlePenColorChange}
            highlighterColor={state.highlighterColor}
            onHighlighterColorChange={(highlighterColor) =>
              updateState((prev) => ({ ...prev, highlighterColor }), false)
            }
            tool={state.stylusTool}
            onToolChange={(stylusTool) => updateState((prev) => ({ ...prev, stylusTool }), false)}
            thickness={state.stylusThickness}
            onThicknessChange={(stylusThickness) =>
              updateState(
                (prev) => ({
                  ...prev,
                  stylusThickness,
                  stylusPressure: stylusThickness === 'thick' ? 'hard' : 'light',
                }),
                false
              )
            }
            palmRejection={state.palmRejection}
            isFocusMode={stylusFocusMode}
            onFocusModeChange={setStylusFocusMode}
            onSaveClick={() => notify('Stylus note saved')}
          />
        </div>
      ) : (
      <div className="mx-auto grid w-full max-w-[1600px] flex-1 gap-5 px-4 py-5 sm:px-6 lg:grid-cols-[245px_minmax(0,1fr)_315px] xl:grid-cols-[260px_minmax(0,1fr)_340px]">
        {/* LEFT COLUMN */}
        <aside className="flex min-w-0 flex-col rounded-2xl border border-[#DDD5F7] bg-[#FFFFFF] p-5 shadow-[0_6px_20px_rgba(74,59,122,0.05)]">
          {/* TAB 1: NOVELS LEFT */}
          {state.activeTab === 'novels' && (
            <>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-extrabold text-[#2a1a4a]">Chapters</h2>
                <button
                  type="button"
                  onClick={handleNewChapter}
                  aria-label="Add new chapter"
                  className="grid h-7 w-7 place-items-center rounded-lg bg-[#f2e8fc] text-[#6848c2] hover:bg-[#c9a7eb] hover:text-[#2a1a4a]"
                >
                  <Plus size={15} />
                </button>
              </div>
              <button
                type="button"
                onClick={handleNewChapter}
                className="mb-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#c9a7eb] bg-white px-3 py-2 text-xs font-extrabold text-[#6848c2] transition hover:bg-[#f6effd]"
              >
                <Plus size={14} />
                New Chapter
              </button>
              <div className="space-y-2">
                {state.chapters.map((chapter) => {
                  const selected = chapter.id === activeChapter.id
                  const words = countWords(chapter.content)
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      onClick={() => updateState((prev) => ({ ...prev, selectedChapterId: chapter.id }), false)}
                      className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition ${
                        selected
                          ? 'bg-[#c9a7eb] text-[#2a1a4a] shadow-[0_4px_12px_rgba(124,92,214,0.16)]'
                          : 'bg-white text-[#2a1a4a] hover:bg-[#f6effd]'
                      }`}
                    >
                      <FileText size={16} className="mt-0.5 shrink-0 text-[#5f42b5]" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-extrabold">{chapter.title}</p>
                        <p className={`text-[11px] font-bold ${selected ? 'text-[#3f2c63]' : 'text-[#8f7fa5]'}`}>
                          {chapter.id === 'ch-1' && chapter.statusLabel === 'Saved 2 min ago'
                            ? 'Saved 2 min ago'
                            : words === 0
                              ? `${chapter.statusLabel} • 0 words`
                              : `${words} words`}
                        </p>
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* Story Goals */}
              <div className="mt-auto pt-5">
                <div className="rounded-2xl border border-[#e6dcf2] bg-[#faf7fe] p-3.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-[#2a1a4a]">Story Goals</h3>
                    <Target size={16} className="text-[#7c5cd6]" />
                  </div>
                  <p className="mt-1.5 text-xs font-bold text-[#5a5566]">
                    Target {state.novelTargetWords} words
                  </p>
                  <p className="mt-1 text-xs font-extrabold text-[#6848c2]">
                    {novelWordCount}/{state.novelTargetWords} • {novelGoalPercent}%
                  </p>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#e6dcf2]">
                    <div
                      className="h-full rounded-full bg-[#c9a7eb] transition-all duration-300"
                      style={{ width: `${Math.max(4, novelGoalPercent)}%` }}
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          {/* TAB 2: POETRY LEFT */}
          {state.activeTab === 'poetry' && (
            <>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-extrabold text-[#2a1a4a]">Poems</h2>
                <button
                  type="button"
                  onClick={handleNewPoem}
                  aria-label="Add new poem"
                  className="grid h-7 w-7 place-items-center rounded-lg bg-[#f2e8fc] text-[#6848c2] hover:bg-[#c9a7eb]"
                >
                  <Plus size={15} />
                </button>
              </div>
              <div className="space-y-2">
                {state.poems.map((poem, idx) => {
                  const selected = poem.id === activePoem.id
                  return (
                    <button
                      key={poem.id}
                      type="button"
                      onClick={() => updateState((prev) => ({ ...prev, selectedPoemId: poem.id }), false)}
                      className={`flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-extrabold transition ${
                        selected
                          ? 'bg-[#c9a7eb] text-[#2a1a4a] shadow-[0_4px_12px_rgba(124,92,214,0.16)]'
                          : 'text-[#2a1a4a] hover:bg-[#f6effd]'
                      }`}
                    >
                      <FileText size={15} className="shrink-0 text-[#5f42b5]" />
                      <span className="truncate">{`Poem ${idx + 1} • ${poem.title}`}</span>
                      {selected && <Star size={13} className="ml-auto shrink-0 text-[#5f42b5]" />}
                    </button>
                  )
                })}
              </div>
              <button
                type="button"
                onClick={handleNewPoem}
                className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#c9a7eb] px-3 py-2.5 text-xs font-extrabold text-[#2a1a4a] transition hover:bg-[#b891e2]"
              >
                <Plus size={14} />
                New Poem
              </button>
            </>
          )}

          {/* TAB 3: SCREENWRITING LEFT */}
          {state.activeTab === 'screenwriting' && (
            <>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-extrabold text-[#2a1a4a]">Scenes</h2>
                <button
                  type="button"
                  onClick={handleNewScene}
                  aria-label="Add new scene"
                  className="grid h-7 w-7 place-items-center rounded-lg bg-[#f2e8fc] text-[#6848c2] hover:bg-[#c9a7eb]"
                >
                  <Plus size={15} />
                </button>
              </div>
              <div className="space-y-2">
                {state.scenes.map((scene) => {
                  const selected = scene.id === activeScene.id
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => updateState((prev) => ({ ...prev, selectedSceneId: scene.id }), false)}
                      className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition ${
                        selected
                          ? 'bg-[#c9a7eb] text-[#2a1a4a] shadow-[0_4px_12px_rgba(124,92,214,0.16)]'
                          : 'text-[#2a1a4a] hover:bg-[#f6effd]'
                      }`}
                    >
                      <Film size={15} className="mt-0.5 shrink-0 text-[#5f42b5]" />
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold">{scene.numberLabel}</p>
                        <p className={`truncate text-xs font-bold ${selected ? 'text-[#3f2c63]' : 'text-[#5a5566]'}`}>
                          {scene.title}
                        </p>
                      </div>
                    </button>
                  )
                })}
              </div>
              <button
                type="button"
                onClick={handleNewScene}
                className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#c9a7eb] px-3 py-2 text-xs font-extrabold text-[#6848c2] transition hover:bg-[#f6effd]"
              >
                <Plus size={14} />
                New Scene
              </button>
            </>
          )}

          {/* TAB 4: LISTS LEFT */}
          {state.activeTab === 'lists' && (
            <>
              <h2 className="mb-3 text-base font-extrabold text-[#2a1a4a]">Lists</h2>
              <button
                type="button"
                onClick={handleNewList}
                className="mb-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#c9a7eb] px-3 py-2.5 text-xs font-extrabold text-[#2a1a4a] transition hover:bg-[#b891e2]"
              >
                <Plus size={14} />
                New List
              </button>
              <div className="space-y-2">
                {visibleLists.length ? (
                  visibleLists.map((list) => {
                    const selected = list.id === activeList.id
                    return (
                      <button
                        key={list.id}
                        type="button"
                        onClick={() => updateState((prev) => ({ ...prev, selectedListId: list.id }), false)}
                        className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition ${
                          selected
                            ? 'bg-[#e6d6f7] text-[#2a1a4a]'
                            : 'text-[#2a1a4a] hover:bg-[#f6effd]'
                        }`}
                      >
                        <ListChecks size={16} className="mt-0.5 shrink-0 text-[#7c5cd6]" />
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold text-[#6848c2]">{list.numberLabel}</p>
                          <p className="truncate text-xs font-extrabold">{list.title}</p>
                        </div>
                      </button>
                    )
                  })
                ) : (
                  <p className="rounded-xl bg-[#faf7fe] p-3 text-xs font-semibold text-[#8f7fa5]">
                    No archived lists yet.
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() =>
                  updateState((prev) => ({ ...prev, showArchivedLists: !prev.showArchivedLists }), false)
                }
                className={`mt-auto flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-extrabold transition ${
                  state.showArchivedLists
                    ? 'bg-[#c9a7eb] text-[#2a1a4a]'
                    : 'text-[#6d6275] hover:bg-[#f6effd]'
                }`}
              >
                <Archive size={15} />
                {state.showArchivedLists ? 'Back to Active Lists' : 'Archived Lists'}
              </button>
            </>
          )}

          {/* TAB 5: JOURNAL LEFT */}
          {state.activeTab === 'journal' && (
            <>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="flex items-center gap-1.5 text-[16px] font-bold text-[#4A3B7A]">
                  <Calendar size={16} className="text-[#B8A9E6]" />
                  Journal entries
                </h2>
                <button
                  type="button"
                  onClick={handleNewJournalEntry}
                  aria-label="New journal entry"
                  className="grid h-8 w-8 place-items-center rounded-lg bg-[#E6E0FF] text-[#4A3B7A] transition hover:bg-[#E6E0FF]"
                >
                  <Plus size={15} />
                </button>
              </div>
              <button
                type="button"
                onClick={handleNewJournalEntry}
                className="mb-2 flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-[#4A3B7A] px-3 text-xs font-bold text-[#FFFFFF] transition hover:bg-[#3A2D63]"
              >
                <Plus size={14} />
                New Entry
              </button>
              <Link
                href={`/journal/studio?entry=${encodeURIComponent(activeJournal.id)}`}
                className="mb-3 flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-[#C9BFEF] bg-[#E6E0FF] px-3 text-xs font-bold text-[#4A3B7A] transition hover:bg-[#B8A9E6] hover:text-white"
              >
                <Sparkles size={14} />
                Open Journal Studio →
              </Link>
              <div className="no-scrollbar flex flex-nowrap gap-2.5 overflow-x-auto pb-1 lg:flex-col lg:gap-2 lg:overflow-visible lg:pb-0">
                {state.journalEntries.map((entry) => {
                  const selected = entry.id === activeJournal.id
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => updateState((prev) => ({ ...prev, selectedJournalId: entry.id }), false)}
                      className={`flex w-[215px] shrink-0 items-start gap-2.5 rounded-2xl border px-3.5 py-3 text-left transition lg:w-full ${
                        selected
                          ? 'border-[#DDD5F7] border-l-4 border-l-[#B8A9E6] bg-[#E6E0FF]/55 text-[#4A3B7A]'
                          : 'border-[#DDD5F7] bg-[#F3F0FF]/60 text-[#4A3B7A] hover:bg-[#E6E0FF]/60'
                      }`}
                    >
                      <span className="mt-0.5 shrink-0">{renderWeatherIcon(entry.weather)}</span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#4A3B7A]">{entry.shortDate}</p>
                        <p className="truncate text-xs font-medium text-[#6B5B9A]">{entry.title}</p>
                      </div>
                    </button>
                  )
                })}
              </div>
            </>
          )}
        </aside>

        {/* MIDDLE COLUMN — MAIN WRITING AREA */}
        <main className="flex min-w-0 flex-col rounded-2xl border border-[#DDD5F7] bg-[#FFFFFF] p-6 shadow-[0_6px_20px_rgba(74,59,122,0.05)]">
          {/* TAB 1: NOVELS MIDDLE */}
          {state.activeTab === 'novels' && (
            <div className="flex flex-1 flex-col">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateState((prev) => ({ ...prev, novelMode: 'type' }), false)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                    state.novelMode === 'type'
                      ? 'bg-[#c9a7eb] text-[#2a1a4a] shadow-[0_4px_12px_rgba(124,92,214,0.16)]'
                      : 'border border-[#e4dced] bg-[#faf7fe] text-[#5a5566] hover:bg-[#f2ecfa]'
                  }`}
                >
                  <Keyboard size={14} />
                  Type
                </button>
                <button
                  type="button"
                  onClick={() => updateState((prev) => ({ ...prev, novelMode: 'draw' }), false)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                    state.novelMode === 'draw'
                      ? 'bg-[#c9a7eb] text-[#2a1a4a] shadow-[0_4px_12px_rgba(124,92,214,0.16)]'
                      : 'border border-[#e4dced] bg-[#faf7fe] text-[#5a5566] hover:bg-[#f2ecfa]'
                  }`}
                >
                  <PenTool size={14} />
                  Draw with Stylus
                </button>
              </div>

              <div className="mt-3 inline-flex w-fit items-center gap-2 rounded-xl border border-[#e6dcf2] bg-[#faf7fe] px-3 py-1.5 text-xs font-bold text-[#5a5566]">
                <span>Words {novelWordCount}</span>
                <span>•</span>
                <span>Characters {novelCharCount}</span>
                <span>•</span>
                <span>∼{novelReadMinutes} min read</span>
              </div>

              {state.novelMode === 'type' ? (
                <>
                  <textarea
                    value={activeChapter.content}
                    onChange={(event) => updateNovelContent(event.target.value)}
                    placeholder="Start writing your chapter..."
                    style={{ fontSize: `${state.fontSize}px` }}
                    className="mt-4 min-h-[230px] w-full flex-1 resize-none rounded-2xl border border-[#eee5f7] bg-white p-4 font-semibold leading-relaxed text-[#2a1a4a] outline-none transition focus:border-[#c9a7eb] focus:ring-4 focus:ring-[#c9a7eb]/20"
                  />

                  {/* Cozy on-screen keyboard */}
                  <div className="mt-4 rounded-2xl border border-[#e9e0f4] bg-[#faf7fe] p-3">
                    <div className="space-y-1.5">
                      {KEYBOARD_ROWS.map((row, rowIdx) => (
                        <div key={rowIdx} className="flex justify-center gap-1">
                          {row.map((key) => {
                            const isWide = key === 'Shift' || key === 'Backspace'
                            const isActiveShift = key === 'Shift' && shiftOn
                            return (
                              <button
                                key={key}
                                type="button"
                                onClick={() => handleVirtualKey(key)}
                                className={`rounded-lg border px-2 py-2 text-xs font-extrabold transition active:scale-95 ${
                                  isActiveShift
                                    ? 'border-[#7c5cd6] bg-[#c9a7eb] text-[#2a1a4a]'
                                    : 'border-[#e0d4ee] bg-white text-[#2a1a4a] hover:bg-[#f2e8fc]'
                                } ${isWide ? 'px-3 text-[11px]' : 'min-w-[28px] flex-1 max-w-[44px]'}`}
                              >
                                {key}
                              </button>
                            )
                          })}
                        </div>
                      ))}
                      <div className="flex justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleVirtualKey('1')}
                          className="rounded-lg border border-[#e0d4ee] bg-white px-3 py-2 text-[11px] font-extrabold text-[#5a5566] hover:bg-[#f2e8fc]"
                        >
                          123
                        </button>
                        <button
                          type="button"
                          onClick={() => handleVirtualKey('Space')}
                          className="max-w-[240px] flex-1 rounded-lg border border-[#e0d4ee] bg-white py-2 text-xs font-extrabold text-[#2a1a4a] hover:bg-[#f2e8fc]"
                        >
                          Space
                        </button>
                        <button
                          type="button"
                          onClick={() => handleVirtualKey('.')}
                          className="rounded-lg border border-[#e0d4ee] bg-white px-3 py-2 text-xs font-extrabold text-[#2a1a4a] hover:bg-[#f2e8fc]"
                        >
                          .
                        </button>
                        <button
                          type="button"
                          onClick={() => handleVirtualKey('?')}
                          className="rounded-lg border border-[#e0d4ee] bg-white px-3 py-2 text-xs font-extrabold text-[#2a1a4a] hover:bg-[#f2e8fc]"
                        >
                          ?
                        </button>
                        <button
                          type="button"
                          onClick={() => handleVirtualKey('Return')}
                          className="rounded-lg border border-[#c9a7eb] bg-[#f2e8fc] px-3 py-2 text-[11px] font-extrabold text-[#2a1a4a] hover:bg-[#c9a7eb]"
                        >
                          Return
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="mt-4 flex flex-1 flex-col">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-xs font-bold text-[#6848c2]">
                      Handwrite or sketch directly on the page using your right-panel stylus settings.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        const ctx = mainCanvasRef.current?.getContext('2d')
                        if (mainCanvasRef.current && ctx) {
                          ctx.clearRect(0, 0, mainCanvasRef.current.width, mainCanvasRef.current.height)
                        }
                        updateState((prev) => ({
                          ...prev,
                          chapters: prev.chapters.map((c) =>
                            c.id === activeChapter.id ? { ...c, mainDrawingDataUrl: '' } : c
                          ),
                        }))
                      }}
                      className="rounded-lg border border-[#dfd2ef] px-2.5 py-1 text-xs font-bold text-[#6848c2] hover:bg-[#f6effd]"
                    >
                      Clear Page
                    </button>
                  </div>
                  <div className="relative min-h-[340px] flex-1 overflow-hidden rounded-2xl border border-[#c9a7eb] bg-[#fcfaff]">
                    <canvas
                      ref={mainCanvasRef}
                      width={760}
                      height={380}
                      onPointerDown={handleMainPointerDown}
                      onPointerMove={handleMainPointerMove}
                      onPointerUp={handleMainPointerUp}
                      onPointerCancel={handleMainPointerUp}
                      className="h-full w-full cursor-crosshair touch-none"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: POETRY MIDDLE */}
          {state.activeTab === 'poetry' && (
            <div className="flex flex-1 flex-col">
              <input
                value={activePoem.title}
                onChange={(event) => updatePoem((poem) => ({ ...poem, title: event.target.value }))}
                aria-label="Poem title"
                className="w-full bg-transparent text-2xl font-extrabold tracking-[-0.03em] text-[#2a1a4a] outline-none sm:text-3xl"
              />

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#c9a7eb] bg-[#f3ecfa] px-3 py-1.5 text-xs font-extrabold text-[#2a1a4a]">
                  Syllable Counter • {activePoem.targetSyllables} syllables per line
                </span>
                <div className="inline-flex flex-wrap items-center gap-1.5 rounded-xl bg-[#f7f3fc] px-3 py-1.5 text-xs font-bold text-[#5a5566]">
                  <Lightbulb size={13} className="text-[#7c5cd6]" />
                  {activePoem.rhymes.map((word, i) => (
                    <button
                      key={word}
                      type="button"
                      onClick={() => {
                        updatePoem((poem) => {
                          const next = [...poem.lines]
                          const last = next.length - 1
                          next[last] = next[last] ? `${next[last]} ${word}` : word
                          return { ...poem, lines: next }
                        })
                      }}
                      className="hover:text-[#6848c2]"
                      title={`Insert "${word}"`}
                    >
                      {word}
                      {i < activePoem.rhymes.length - 1 ? ' •' : ''}
                    </button>
                  ))}
                </div>
              </div>

              {/* Align Toolbar */}
              <div className="mt-4 flex items-center justify-between rounded-xl border border-[#ebe2f5] bg-[#f8f5fc] px-3 py-2">
                <span className="text-xs font-extrabold text-[#2a1a4a]">Align</span>
                <div className="flex items-center gap-1">
                  {(
                    [
                      { id: 'left', icon: AlignLeft, label: 'Align left' },
                      { id: 'center', icon: AlignCenter, label: 'Align center' },
                      { id: 'right', icon: AlignRight, label: 'Align right' },
                    ] as const
                  ).map(({ id, icon: Icon, label }) => (
                    <button
                      key={id}
                      type="button"
                      aria-label={label}
                      onClick={() => updatePoem((poem) => ({ ...poem, align: id }))}
                      className={`grid h-8 w-8 place-items-center rounded-lg transition ${
                        activePoem.align === id
                          ? 'bg-[#c9a7eb] text-[#2a1a4a]'
                          : 'text-[#6d6275] hover:bg-white'
                      }`}
                    >
                      <Icon size={15} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Poem lines with [8] syllable badge */}
              <div className="mt-5 space-y-2.5">
                {activePoem.lines.map((line, index) => {
                  const syllables = countLineSyllables(line)
                  return (
                    <div key={index} className="flex items-center gap-2">
                      <input
                        value={line}
                        onChange={(event) =>
                          updatePoem((poem) => ({
                            ...poem,
                            lines: poem.lines.map((item, i) => (i === index ? event.target.value : item)),
                          }))
                        }
                        onKeyDown={(event) => handlePoemLineKeyDown(event, index)}
                        placeholder="Write a poetic line..."
                        style={{ fontSize: `${state.fontSize}px`, textAlign: activePoem.align }}
                        className="min-w-0 flex-1 rounded-xl border border-transparent bg-transparent px-2 py-1.5 font-semibold text-[#2a1a4a] outline-none transition focus:border-[#c9a7eb] focus:bg-[#faf7fe]"
                      />
                      <span
                        className={`shrink-0 rounded-lg px-2 py-1 text-xs font-extrabold ${
                          syllables === activePoem.targetSyllables
                            ? 'bg-[#ede6f7] text-[#6848c2]'
                            : 'bg-[#f4f1f8] text-[#8f7fa5]'
                        }`}
                      >
                        [{syllables}]
                      </span>
                    </div>
                  )
                })}
                <button
                  type="button"
                  onClick={() => updatePoem((poem) => ({ ...poem, lines: [...poem.lines, ''] }))}
                  className="mt-2 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-extrabold text-[#7c5cd6] hover:bg-[#f4eefb]"
                >
                  <Plus size={13} />
                  Add line
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: SCREENWRITING MIDDLE */}
          {state.activeTab === 'screenwriting' && (
            <div className="flex flex-1 flex-col">
              {/* Element Tabs: Scene | Action | Character | Dialogue */}
              <div className="flex flex-wrap items-center gap-1.5">
                {SCRIPT_TABS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveScriptTab(item.id)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                      activeScriptTab === item.id
                        ? 'bg-[#c9a7eb] text-[#2a1a4a]'
                        : 'text-[#5a5566] hover:bg-[#f4eefb]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => addScriptBlock(activeScriptTab)}
                  className="ml-auto inline-flex items-center gap-1 rounded-xl border border-[#c9a7eb] px-3 py-1.5 text-xs font-extrabold text-[#6848c2] hover:bg-[#f4eefb]"
                >
                  <Plus size={13} />
                  Insert {SCRIPT_TABS.find((t) => t.id === activeScriptTab)?.label}
                </button>
              </div>

              {/* Toolbar: B I U */}
              <div className="mt-3 flex items-center gap-1.5 rounded-xl border border-[#e6dcf2] bg-white px-3 py-1.5">
                <button
                  type="button"
                  aria-label="Bold"
                  onClick={() => setScriptFormat((f) => ({ ...f, bold: !f.bold }))}
                  className={`grid h-8 w-8 place-items-center rounded-lg transition ${
                    scriptFormat.bold ? 'bg-[#c9a7eb] text-[#2a1a4a]' : 'text-[#2a1a4a] hover:bg-[#f4eefb]'
                  }`}
                >
                  <Bold size={15} />
                </button>
                <button
                  type="button"
                  aria-label="Italic"
                  onClick={() => setScriptFormat((f) => ({ ...f, italic: !f.italic }))}
                  className={`grid h-8 w-8 place-items-center rounded-lg transition ${
                    scriptFormat.italic ? 'bg-[#c9a7eb] text-[#2a1a4a]' : 'text-[#2a1a4a] hover:bg-[#f4eefb]'
                  }`}
                >
                  <Italic size={15} />
                </button>
                <button
                  type="button"
                  aria-label="Underline"
                  onClick={() => setScriptFormat((f) => ({ ...f, underline: !f.underline }))}
                  className={`grid h-8 w-8 place-items-center rounded-lg transition ${
                    scriptFormat.underline ? 'bg-[#c9a7eb] text-[#2a1a4a]' : 'text-[#2a1a4a] hover:bg-[#f4eefb]'
                  }`}
                >
                  <Underline size={15} />
                </button>
              </div>

              {/* Script Blocks */}
              <div
                className="mt-5 flex-1 space-y-3"
                style={{
                  fontSize: `${state.fontSize}px`,
                  fontWeight: scriptFormat.bold ? 800 : undefined,
                  fontStyle: scriptFormat.italic ? 'italic' : undefined,
                  textDecoration: scriptFormat.underline ? 'underline' : undefined,
                }}
              >
                {activeScene.blocks.map((block, idx) => (
                  <div key={block.id} className="group flex items-start gap-2">
                    <textarea
                      value={block.text}
                      rows={block.type === 'action' ? 3 : 1}
                      onFocus={() =>
                        setActiveScriptTab(block.type === 'parenthetical' ? 'dialogue' : block.type)
                      }
                      onKeyDown={(event) => {
                        if (event.key === 'Tab' && block.type === 'character') {
                          event.preventDefault()
                          addScriptBlock('dialogue')
                        }
                      }}
                      onChange={(event) =>
                        updateScene((scene) => ({
                          ...scene,
                          blocks: scene.blocks.map((b) =>
                            b.id === block.id ? { ...b, text: event.target.value } : b
                          ),
                        }))
                      }
                      className={`w-full resize-none rounded-xl border border-transparent bg-transparent px-2 py-1 text-[#2a1a4a] outline-none transition focus:border-[#c9a7eb] focus:bg-[#faf7fe] ${
                        block.type === 'scene'
                          ? 'text-lg font-extrabold uppercase tracking-tight'
                          : block.type === 'character'
                            ? 'font-extrabold uppercase tracking-wide'
                            : block.type === 'dialogue'
                              ? 'font-bold'
                              : block.type === 'parenthetical'
                                ? 'italic text-[#5a5566]'
                                : 'font-semibold leading-relaxed text-[#3c3444]'
                      }`}
                    />
                    {idx > 0 && (
                      <button
                        type="button"
                        aria-label="Delete block"
                        onClick={() =>
                          updateScene((scene) => ({
                            ...scene,
                            blocks: scene.blocks.filter((b) => b.id !== block.id),
                          }))
                        }
                        className="mt-1 rounded-lg p-1 text-[#b4a6c7] opacity-0 transition hover:bg-[#f4eefb] hover:text-[#6848c2] group-hover:opacity-100"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Character Cue Helper Tip */}
              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#c9a7eb] bg-[#f3ecfa] p-3.5 text-xs font-bold text-[#2a1a4a]">
                <Lightbulb size={18} className="mt-0.5 shrink-0 text-[#7c5cd6]" />
                <p>
                  <span className="font-extrabold">Character Cue Helper Tip:</span> Use parentheticals sparingly
                  to convey tone. Press Tab to switch to Dialogue.
                </p>
              </div>
            </div>
          )}

          {/* TAB 4: LISTS MIDDLE */}
          {state.activeTab === 'lists' && (
            <div className="flex flex-1 flex-col">
              <div className="flex items-start justify-between gap-2">
                <input
                  value={activeList.title}
                  onChange={(event) => updateList((list) => ({ ...list, title: event.target.value }))}
                  aria-label="List title"
                  className="min-w-0 flex-1 bg-transparent text-2xl font-extrabold tracking-[-0.03em] text-[#2a1a4a] outline-none sm:text-3xl"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateList((list) => ({ ...list, archived: !list.archived }))
                  }
                  className="shrink-0 rounded-xl border border-[#e4dced] px-2.5 py-1.5 text-[11px] font-extrabold text-[#6848c2] hover:bg-[#f4eefb]"
                >
                  {activeList.archived ? 'Restore' : 'Archive'}
                </button>
              </div>

              {/* Priority stars */}
              <div className="mt-4">
                <p className="text-xs font-extrabold text-[#5a5566]">Priority</p>
                <div className="mt-1.5 flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((starValue) => {
                    const filled = starValue <= activeList.priority
                    return (
                      <button
                        key={starValue}
                        type="button"
                        aria-label={`Set priority ${starValue} of 5`}
                        onClick={() => updateList((list) => ({ ...list, priority: starValue }))}
                        className="transition hover:scale-110"
                      >
                        <Star
                          size={20}
                          className={filled ? 'fill-[#c9a7eb] text-[#7c5cd6]' : 'text-[#d4c7e3]'}
                        />
                      </button>
                    )
                  })}
                  <span className="ml-2 text-xs font-extrabold text-[#2a1a4a]">
                    {activeList.priority} of 5 stars
                  </span>
                </div>
              </div>

              {/* Progress */}
              <div className="mt-4">
                <p className="text-xs font-extrabold text-[#5a5566]">Progress</p>
                <p className="mt-1 text-sm font-extrabold text-[#2a1a4a]">
                  {listDoneCount} of {listTotalCount} done • {listProgressPercent}%
                </p>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#e9e0f4]">
                  <div
                    className="h-full rounded-full bg-[#c9a7eb] transition-all duration-300"
                    style={{ width: `${listProgressPercent}%` }}
                  />
                </div>
              </div>

              {/* Checkboxes */}
              <div className="mt-5 space-y-2.5" style={{ fontSize: `${state.fontSize}px` }}>
                {activeList.items.map((item) => (
                  <label
                    key={item.id}
                    className="group flex cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 transition hover:bg-[#faf7fe]"
                  >
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={item.done}
                      onClick={() =>
                        updateList((list) => ({
                          ...list,
                          items: list.items.map((row) =>
                            row.id === item.id ? { ...row, done: !row.done } : row
                          ),
                        }))
                      }
                      className={`grid h-6 w-6 shrink-0 place-items-center rounded-lg border transition ${
                        item.done
                          ? 'border-[#7c5cd6] bg-[#c9a7eb] text-[#2a1a4a]'
                          : 'border-[#d4c7e3] bg-white'
                      }`}
                    >
                      {item.done && <Check size={14} strokeWidth={2.5} />}
                    </button>
                    <span
                      className={`flex-1 font-bold ${
                        item.done ? 'text-[#8f7fa5] line-through' : 'text-[#2a1a4a]'
                      }`}
                    >
                      {item.text}
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove ${item.text}`}
                      onClick={() =>
                        updateList((list) => ({
                          ...list,
                          items: list.items.filter((row) => row.id !== item.id),
                        }))
                      }
                      className="rounded-lg p-1 text-[#b4a6c7] opacity-0 transition hover:bg-[#f2e8fc] hover:text-[#6848c2] group-hover:opacity-100"
                    >
                      <Trash2 size={14} />
                    </button>
                  </label>
                ))}
              </div>

              {/* + Add Item */}
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#dfd2ef] bg-white px-3 py-2 focus-within:border-[#7c5cd6]">
                <Plus size={16} className="shrink-0 text-[#7c5cd6]" />
                <input
                  value={newListItemText}
                  onChange={(event) => setNewListItemText(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault()
                      handleAddListItem()
                    }
                  }}
                  placeholder="Add Item"
                  className="min-w-0 flex-1 bg-transparent text-sm font-bold text-[#2a1a4a] outline-none placeholder:text-[#8f7fa5]"
                />
                {newListItemText.trim() && (
                  <button
                    type="button"
                    onClick={handleAddListItem}
                    className="rounded-lg bg-[#c9a7eb] px-2.5 py-1 text-xs font-extrabold text-[#2a1a4a]"
                  >
                    Add
                  </button>
                )}
              </div>

              {/* Tip */}
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#f3ecfa] px-3 py-2 text-xs font-bold text-[#5a5566]">
                <Lightbulb size={14} className="shrink-0 text-[#7c5cd6]" />
                <span>Tip: Press Enter to quickly add another item.</span>
              </div>
            </div>
          )}

          {/* TAB 5: JOURNAL MIDDLE */}
          {state.activeTab === 'journal' && (
            <div className="flex flex-1 flex-col">
              {state.journalLocked ? (
                <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[#c9a7eb] bg-[#faf7fe] p-8 text-center">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#ede6f7] text-[#5f42b5]">
                    <Lock size={26} />
                  </span>
                  <h2 className="mt-4 text-xl font-extrabold text-[#2a1a4a]">Journal Privately Locked</h2>
                  <p className="mt-1 max-w-sm text-sm font-semibold text-[#8f7fa5]">
                    Your personal entries are tucked safely away. Unlock whenever you’re ready to write.
                  </p>
                  <button
                    type="button"
                    onClick={() => updateState((prev) => ({ ...prev, journalLocked: false }), false)}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#5f42b5] px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#4c3296]"
                  >
                    <Unlock size={15} />
                    Unlock Journal
                  </button>
                </div>
              ) : (
                <>
                  <p className="text-xs font-semibold text-[#7E6DB0]">Date</p>
                  <input
                    value={activeJournal.fullDate}
                    onChange={(event) => updateJournal((entry) => ({ ...entry, fullDate: event.target.value }))}
                    aria-label="Journal date"
                    className="font-serif-brand mt-0.5 w-full min-w-0 bg-transparent text-[24px] font-bold tracking-[-0.02em] text-[#4A3B7A] outline-none"
                  />

                  {/* Mood */}
                  <div className="mt-4">
                    <p className="text-xs font-semibold text-[#7E6DB0]">Mood</p>
                    <div className="no-scrollbar mt-2 flex flex-nowrap gap-2 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
                      {JOURNAL_MOODS.map(({ mood, icon: Icon }) => {
                        const selected = activeJournal.mood === mood
                        return (
                          <button
                            key={mood}
                            type="button"
                            onClick={() => updateJournal((entry) => ({ ...entry, mood }))}
                            className={`inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3.5 text-xs font-bold transition ${
                              selected
                                ? 'border-[#B8A9E6] bg-[#E6E0FF] text-[#4A3B7A]'
                                : 'border-[#DDD5F7] bg-[#F3F0FF] text-[#6B5B9A] hover:border-[#B8A9E6]'
                            }`}
                          >
                            <Icon size={14} />
                            {mood}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Title */}
                  <div className="mt-4">
                    <p className="text-xs font-semibold text-[#7E6DB0]">Title</p>
                    <input
                      value={activeJournal.title}
                      onChange={(event) => updateJournal((entry) => ({ ...entry, title: event.target.value }))}
                      aria-label="Journal title"
                      className="mt-1 w-full bg-transparent text-[18px] font-bold text-[#4A3B7A] outline-none"
                    />
                  </div>

                  {/* Entry */}
                  <div className="mt-3 flex flex-1 flex-col">
                    <p className="text-xs font-semibold text-[#7E6DB0]">Entry</p>
                    <textarea
                      value={activeJournal.content}
                      onChange={(event) => updateJournal((entry) => ({ ...entry, content: event.target.value }))}
                      placeholder="Write freely about your day..."
                      style={{ fontSize: `${state.fontSize}px` }}
                      className="mt-1.5 min-h-[190px] w-full flex-1 resize-none rounded-2xl border border-[#DDD5F7] bg-[#F3F0FF] p-4 font-medium leading-relaxed text-[#4A3B7A] outline-none focus:border-[#B8A9E6]"
                    />
                  </div>

                  {/* Prompt + Weather */}
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => {
                        const nextIdx = (JOURNAL_PROMPTS.indexOf(activeJournal.prompt) + 1) % JOURNAL_PROMPTS.length
                        updateJournal((entry) => ({ ...entry, prompt: JOURNAL_PROMPTS[nextIdx] }))
                      }}
                      className="rounded-2xl border border-[#DDD5F7] bg-[#F3F0FF] p-4 text-left transition hover:border-[#B8A9E6]"
                      title="Click for another prompt"
                    >
                      <p className="text-[11px] font-semibold text-[#7E6DB0]">Prompt</p>
                      <p className="mt-0.5 text-sm font-bold text-[#4A3B7A]">{activeJournal.prompt}</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const nextIdx = (WEATHER_ORDER.indexOf(activeJournal.weather) + 1) % WEATHER_ORDER.length
                        updateJournal((entry) => ({ ...entry, weather: WEATHER_ORDER[nextIdx] }))
                      }}
                      className="rounded-2xl border border-[#DDD5F7] bg-[#F3F0FF] p-4 text-left transition hover:border-[#B8A9E6]"
                      title="Click to change weather"
                    >
                      <p className="text-[11px] font-semibold text-[#7E6DB0]">Weather</p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-sm font-bold text-[#4A3B7A]">
                        {renderWeatherIcon(activeJournal.weather)}
                        {activeJournal.weather}
                      </p>
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </main>

        {/* RIGHT COLUMN — STYLUS NOTE + TOOLS (EVERY TAB) */}
        <StylusPanel
          tab={state.activeTab}
          noteText={currentStylusNote}
          onNoteChange={handleStylusNoteChange}
          sketchDataUrl={currentSketchUrl}
          onSketchChange={handleSketchChange}
          color={state.stylusColor}
          onColorChange={handlePenColorChange}
          highlighterColor={state.highlighterColor}
          onHighlighterColorChange={(highlighterColor) =>
            updateState((prev) => ({ ...prev, highlighterColor }), false)
          }
          tool={state.stylusTool}
          onToolChange={(stylusTool) => updateState((prev) => ({ ...prev, stylusTool }), false)}
          thickness={state.stylusThickness}
          onThicknessChange={(stylusThickness) =>
            updateState(
              (prev) => ({
                ...prev,
                stylusThickness,
                stylusPressure: stylusThickness === 'thick' ? 'hard' : 'light',
              }),
              false
            )
          }
          pressure={state.stylusPressure}
          onPressureChange={(stylusPressure) => updateState((prev) => ({ ...prev, stylusPressure }), false)}
          palmRejection={state.palmRejection}
          onPalmRejectionChange={(palmRejection) => updateState((prev) => ({ ...prev, palmRejection }), false)}
          fontSize={state.fontSize}
          onFontSizeChange={(fontSize) => updateState((prev) => ({ ...prev, fontSize }), false)}
          onOpenFocusMode={handleOpenStylusFocusFromPanel}
          isSpeaking={isSpeaking}
          onToggleSpeak={handleToggleSpeak}
          onTranslate={() => notify('Translate ready — select a passage to translate')}
          onTranscribe={() => notify('Voice transcription active')}
          onDictionaryLookup={(word) => notify(`Looked up "${word.trim() || 'word'}" in Dictionary`)}
          onInsertTranscript={(spoken) => {
            const text = spoken.trim()
            if (!text) return
            updateState((prev) => {
              if (prev.activeTab === 'novels') {
                return {
                  ...prev,
                  chapters: prev.chapters.map((c) =>
                    c.id === activeChapter.id
                      ? {
                          ...c,
                          content: c.content ? `${c.content.trimEnd()} ${text}` : text,
                          statusLabel: 'Saved just now',
                        }
                      : c
                  ),
                }
              }
              if (prev.activeTab === 'poetry') {
                const linesToAdd = text.split(/\n+/).map((l) => l.trim()).filter(Boolean)
                return {
                  ...prev,
                  poems: prev.poems.map((p) =>
                    p.id === activePoem.id ? { ...p, lines: [...p.lines, ...linesToAdd] } : p
                  ),
                }
              }
              if (prev.activeTab === 'screenwriting') {
                return {
                  ...prev,
                  scenes: prev.scenes.map((s) =>
                    s.id === activeScene.id
                      ? {
                          ...s,
                          blocks: [...s.blocks, { id: `blk-${Date.now()}`, type: 'action', text }],
                        }
                      : s
                  ),
                }
              }
              if (prev.activeTab === 'lists') {
                return {
                  ...prev,
                  lists: prev.lists.map((l) =>
                    l.id === activeList.id
                      ? { ...l, items: [...l.items, { id: `li-${Date.now()}`, text, done: false }] }
                      : l
                  ),
                }
              }
              return {
                ...prev,
                journalEntries: prev.journalEntries.map((j) =>
                  j.id === activeJournal.id
                    ? { ...j, content: j.content ? `${j.content.trimEnd()} ${text}` : text }
                    : j
                ),
              }
            })
            notify('Inserted transcript into your story')
          }}
          isWriter={isWriter}
          onRequestUnlock={(feature) => setUnlockFeature(feature)}
        />
      </div>
      )}

      {/* BOTTOM BAR (hidden in Stylus Focus Mode) */}
      {!stylusFocusMode && (
      <footer className="sticky bottom-0 z-20 border-t border-[#DDD5F7] bg-[#F3F0FF]/95 px-4 py-3 backdrop-blur-md sm:px-6">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#4A3B7A]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#B8A9E6]" aria-hidden="true" />
            <span>Auto-save On</span>
            <span className="text-[#C9BFEF]">•</span>
            <span className="font-semibold text-[#6B5B9A]">Last saved {state.lastSavedLabel}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#C9BFEF] bg-[#FFFFFF] px-4 text-xs font-bold text-[#4A3B7A] transition hover:border-[#B8A9E6] hover:bg-[#E6E0FF]/50"
            >
              <Download size={14} />
              Export
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#B8A9E6] bg-[#E6E0FF] px-4 text-xs font-bold text-[#4A3B7A] transition hover:bg-[#EFE0E3]"
            >
              <Share2 size={14} />
              Share
            </button>
            {state.activeTab === 'journal' && (
              <button
                type="button"
                onClick={() => {
                  const nextLocked = !state.journalLocked
                  updateState((prev) => ({ ...prev, journalLocked: nextLocked }), false)
                  notify(nextLocked ? 'Journal privately locked' : 'Journal unlocked')
                }}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#4A3B7A] px-4 text-xs font-bold text-[#FFFFFF] transition hover:bg-[#3A2D63]"
              >
                {state.journalLocked ? <Unlock size={14} /> : <Lock size={14} />}
                Private Lock
              </button>
            )}
          </div>
        </div>
      </footer>
      )}

      {!stylusFocusMode && localToast && (
        <div className="toast">
          <Check size={16} />
          {localToast}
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
