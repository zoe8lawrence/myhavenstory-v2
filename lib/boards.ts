import { BEYOND_WORDS_CHAPTER_TITLES, I_SCREAM_CHAPTER_TITLES } from '@/lib/books'

export const BOARDS_STORAGE_KEY = 'haven-boards'

export type BoardCardType =
  | 'Character'
  | 'Place'
  | 'Plot'
  | 'Scene'
  | 'Poem / Line'
  | 'Image / Mood'

export const CARD_COLORS = {
  lavender: {
    bg: '#F8F6FF',
    border: '#B8A9E6',
    topBar: '#B8A9E6',
    pillBg: '#E6E0FF',
    buttonBg: '#E6E0FF',
    dot: '#B8A9E6',
    text: '#4A3B7A',
  },
  blush: {
    bg: '#F3F0FF',
    border: '#9E8DE0',
    topBar: '#9E8DE0',
    pillBg: '#DDD6FE',
    buttonBg: '#DDD6FE',
    dot: '#9E8DE0',
    text: '#3B2C6E',
  },
  peach: {
    bg: '#FFF6EE',
    border: '#FFDAB9',
    topBar: '#F5B885',
    pillBg: '#FFDAB9',
    buttonBg: '#FFDAB9',
    dot: '#F5B885',
    text: '#6B3410',
  },
  butter: {
    bg: '#FEFCE8',
    border: '#FDE68A',
    topBar: '#F5D061',
    pillBg: '#FEF08A',
    buttonBg: '#FEF08A',
    dot: '#F5D061',
    text: '#6B4610',
  },
  mint: {
    bg: '#F0FDF4',
    border: '#86EFAC',
    topBar: '#6EE7B7',
    pillBg: '#D1FAE5',
    buttonBg: '#D1FAE5',
    dot: '#6EE7B7',
    text: '#14532D',
  },
  sky: {
    bg: '#F0F9FF',
    border: '#7DD3FC',
    topBar: '#7DD3FC',
    pillBg: '#E0F2FE',
    buttonBg: '#E0F2FE',
    dot: '#7DD3FC',
    text: '#0C4A6E',
  },
  grey: {
    bg: '#F8FAFC',
    border: '#CBD5E1',
    topBar: '#94A3B8',
    pillBg: '#E2E8F0',
    buttonBg: '#E2E8F0',
    dot: '#94A3B8',
    text: '#334155',
  },
} as const

export type BoardCardColor = keyof typeof CARD_COLORS

export function normalizeCardColor(color: string | undefined | null): BoardCardColor {
  switch (color) {
    case 'purple':
    case 'lavender':
      return 'lavender'
    case 'red':
    case 'blush':
      return 'blush'
    case 'peach':
      return 'peach'
    case 'yellow':
    case 'butter':
      return 'butter'
    case 'green':
    case 'mint':
      return 'mint'
    case 'blue':
    case 'sky':
      return 'sky'
    case 'grey':
      return 'grey'
    default:
      return 'lavender'
  }
}

export type BoardCardSize = 'small' | 'medium' | 'large'

export type BoardCoverColor = 'lavender' | 'dark-red' | 'midnight' | 'sage' | 'gold' | 'slate'

export type StrokeThickness = 'thin' | 'medium' | 'thick'

export type BoardStroke = {
  id: string
  points: { x: number; y: number }[]
  color: string
  thickness: StrokeThickness
}

export type StickyColor = 'yellow' | 'pink' | 'green' | 'blue'

export type BoardSticky = {
  id: string
  text: string
  color: StickyColor
  x: number
  y: number
}

export type TextBoxSize = 'small' | 'medium' | 'large'

export type TextBoxColor = 'black' | 'purple' | 'red'

export type BoardTextBox = {
  id: string
  text: string
  size: TextBoxSize
  color: TextBoxColor
  x: number
  y: number
}

export type BoardCardComment = {
  id: string
  authorName: string
  authorInitials: string
  authorColor: string
  text: string
  createdAt: string
  replyTo?: string
  hearts: number
  heartedByMe?: boolean
}

export type BoardBuddy = {
  id: string
  name: string
  initials: string
  color: string
  role?: string
}

