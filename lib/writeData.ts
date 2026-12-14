export type WriteTab = 'stylus' | 'novels' | 'poetry' | 'screenwriting' | 'lists' | 'journal'

export type StylusColor =
  | '#DDD6FE'
  | '#FBCFE8'
  | '#FED7AA'
  | '#FEF9C3'
  | '#D1FAE5'
  | '#E0F2FE'
  | '#1F2937'
  | '#9CA3AF'

export type StylusTool = 'pen' | 'highlighter' | 'eraser'
export type StylusThickness = 'thin' | 'medium' | 'thick'
export type StylusPressure = 'light' | 'hard'

export const DEFAULT_STYLUS_PEN_COLOR: StylusColor = '#1F2937'
export const DEFAULT_STYLUS_HIGHLIGHTER_COLOR: StylusColor = '#FEF9C3'
export const STYLUS_PEN_COLOR_KEY = 'haven_stylus_penColor'
export const STYLUS_DEFAULT_FOCUS_KEY = 'haven_stylus_default_focus'

export const STYLUS_COLORS: { name: string; value: StylusColor; isDark?: boolean }[] = [
  { name: 'Lavender', value: '#DDD6FE' },
  { name: 'Blush', value: '#FBCFE8' },
  { name: 'Peach', value: '#FED7AA' },
  { name: 'Butter', value: '#FEF9C3' },
  { name: 'Mint', value: '#D1FAE5' },
  { name: 'Sky', value: '#E0F2FE' },
  { name: 'Black', value: '#1F2937', isDark: true },
  { name: 'Grey', value: '#9CA3AF' },
]

const VALID_STYLUS_COLORS = new Set<string>(STYLUS_COLORS.map((c) => c.value))

export function isValidStylusColor(value: unknown): value is StylusColor {
  return typeof value === 'string' && VALID_STYLUS_COLORS.has(value)
}

export function loadSavedStylusPenColor(): StylusColor {
  if (typeof window === 'undefined') return DEFAULT_STYLUS_PEN_COLOR
  try {
    const raw = window.localStorage.getItem(STYLUS_PEN_COLOR_KEY)
    if (isValidStylusColor(raw)) return raw
  } catch {
    // ignore storage errors
  }
  return DEFAULT_STYLUS_PEN_COLOR
}

export function saveStylusPenColor(color: StylusColor): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STYLUS_PEN_COLOR_KEY, color)
  } catch {
    // ignore storage errors
  }
}

export function loadStylusDefaultFocus(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(STYLUS_DEFAULT_FOCUS_KEY) === 'true'
  } catch {
    return false
  }
}

export function saveStylusDefaultFocus(enabled: boolean): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STYLUS_DEFAULT_FOCUS_KEY, String(enabled))
  } catch {
    // ignore storage errors
  }
}

export type StylusNoteItem = {
  id: string
  title: string
  body: string
  drawingDataUrl?: string
  updatedAt: string
  isSeed?: boolean
}

export type NovelChapter = {
  id: string
  title: string
  statusLabel: string
  content: string
  stylusNote: string
  sketchDataUrl?: string
  mainDrawingDataUrl?: string
}

export type PoemItem = {
  id: string
  listLabel: string
  title: string
  lines: string[]
  align: 'left' | 'center' | 'right'
  targetSyllables: number
  rhymes: string[]
  stylusNote: string
  sketchDataUrl?: string
}

export type ScriptBlockType = 'scene' | 'action' | 'character' | 'dialogue' | 'parenthetical'

export type ScriptBlock = {
  id: string
  type: ScriptBlockType
  text: string
}

export type ScriptScene = {
  id: string
  numberLabel: string
  title: string
  blocks: ScriptBlock[]
  stylusNote: string
  sketchDataUrl?: string
}

export type ChecklistRow = {
  id: string
  text: string
  done: boolean
}

export type WriteList = {
  id: string
  numberLabel: string
  title: string
  priority: number
  items: ChecklistRow[]
  archived?: boolean
  stylusNote: string
  sketchDataUrl?: string
}

export type JournalMood = 'Happy' | 'Calm' | 'Excited' | 'Sad'
export type JournalWeather = 'Sunny' | 'Cloudy' | 'Rainy' | 'Starry'

export type JournalEntry = {
  id: string
  shortDate: string
  fullDate: string
  title: string
  mood: JournalMood
  content: string
  prompt: string
  weather: JournalWeather
  stylusNote: string
  sketchDataUrl?: string
}

export type HaVenWriteState = {
  activeTab: WriteTab
  lastSavedLabel: string
  fontSize: number
  stylusColor: StylusColor
  highlighterColor: StylusColor
  stylusTool: StylusTool
  stylusThickness: StylusThickness
  stylusPressure: StylusPressure
  palmRejection: boolean
  stylusNotes: StylusNoteItem[]
  selectedStylusNoteId: string | null
  novelMode: 'type' | 'draw'
  novelTargetWords: number
  selectedChapterId: string
  chapters: NovelChapter[]
  selectedPoemId: string
  poems: PoemItem[]
  selectedSceneId: string
  scenes: ScriptScene[]
  selectedListId: string
  showArchivedLists: boolean
  lists: WriteList[]
  selectedJournalId: string
  journalLocked: boolean
  journalEntries: JournalEntry[]
}