export const DEFAULT_BOARD_BUDDIES: BoardBuddy[] = [
  { id: 'buddy-zoe', name: 'Zoe', initials: 'ZL', color: '#4A3B7A', role: 'Author' },
  { id: 'buddy-sarah', name: 'Sarah', initials: 'SA', color: '#7A68B8', role: 'Writing Buddy' },
  { id: 'buddy-maya', name: 'Maya', initials: 'MA', color: '#63519E', role: 'Beta Reader' },
  { id: 'buddy-leo', name: 'Leo', initials: 'LE', color: '#8A79C7', role: 'Editor' },
]

export type BoardCard = {
  id: string
  type: BoardCardType
  title: string
  notes: string
  color: BoardCardColor
  linkedBookId: string
  linkedChapter: string
  createdAt: string
  x: number
  y: number
  size: BoardCardSize
  collapsed: boolean
  imageData?: string
  isTemplate?: boolean
  comments?: BoardCardComment[]
}

export type StoryTemplate = {
  id: string
  emoji: string
  label: string
  hint?: string
  defaultTitle: string
  type: BoardCardType
  color: BoardCardColor
  notes: string
}

export const STORY_TEMPLATES: StoryTemplate[] = [
  {
    id: 'new-character',
    emoji: '👤',
    label: 'New Character',
    defaultTitle: 'New Character — [Click to rename]',
    type: 'Character',
    color: 'lavender',
    notes: [
      'Name:',
      'Age:',
      'What do they want most?',
      'What are they afraid of?',
      'What secret are they hiding?',
      'What do they look like when they are scared?',
      'First line they would say:',
    ].join('\n'),
  },
  {
    id: 'new-place',
    emoji: '📍',
    label: 'New Place',
    defaultTitle: 'New Place — [Click to rename]',
    type: 'Place',
    color: 'sky',
    notes: [
      'Place name:',
      'What does it smell like?',
      'What does it sound like?',
      'Who is afraid of this place?',
      'What happened here before?',
      'What does it look like at night?',
    ].join('\n'),
  },
  {
    id: 'plot-twist',
    emoji: '🌀',
    label: 'Plot Twist',
    defaultTitle: 'Plot Twist — [Click to rename]',
    type: 'Plot',
    color: 'blush',
    notes: [
      'What does the reader think is happening?',
      'What is REALLY happening?',
      'When should the twist be revealed?',
      'What clue did we leave earlier?',
    ].join('\n'),
  },
  {
    id: 'poem-starter',
    emoji: '💔',
    label: 'Poem Starter',
    hint: 'Beyond Words',
    defaultTitle: 'Poem Starter — [Click to rename]',
    type: 'Poem / Line',
    color: 'butter',
    notes: [
      'First line:',
      'Image / feeling:',
      'What does it smell / sound like?',
      'Last line I want reader to remember:',
    ].join('\n'),
  },
  {
    id: 'new-monster',
    emoji: '👹',
    label: 'New Monster / Villain',
    hint: 'I Scream',
    defaultTitle: 'New Monster / Villain — [Click to rename]',
    type: 'Character',
    color: 'peach',
    notes: [
      'Name / What do people call it?',
      'What does it want?',
      'What is it afraid of?',
      'How does it move / sound?',
      'What happens when it enters a room?',
      'Does it speak? What does it say?',
    ].join('\n'),
  },
]

export function buildReaderUrl(params: {
  bookId: string
  chapter?: string
  boardId?: string
  cardTitle?: string
}): string {
  const search = new URLSearchParams()
  search.set('read', params.bookId)
  if (params.chapter) search.set('chapter', params.chapter)
  if (params.boardId) search.set('fromBoard', params.boardId)
  if (params.cardTitle) search.set('card', params.cardTitle)
  return `/?${search.toString()}`
}

export function getBoardHrefForBook(bookId: string): string {
  if (bookId === 'my-poetry') return '/boards/beyond-words-board'
  if (bookId === 'i-scream-novel' || bookId === 'i-scream') return '/boards/i-scream-board'
  return '/boards'
}

export type BoardLink = {
  id: string
  fromCardId: string
  toCardId: string
}

export type IdeaBoard = {
  id: string
  title: string
  description: string
  coverColor: BoardCoverColor
  cards: BoardCard[]
  links: BoardLink[]
  drawings: BoardStroke[]
  stickies: BoardSticky[]
  texts: BoardTextBox[]
  buddies?: BoardBuddy[]
  linksInitialized?: boolean
  v4Initialized?: boolean
  v5ColorsInitialized?: boolean
  createdAt: string
}

export const BOARD_CARD_SIZES: { id: BoardCardSize; label: string; width: number }[] = [
  { id: 'small', label: 'Small', width: 220 },
  { id: 'medium', label: 'Medium', width: 280 },
  { id: 'large', label: 'Large', width: 360 },
]

export function getCardWidth(size?: BoardCardSize): number {
  if (size === 'small') return 220
  if (size === 'large') return 360
  return 280
}

export const DRAW_COLORS: { id: string; label: string; hex: string }[] = [
  { id: 'slate', label: 'Charcoal', hex: '#374151' },
  { id: 'deep-purple', label: 'Deep Purple', hex: '#4A3B7A' },
  { id: 'lavender', label: 'Lavender', hex: '#B8A9E6' },
  { id: 'peach', label: 'Peach', hex: '#F59E6C' },
  { id: 'mint', label: 'Mint', hex: '#4FB885' },
  { id: 'sky', label: 'Sky', hex: '#5BA9E0' },
]

export const DRAW_THICKNESSES: { id: StrokeThickness; label: string; width: number }[] = [
  { id: 'thin', label: 'Thin', width: 2.5 },
  { id: 'medium', label: 'Medium', width: 5 },
  { id: 'thick', label: 'Thick', width: 9 },
]

export function getStrokeWidth(thickness: StrokeThickness): number {
  if (thickness === 'thin') return 2.5
  if (thickness === 'thick') return 9
  return 5
}

export const STICKY_COLORS: {
  id: StickyColor
  label: string
  bgHex: string
  borderHex: string
  headerHex: string
  dotHex: string
  dotClass: string
}[] = [
  {
    id: 'yellow',
    label: 'Butter',
    bgHex: '#FEF9C3',
    borderHex: '#FDE68A',
    headerHex: '#FDF2A8',
    dotHex: '#FDE68A',
    dotClass: 'bg-[#FDE68A]',
  },
  {
    id: 'pink',
    label: 'Lavender',
    bgHex: '#F3F0FF',
    borderHex: '#B8A9E6',
    headerHex: '#E6E0FF',
    dotHex: '#B8A9E6',
    dotClass: 'bg-[#B8A9E6]',
  },
  {
    id: 'green',
    label: 'Mint',
    bgHex: '#DCFCE7',
    borderHex: '#86EFAC',
    headerHex: '#C6F6D5',
    dotHex: '#86EFAC',
    dotClass: 'bg-[#86EFAC]',
  },
  {
    id: 'blue',
    label: 'Sky',
    bgHex: '#E0F2FE',
    borderHex: '#7DD3FC',
    headerHex: '#CBE9FC',
    dotHex: '#7DD3FC',
    dotClass: 'bg-[#7DD3FC]',
  },
]

export function getStickyColorConfig(color: StickyColor) {
  return STICKY_COLORS.find((c) => c.id === color) ?? STICKY_COLORS[0]
}

export const TEXT_BOX_SIZES: { id: TextBoxSize; label: string; fontSize: number; className: string }[] = [
  { id: 'small', label: 'Small', fontSize: 16, className: 'text-base' },
  { id: 'medium', label: 'Medium', fontSize: 24, className: 'text-2xl' },
  { id: 'large', label: 'Large', fontSize: 34, className: 'text-[34px] leading-tight' },
]

export function getTextBoxSizeConfig(size: TextBoxSize) {
  return TEXT_BOX_SIZES.find((s) => s.id === size) ?? TEXT_BOX_SIZES[1]
}

export const TEXT_BOX_COLORS: { id: TextBoxColor; label: string; hex: string; dotClass: string }[] = [
  { id: 'black', label: 'Black', hex: '#1f1a2b', dotClass: 'bg-[#1f1a2b]' },
  { id: 'purple', label: 'Purple', hex: '#6848c2', dotClass: 'bg-[#6848c2]' },
  { id: 'red', label: 'Red', hex: '#c73448', dotClass: 'bg-[#c73448]' },
]