export const WRITE_STORAGE_KEY = 'haven-write-state-v1'

const PLACEHOLDER_PATTERN = /\bpip\b|pip\s+examples?|words\s+words|\blorem\b|example\s+note/i

export function isPlaceholderWriteText(text: string | undefined | null): boolean {
  if (!text) return false
  const trimmed = text.trim()
  if (!trimmed) return false
  if (/^test$/i.test(trimmed)) return true
  return PLACEHOLDER_PATTERN.test(trimmed)
}

export function sanitizeStylusNotes(notes: unknown): StylusNoteItem[] {
  if (!Array.isArray(notes)) return []
  return notes.filter((item): item is StylusNoteItem => {
    if (!item || typeof item !== 'object') return false
    const candidate = item as Partial<StylusNoteItem>
    if (candidate.isSeed === true) return false
    if (isPlaceholderWriteText(candidate.title)) return false
    if (isPlaceholderWriteText(candidate.body)) return false
    return typeof candidate.id === 'string' && candidate.id.length > 0
  })
}

function cleanSeedStylusNote(note: string | undefined): string {
  if (!note) return ''
  if (isPlaceholderWriteText(note)) return ''
  const legacyDefaults = [
    'Make line 3 rhyme with night - light / bright',
    'Keep the rhythm calm like raindrops on a window.',
    'Try pairing starlight with lantern light.',
    'Wide establishing shot of Willowbrook glowing at dusk.',
    'Slow motion sparkle trail as the star drifts closer.',
    'Add: Star has a secret map!',
    'Keep expressions soft and round.',
    'Check local art shop on Friday.',
    'I drew a brave cloud today!',
    'Rainy afternoons make the best writing weather.',
    'Keep sketching before writing each evening!',
  ]
  if (legacyDefaults.includes(note.trim())) return ''
  return note
}

export const INITIAL_WRITE_STATE: HaVenWriteState = {
  activeTab: 'stylus',
  lastSavedLabel: 'Just now',
  fontSize: 16,
  stylusColor: DEFAULT_STYLUS_PEN_COLOR,
  highlighterColor: DEFAULT_STYLUS_HIGHLIGHTER_COLOR,
  stylusTool: 'pen',
  stylusThickness: 'medium',
  stylusPressure: 'light',
  palmRejection: true,
  stylusNotes: [],
  selectedStylusNoteId: null,
  novelMode: 'type',
  novelTargetWords: 500,
  selectedChapterId: 'ch-1',
  chapters: [
    {
      id: 'ch-1',
      title: 'I Scream — Chapter 1',
      statusLabel: 'Draft',
      content: 'The room held its breath. The old man did not move. The fly landed on the Bible, and the Bible stopped turning.',
      stylusNote: '',
    },
    {
      id: 'ch-2',
      title: 'Chapter 2',
      statusLabel: 'Draft',
      content: '',
      stylusNote: '',
    },
  ],
  selectedPoemId: 'poem-1',
  poems: [
    {
      id: 'poem-1',
      listLabel: 'Poem 1 • Beyond Words',
      title: 'Beyond Words — New Poem',
      align: 'left',
      targetSyllables: 8,
      rhymes: ['light', 'night', 'bright'],
      lines: [
        'I walked where you walked,',
        'and the ground remembered.',
      ],
      stylusNote: '',
    },
  ],
  selectedSceneId: 'scene-1',
  scenes: [
    {
      id: 'scene-1',
      numberLabel: 'Scene 1',
      title: 'Cottage Room - Night',
      blocks: [
        { id: 'b-1', type: 'scene', text: 'Scene 1 - Cottage Room - Night' },
        {
          id: 'b-2',
          type: 'action',
          text: 'The room holds its breath. Zaelin stands in the doorway. The old man does not move.',
        },
      ],
      stylusNote: '',
    },
  ],
  selectedListId: 'list-1',
  showArchivedLists: false,
  lists: [
    {
      id: 'list-1',
      numberLabel: 'List 1',
      title: 'My Story Ideas',
      priority: 3,
      items: [
        { id: 'li-1', text: 'Draft next poem for Beyond Words', done: false },
        { id: 'li-2', text: 'Outline Chapter FOUR of I Scream', done: false },
      ],
      stylusNote: '',
    },
  ],
  selectedJournalId: 'j-1',
  journalLocked: false,
  journalEntries: [
    {
      id: 'j-1',
      shortDate: 'Today',
      fullDate: 'Today',
      title: 'Writing Reflections',
      mood: 'Calm',
      content: '',
      prompt: 'What made you smile today?',
      weather: 'Sunny',
      stylusNote: '',
    },
  ],
}

export function countWords(text: string): number {
  const trimmed = text.trim()
  if (!trimmed) return 0
  return trimmed.split(/\s+/).length
}