export function getTextBoxColorConfig(color: TextBoxColor) {
  return TEXT_BOX_COLORS.find((c) => c.id === color) ?? TEXT_BOX_COLORS[0]
}

export const BOARD_CARD_TYPES: BoardCardType[] = [
  'Character',
  'Place',
  'Plot',
  'Scene',
  'Poem / Line',
  'Image / Mood',
]

export const BOARD_CARD_COLORS: {
  id: BoardCardColor
  label: string
  bg: string
  border: string
  topBar: string
  pillBg: string
  buttonBg: string
  dot: string
  text: string
  bgHex: string
  borderHex: string
  accentHex: string
  badgeBgHex: string
  badgeTextHex: string
}[] = [
  {
    id: 'lavender',
    label: 'Lavender',
    ...CARD_COLORS.lavender,
    bgHex: CARD_COLORS.lavender.bg,
    borderHex: CARD_COLORS.lavender.border,
    accentHex: CARD_COLORS.lavender.dot,
    badgeBgHex: CARD_COLORS.lavender.pillBg,
    badgeTextHex: CARD_COLORS.lavender.text,
  },
  {
    id: 'blush',
    label: 'Iris',
    ...CARD_COLORS.blush,
    bgHex: CARD_COLORS.blush.bg,
    borderHex: CARD_COLORS.blush.border,
    accentHex: CARD_COLORS.blush.dot,
    badgeBgHex: CARD_COLORS.blush.pillBg,
    badgeTextHex: CARD_COLORS.blush.text,
  },
  {
    id: 'peach',
    label: 'Peach',
    ...CARD_COLORS.peach,
    bgHex: CARD_COLORS.peach.bg,
    borderHex: CARD_COLORS.peach.border,
    accentHex: CARD_COLORS.peach.dot,
    badgeBgHex: CARD_COLORS.peach.pillBg,
    badgeTextHex: CARD_COLORS.peach.text,
  },
  {
    id: 'butter',
    label: 'Butter',
    ...CARD_COLORS.butter,
    bgHex: CARD_COLORS.butter.bg,
    borderHex: CARD_COLORS.butter.border,
    accentHex: CARD_COLORS.butter.dot,
    badgeBgHex: CARD_COLORS.butter.pillBg,
    badgeTextHex: CARD_COLORS.butter.text,
  },
  {
    id: 'mint',
    label: 'Mint',
    ...CARD_COLORS.mint,
    bgHex: CARD_COLORS.mint.bg,
    borderHex: CARD_COLORS.mint.border,
    accentHex: CARD_COLORS.mint.dot,
    badgeBgHex: CARD_COLORS.mint.pillBg,
    badgeTextHex: CARD_COLORS.mint.text,
  },
  {
    id: 'sky',
    label: 'Sky',
    ...CARD_COLORS.sky,
    bgHex: CARD_COLORS.sky.bg,
    borderHex: CARD_COLORS.sky.border,
    accentHex: CARD_COLORS.sky.dot,
    badgeBgHex: CARD_COLORS.sky.pillBg,
    badgeTextHex: CARD_COLORS.sky.text,
  },
  {
    id: 'grey',
    label: 'Grey',
    ...CARD_COLORS.grey,
    bgHex: CARD_COLORS.grey.bg,
    borderHex: CARD_COLORS.grey.border,
    accentHex: CARD_COLORS.grey.dot,
    badgeBgHex: CARD_COLORS.grey.pillBg,
    badgeTextHex: CARD_COLORS.grey.text,
  },
]

export const BOARD_COVER_COLORS: {
  id: BoardCoverColor
  label: string
  gradient: string
  dot: string
}[] = [
  {
    id: 'lavender',
    label: 'Purple / Lavender',
    gradient: 'linear-gradient(135deg, #6f54b8 0%, #a986e5 55%, #dfcbfa 100%)',
    dot: 'bg-[#9d7ae0]',
  },
  {
    id: 'dark-red',
    label: 'Dark Red / Black',
    gradient: 'linear-gradient(135deg, #14090d 0%, #58121f 58%, #962234 100%)',
    dot: 'bg-[#7a1828]',
  },
  {
    id: 'midnight',
    label: 'Midnight Blue',
    gradient: 'linear-gradient(135deg, #182342 0%, #34528a 60%, #7aa1d6 100%)',
    dot: 'bg-[#34528a]',
  },
  {
    id: 'sage',
    label: 'Forest Sage',
    gradient: 'linear-gradient(135deg, #21443a 0%, #4b7d6a 60%, #a7ceb9 100%)',
    dot: 'bg-[#4b7d6a]',
  },
  {
    id: 'gold',
    label: 'Warm Amber',
    gradient: 'linear-gradient(135deg, #5d4017 0%, #a9772c 60%, #e6c67e 100%)',
    dot: 'bg-[#b38032]',
  },
  {
    id: 'slate',
    label: 'Charcoal Slate',
    gradient: 'linear-gradient(135deg, #1e1d26 0%, #454354 60%, #8c899e 100%)',
    dot: 'bg-[#454354]',
  },
]

export type LinkableBookOption = {
  id: string
  label: string
  chapters: string[]
}

export const BOARD_LINKABLE_BOOKS: LinkableBookOption[] = [
  {
    id: 'i-scream-novel',
    label: 'I Scream — Novel Sample',
    chapters: I_SCREAM_CHAPTER_TITLES.map((name) => `Chapter ${name}`),
  },
  {
    id: 'my-poetry',
    label: 'Beyond Words — Sample',
    chapters: BEYOND_WORDS_CHAPTER_TITLES,
  },
]

export function getLinkedBookOption(bookId: string): LinkableBookOption | undefined {
  return BOARD_LINKABLE_BOOKS.find((b) => b.id === bookId)
}

export function getCardColorConfig(color: string | undefined | null) {
  const normalized = normalizeCardColor(color)
  return BOARD_CARD_COLORS.find((c) => c.id === normalized) ?? BOARD_CARD_COLORS[0]
}

export function getBoardCoverGradient(coverColor: BoardCoverColor): string {
  return (BOARD_COVER_COLORS.find((c) => c.id === coverColor) ?? BOARD_COVER_COLORS[0]).gradient
}

export const I_SCREAM_STARTER_POSITIONS: Record<string, { x: number; y: number }> = {
  'is-card-zaelin': { x: 40, y: 40 },
  'is-card-old-man': { x: 40, y: 340 },
  'is-card-cottage-room': { x: 420, y: 180 },
  'is-card-prologue-ch1': { x: 800, y: 180 },
}