export function countSyllablesInWord(word: string): number {
  const cleaned = word.toLowerCase().replace(/[^a-z]/g, '')
  if (!cleaned) return 0
  if (cleaned.length <= 3) return 1

  const overrides: Record<string, number> = {
    quiet: 2,
    guardian: 3,
    moonlit: 2,
    footstep: 2,
    starlight: 2,
    velvet: 2,
    silver: 2,
    shadow: 2,
    shadows: 2,
    whispers: 2,
    follows: 2,
    dancing: 2,
    distant: 2,
    until: 2,
    alight: 2,
    away: 2,
  }
  if (overrides[cleaned]) return overrides[cleaned]

  const trimmed = cleaned.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '')
  const groups = trimmed.match(/[aeiouy]{1,2}/g)
  return Math.max(1, groups ? groups.length : 1)
}

export function countLineSyllables(line: string): number {
  const words = line.trim().split(/\s+/).filter(Boolean)
  return words.reduce((sum, word) => sum + countSyllablesInWord(word), 0)
}

export function formatSavedTime(date: Date): string {
  return date
    .toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })
    .toLowerCase()
}

export function loadWriteState(): HaVenWriteState {
  if (typeof window === 'undefined') return INITIAL_WRITE_STATE
  try {
    const savedPen = loadSavedStylusPenColor()
    const raw = window.localStorage.getItem(WRITE_STORAGE_KEY)
    if (!raw) {
      return {
        ...INITIAL_WRITE_STATE,
        stylusColor: savedPen,
      }
    }
    const parsed = JSON.parse(raw) as Partial<HaVenWriteState>

    // Preserve real user notes; strip any seed / Pip / "words words" / lorem placeholders
    const cleanedStylusNotes = sanitizeStylusNotes(parsed.stylusNotes)
    const selectedStylusNoteId =
      parsed.selectedStylusNoteId && cleanedStylusNotes.some((n) => n.id === parsed.selectedStylusNoteId)
        ? parsed.selectedStylusNoteId
        : cleanedStylusNotes[0]?.id ?? null

    const cleanedChapters =
      Array.isArray(parsed.chapters) && parsed.chapters.length
        ? parsed.chapters.map((ch) => ({
            ...ch,
            content: isPlaceholderWriteText(ch.content) ? '' : ch.content,
            stylusNote: cleanSeedStylusNote(ch.stylusNote),
          }))
        : INITIAL_WRITE_STATE.chapters

    const cleanedPoems =
      Array.isArray(parsed.poems) && parsed.poems.length
        ? parsed.poems.map((p) => ({
            ...p,
            stylusNote: cleanSeedStylusNote(p.stylusNote),
          }))
        : INITIAL_WRITE_STATE.poems

    const cleanedScenes =
      Array.isArray(parsed.scenes) && parsed.scenes.length
        ? parsed.scenes.map((s) => ({
            ...s,
            blocks: Array.isArray(s.blocks)
              ? s.blocks.filter((b) => !isPlaceholderWriteText(b.text))
              : [],
            stylusNote: cleanSeedStylusNote(s.stylusNote),
          }))
        : INITIAL_WRITE_STATE.scenes

    const cleanedLists =
      Array.isArray(parsed.lists) && parsed.lists.length
        ? parsed.lists.map((l) => ({
            ...l,
            items: Array.isArray(l.items)
              ? l.items.filter((i) => !isPlaceholderWriteText(i.text))
              : [],
            stylusNote: cleanSeedStylusNote(l.stylusNote),
          }))
        : INITIAL_WRITE_STATE.lists

    const cleanedJournals =
      Array.isArray(parsed.journalEntries) && parsed.journalEntries.length
        ? parsed.journalEntries.map((j) => ({
            ...j,
            content: isPlaceholderWriteText(j.content) ? '' : j.content,
            stylusNote: cleanSeedStylusNote(j.stylusNote),
          }))
        : INITIAL_WRITE_STATE.journalEntries

    const resolvedColor: StylusColor = isValidStylusColor(savedPen)
      ? savedPen
      : isValidStylusColor(parsed.stylusColor)
        ? parsed.stylusColor
        : DEFAULT_STYLUS_PEN_COLOR

    const resolvedHighlighter: StylusColor = isValidStylusColor(parsed.highlighterColor)
      ? parsed.highlighterColor
      : DEFAULT_STYLUS_HIGHLIGHTER_COLOR

    const resolvedThickness: StylusThickness =
      parsed.stylusThickness === 'thin' ||
      parsed.stylusThickness === 'medium' ||
      parsed.stylusThickness === 'thick'
        ? parsed.stylusThickness
        : 'medium'

    return {
      ...INITIAL_WRITE_STATE,
      ...parsed,
      stylusColor: resolvedColor,
      highlighterColor: resolvedHighlighter,
      stylusThickness: resolvedThickness,
      stylusNotes: cleanedStylusNotes,
      selectedStylusNoteId,
      chapters: cleanedChapters,
      poems: cleanedPoems,
      scenes: cleanedScenes,
      lists: cleanedLists,
      journalEntries: cleanedJournals,
    }
  } catch {
    return INITIAL_WRITE_STATE
  }
}