export const STARTER_BOARDS: IdeaBoard[] = [
  {
    id: 'beyond-words-board',
    title: 'Beyond Words — Ideas',
    description: 'Mood, poems, lines, and images for my poetry collection.',
    coverColor: 'lavender',
    createdAt: '2026-01-15T10:00:00.000Z',
    linksInitialized: true,
    links: [],
    drawings: [],
    stickies: [],
    texts: [],
    cards: [
      {
        id: 'bw-card-footprint',
        type: 'Poem / Line',
        title: 'Footprint',
        notes: 'I walked where you walked, and the ground remembered.',
        color: 'lavender',
        linkedBookId: 'my-poetry',
        linkedChapter: 'Footprint',
        createdAt: '2026-01-15T10:05:00.000Z',
        x: 40,
        y: 40,
        size: 'medium',
        collapsed: false,
      },
      {
        id: 'bw-card-garlic',
        type: 'Poem / Line',
        title: 'Garlic',
        notes: 'You said it would keep the monsters away, but it was never the monsters I was afraid of.',
        color: 'peach',
        linkedBookId: 'my-poetry',
        linkedChapter: 'Garlic',
        createdAt: '2026-01-15T10:10:00.000Z',
        x: 380,
        y: 40,
        size: 'medium',
        collapsed: false,
      },
      {
        id: 'bw-card-fiasco',
        type: 'Poem / Line',
        title: 'Fiasco Flesh Parade',
        notes: 'Idea: parade, flesh, noise — what is the parade really about?',
        color: 'sky',
        linkedBookId: 'my-poetry',
        linkedChapter: 'Fiasco Flesh Parade',
        createdAt: '2026-01-15T10:15:00.000Z',
        x: 720,
        y: 40,
        size: 'medium',
        collapsed: false,
      },
    ],
  },
  {
    id: 'i-scream-board',
    title: 'I Scream — Ideas',
    description: 'Characters, places, and plot for my horror novel.',
    coverColor: 'dark-red',
    createdAt: '2026-01-16T10:00:00.000Z',
    linksInitialized: true,
    v4Initialized: true,
    drawings: [],
    stickies: [],
    texts: [],
    links: [
      {
        id: 'is-link-zaelin-cottage',
        fromCardId: 'is-card-zaelin',
        toCardId: 'is-card-cottage-room',
      },
      {
        id: 'is-link-oldman-cottage',
        fromCardId: 'is-card-old-man',
        toCardId: 'is-card-cottage-room',
      },
      {
        id: 'is-link-cottage-prologue',
        fromCardId: 'is-card-cottage-room',
        toCardId: 'is-card-prologue-ch1',
      },
    ],
    cards: [
      {
        id: 'is-card-zaelin',
        type: 'Character',
        title: 'Zaelin',
        notes: '12 years old. Trafficked. Stands in doorway. The room holds its breath around him.',
        color: 'blush',
        linkedBookId: 'i-scream-novel',
        linkedChapter: 'Chapter ONE',
        createdAt: '2026-01-16T10:05:00.000Z',
        x: 40,
        y: 40,
        size: 'medium',
        collapsed: false,
      },
      {
        id: 'is-card-old-man',
        type: 'Character',
        title: 'Old Man',
        notes: 'Does not move. Fly lands on Bible. Bible stops turning.',
        color: 'grey',
        linkedBookId: 'i-scream-novel',
        linkedChapter: '',
        createdAt: '2026-01-16T10:10:00.000Z',
        x: 40,
        y: 340,
        size: 'medium',
        collapsed: false,
      },
      {
        id: 'is-card-cottage-room',
        type: 'Place',
        title: 'Cottage Room',
        notes: 'Small room. Bible on table. Doorway. Night. It holds its breath.',
        color: 'sky',
        linkedBookId: 'i-scream-novel',
        linkedChapter: '',
        createdAt: '2026-01-16T10:15:00.000Z',
        x: 420,
        y: 180,
        size: 'medium',
        collapsed: false,
      },
      {
        id: 'is-card-prologue-ch1',
        type: 'Plot',
        title: 'Prologue → Chapter ONE',
        notes: 'Prologue: The room held its breath. Chapter ONE: Zaelin enters. What happens next?',
        color: 'lavender',
        linkedBookId: 'i-scream-novel',
        linkedChapter: 'Chapter ONE',
        createdAt: '2026-01-16T10:20:00.000Z',
        x: 800,
        y: 180,
        size: 'medium',
        collapsed: false,
      },
    ],
  },
]

function buildIScreamStarterLinks(cards: BoardCard[]): BoardLink[] {
  const findCard = (id: string, titleMatches: string[]) =>
    cards.find(
      (c) =>
        c.id === id ||
        titleMatches.some((match) => c.title.trim().toLowerCase().includes(match))
    )

  const zaelin = findCard('is-card-zaelin', ['zaelin', 'zaalin'])
  const oldMan = findCard('is-card-old-man', ['old man'])
  const cottage = findCard('is-card-cottage-room', ['cottage room'])
  const prologue = findCard('is-card-prologue-ch1', ['prologue'])

  const links: BoardLink[] = []
  if (zaelin && cottage) {
    links.push({
      id: 'is-link-zaelin-cottage',
      fromCardId: zaelin.id,
      toCardId: cottage.id,
    })
  }
  if (oldMan && cottage) {
    links.push({
      id: 'is-link-oldman-cottage',
      fromCardId: oldMan.id,
      toCardId: cottage.id,
    })
  }
  if (cottage && prologue) {
    links.push({
      id: 'is-link-cottage-prologue',
      fromCardId: cottage.id,
      toCardId: prologue.id,
    })
  }
  return links
}

function defaultCardPosition(boardId: string, cardId: string, index: number): { x: number; y: number } {
  if (boardId === 'i-scream-board' && I_SCREAM_STARTER_POSITIONS[cardId]) {
    return I_SCREAM_STARTER_POSITIONS[cardId]
  }
  const col = index % 3
  const row = Math.floor(index / 3)
  return {
    x: 20 + col * 340,
    y: 20 + row * 320,
  }
}

type RawCard = Partial<Omit<BoardCard, 'color'>> & {
  id: string
  type: BoardCardType
  title: string
  notes: string
  color?: string
  linkedBookId: string
  linkedChapter: string
  createdAt: string
}

type RawBoard = Omit<IdeaBoard, 'cards' | 'links' | 'drawings' | 'stickies' | 'texts'> & {
  cards?: RawCard[]
  links?: BoardLink[]
  drawings?: BoardStroke[]
  stickies?: BoardSticky[]
  texts?: BoardTextBox[]
}

export function dedupeBoardCards(cards: BoardCard[]): { cards: BoardCard[]; removed: boolean } {
  const seenIds = new Set<string>()
  const seenImages = new Set<string>()
  let seenBlenderCard = false
  let removed = false
  const result: BoardCard[] = []

  for (const card of cards) {
    if (!card || seenIds.has(card.id)) {
      removed = true
      continue
    }
    const normalizedImage = typeof card.imageData === 'string' ? card.imageData.trim() : ''
    if (normalizedImage && seenImages.has(normalizedImage)) {
      removed = true
      continue
    }
    const isBlenderCard = (card.title ?? '').toLowerCase().includes('zoefirstblender')
    if (isBlenderCard && seenBlenderCard) {
      removed = true
      continue
    }

    seenIds.add(card.id)
    if (normalizedImage) seenImages.add(normalizedImage)
    if (isBlenderCard) seenBlenderCard = true
    result.push(card)
  }

  return { cards: result, removed }
}

function migrateBoards(rawBoards: RawBoard[]): { boards: IdeaBoard[]; changed: boolean } {
  let changed = false

  const migrated: IdeaBoard[] = rawBoards.map((rawBoard) => {
    const rawCards = Array.isArray(rawBoard.cards) ? rawBoard.cards : []
    const mappedCards: BoardCard[] = rawCards.map((rawCard, index) => {
      const hasCoords =
        typeof rawCard.x === 'number' &&
        Number.isFinite(rawCard.x) &&
        typeof rawCard.y === 'number' &&
        Number.isFinite(rawCard.y)
      const fallbackPos = defaultCardPosition(rawBoard.id, rawCard.id, index)
      const size: BoardCardSize =
        rawCard.size === 'small' || rawCard.size === 'medium' || rawCard.size === 'large'
          ? rawCard.size
          : 'medium'
      const collapsed = typeof rawCard.collapsed === 'boolean' ? rawCard.collapsed : false
      const normalizedColor = normalizeCardColor(rawCard.color)

      if (
        !hasCoords ||
        rawCard.size !== size ||
        typeof rawCard.collapsed !== 'boolean' ||
        rawCard.color !== normalizedColor
      ) {
        changed = true
      }

      return {
        ...rawCard,
        color: normalizedColor,
        x: hasCoords ? (rawCard.x as number) : fallbackPos.x,
        y: hasCoords ? (rawCard.y as number) : fallbackPos.y,
        size,
        collapsed,
      }
    })

    const deduped = dedupeBoardCards(mappedCards)
    const cards = deduped.cards
    if (deduped.removed) {
      changed = true
    }

    const cardIds = new Set(cards.map((c) => c.id))
    let links: BoardLink[]
    let linksInitialized = rawBoard.linksInitialized

    if (Array.isArray(rawBoard.links)) {
      const seenPairs = new Set<string>()
      links = rawBoard.links.filter((link) => {
        if (
          !link ||
          !cardIds.has(link.fromCardId) ||
          !cardIds.has(link.toCardId) ||
          link.fromCardId === link.toCardId
        ) {
          changed = true
          return false
        }
        const key = `${link.fromCardId}->${link.toCardId}`
        if (seenPairs.has(key)) {
          changed = true
          return false
        }
        seenPairs.add(key)
        return true
      })
      if (!linksInitialized) {
        if (rawBoard.id === 'i-scream-board' && links.length === 0) {
          links = buildIScreamStarterLinks(cards)
        }
        linksInitialized = true
        changed = true
      }
    } else {
      links = rawBoard.id === 'i-scream-board' ? buildIScreamStarterLinks(cards) : []
      linksInitialized = true
      changed = true
    }

    const drawings = Array.isArray(rawBoard.drawings) ? rawBoard.drawings : []
    const stickies = Array.isArray(rawBoard.stickies) ? rawBoard.stickies : []
    const texts = Array.isArray(rawBoard.texts) ? rawBoard.texts : []
    let v4Initialized = rawBoard.v4Initialized

    if (!v4Initialized) {
      if (rawBoard.id === 'i-scream-board') {
        for (const card of cards) {
          if (card.id === 'is-card-zaelin' && card.linkedBookId === 'i-scream-novel' && !card.linkedChapter) {
            card.linkedChapter = 'Chapter ONE'
          }
        }
      }
      v4Initialized = true
      changed = true
    }

    let v5ColorsInitialized = rawBoard.v5ColorsInitialized
    if (!v5ColorsInitialized) {
      if (rawBoard.id === 'beyond-words-board') {
        for (const card of cards) {
          if (card.id === 'bw-card-garlic' && card.color === 'butter') {
            card.color = 'peach'
          }
          if (card.id === 'bw-card-fiasco' && card.color === 'blush') {
            card.color = 'sky'
          }
        }
      }
      v5ColorsInitialized = true
      changed = true
    }

    const buddies =
      Array.isArray(rawBoard.buddies) && rawBoard.buddies.length > 0
        ? rawBoard.buddies
        : DEFAULT_BOARD_BUDDIES

    if (!Array.isArray(rawBoard.drawings) || !Array.isArray(rawBoard.stickies) || !Array.isArray(rawBoard.texts)) {
      changed = true
    }

    return {
      ...rawBoard,
      cards,
      links,
      drawings,
      stickies,
      texts,
      buddies,
      linksInitialized,
      v4Initialized,
      v5ColorsInitialized,
    }
  })

  return { boards: migrated, changed }
}

export function loadBoards(): IdeaBoard[] {
  if (typeof window === 'undefined') {
    return STARTER_BOARDS
  }
  try {
    const raw = window.localStorage.getItem(BOARDS_STORAGE_KEY)
    if (raw === null) {
      window.localStorage.setItem(BOARDS_STORAGE_KEY, JSON.stringify(STARTER_BOARDS))
      return STARTER_BOARDS
    }
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      const { boards, changed } = migrateBoards(parsed as RawBoard[])
      if (changed) {
        window.localStorage.setItem(BOARDS_STORAGE_KEY, JSON.stringify(boards))
      }
      return boards
    }
  } catch {
    // Fall back to starter boards without crashing if storage is unavailable
  }
  return STARTER_BOARDS
}

export function saveBoards(boards: IdeaBoard[]): boolean {
  if (typeof window === 'undefined') return true
  try {
    const cleaned = boards.map((board) => {
      const { cards } = dedupeBoardCards(board.cards)
      return { ...board, cards }
    })
    window.localStorage.setItem(BOARDS_STORAGE_KEY, JSON.stringify(cleaned))
    return true
  } catch {
    return false
  }
}

export function createBoardId(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
  return `${slug || 'board'}-${Date.now().toString(36)}`
}

export function createCardId(): string {
  return `card-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export function createLinkId(): string {
  return `link-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export function createStrokeId(): string {
  return `stroke-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export function createStickyId(): string {
  return `sticky-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export function createTextId(): string {
  return `text-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export function createCommentId(): string {
  return `cmt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export function formatRelativeCommentTime(iso: string): string {
  try {
    const diffMs = Date.now() - new Date(iso).getTime()
    if (Number.isNaN(diffMs) || diffMs < 60_000) return 'Just now'
    const mins = Math.floor(diffMs / 60_000)
    if (mins < 60) return `${mins}m ago`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return `${hrs}h ago`
    const days = Math.floor(hrs / 24)
    if (days < 7) return `${days}d ago`
    return formatBoardDate(iso)
  } catch {
    return 'Just now'
  }
}

export function formatBoardDate(iso: string): string {
  try {
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return ''
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return ''
  }
}
