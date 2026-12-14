import type { BoardBuddy, BoardCardComment } from '@/lib/boards'
import { DEFAULT_BOARD_BUDDIES } from '@/lib/boards'

export const JOURNAL_STUDIO_STORAGE_KEY = 'haven_journal_studio_pages_v1'

export type JournalPaperBg = 'white' | 'cream'
export type JournalCanvasMode = 'a4' | 'infinite'
export type JournalTemplateId = 'blank' | 'flourish' | 'happydownloads'

export type JournalTool =
  | 'select'
  | 'pen'
  | 'highlighter'
  | 'eraser'
  | 'text'
  | 'sticker'
  | 'image'
  | 'shape'
  | 'lasso'
  | 'freehand-crop'
  | 'highlight-block'

export type JournalPenSize = 'S' | 'M' | 'L'

export type JournalStroke = {
  id: string
  kind: 'pen' | 'highlighter'
  color: string
  size: JournalPenSize
  points: { x: number; y: number }[]
}

export type JournalImageKind = 'image' | 'washi' | 'doodle' | 'scrap' | 'sticker'

export type JournalImageItem = {
  id: string
  kind: JournalImageKind
  src: string
  label: string
  x: number
  y: number
  width: number
  height: number
  rotation: number
  opacity: number
  clipPath?: string
  cutoutApplied?: boolean
  zIndex: number
}

export type JournalFontId = 'serif' | 'sans' | 'handwritten' | 'display'

export type JournalTextItem = {
  id: string
  text: string
  x: number
  y: number
  width: number
  fontFamily: JournalFontId
  fontSize: number
  color: string
  outlineColor?: string
  outlineWidth?: number
  isCustomTitle?: boolean
  rotation: number
  zIndex: number
}

export type JournalShapeKind = 'highlight-block' | 'rect' | 'rounded' | 'circle' | 'pill'

export type JournalShapeItem = {
  id: string
  kind: JournalShapeKind
  x: number
  y: number
  width: number
  height: number
  fillColor: string
  borderColor: string
  opacity: number
  rotation: number
  zIndex: number
}

export type JournalStudioPage = {
  id: string
  title: string
  template: JournalTemplateId
  paperBg: JournalPaperBg
  canvasMode: JournalCanvasMode
  strokes: JournalStroke[]
  images: JournalImageItem[]
  texts: JournalTextItem[]
  shapes: JournalShapeItem[]
  comments: BoardCardComment[]
  buddies: BoardBuddy[]
  linkedEntryId?: string
  createdAt: string
  updatedAt: string
}

export const JOURNAL_PEN_COLORS: { id: string; label: string; hex: string }[] = [
  { id: 'black', label: 'Black', hex: '#1F2937' },
  { id: 'lavender', label: 'Lavender Purple', hex: '#B8A9E6' },
  { id: 'dusty', label: 'Dusty Mauve', hex: '#C48B9F' },
  { id: 'brown', label: 'Warm Brown', hex: '#6B4423' },
]

export const JOURNAL_PEN_SIZES: { id: JournalPenSize; label: string; penPx: number; hiPx: number }[] = [
  { id: 'S', label: 'S', penPx: 2.5, hiPx: 14 },
  { id: 'M', label: 'M', penPx: 5, hiPx: 24 },
  { id: 'L', label: 'L', penPx: 9, hiPx: 36 },
]

export const HIGHLIGHT_BLOCK_COLORS: { id: string; label: string; fill: string; border: string }[] = [
  { id: 'lavender', label: 'Lavender', fill: '#E6E0FF', border: '#B8A9E6' },
  { id: 'peach', label: 'Peach', fill: '#FFE6CF', border: '#FFDAB9' },
  { id: 'sky', label: 'Sky', fill: '#E0F2FE', border: '#7DD3FC' },
  { id: 'mint', label: 'Mint', fill: '#DCFCE7', border: '#86EFAC' },
  { id: 'butter', label: 'Butter', fill: '#FEF3C7', border: '#FDE68A' },
]

export const JOURNAL_FONTS: { id: JournalFontId; label: string; css: string }[] = [
  { id: 'serif', label: 'Playfair Serif', css: '"Playfair Display", Georgia, serif' },
  { id: 'handwritten', label: 'Handwritten', css: '"Bradley Hand", "Segoe Script", "Comic Sans MS", cursive' },
  { id: 'sans', label: 'Clean Sans', css: 'Inter, system-ui, sans-serif' },
  { id: 'display', label: 'Bold Editorial', css: '"Playfair Display", Georgia, serif' },
]

export function getJournalFontCss(font: JournalFontId): string {
  return JOURNAL_FONTS.find((f) => f.id === font)?.css ?? 'Inter, system-ui, sans-serif'
}

export function getJournalStrokeWidth(size: JournalPenSize, kind: 'pen' | 'highlighter'): number {
  const cfg = JOURNAL_PEN_SIZES.find((s) => s.id === size) ?? JOURNAL_PEN_SIZES[1]
  return kind === 'highlighter' ? cfg.hiPx : cfg.penPx
}

function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`
}

// Built-in Flourish-style Washi Tape, Paper Scraps, Doodles & Curated Aesthetic Photos (CORS-safe!)
export type StudioAsset = {
  id: string
  kind: JournalImageKind
  label: string
  category: 'washi' | 'doodle' | 'scrap' | 'sticker' | 'photo'
  width: number
  height: number
  src: string
}

export const STUDIO_ASSETS: StudioAsset[] = [
  // Washi Tapes
  {
    id: 'washi-lavender-grid',
    kind: 'washi',
    label: 'Lavender Grid Washi',
    category: 'washi',
    width: 180,
    height: 36,
    src: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="180" height="36" viewBox="0 0 180 36">
        <defs>
          <pattern id="g1" width="12" height="12" patternUnits="userSpaceOnUse">
            <path d="M12 0H0v12" fill="none" stroke="#9B89D9" stroke-opacity="0.35" stroke-width="1"/>
          </pattern>
        </defs>
        <path d="M6 2 L174 2 L178 10 L173 18 L178 26 L174 34 L6 34 L2 26 L7 18 L2 10 Z" fill="#E6E0FF" fill-opacity="0.92"/>
        <path d="M6 2 L174 2 L178 10 L173 18 L178 26 L174 34 L6 34 L2 26 L7 18 L2 10 Z" fill="url(#g1)"/>
      </svg>
    `),
  },
  {
    id: 'washi-peach-dots',
    kind: 'washi',
    label: 'Peach Polka Washi',
    category: 'washi',
    width: 180,
    height: 36,
    src: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="180" height="36" viewBox="0 0 180 36">
        <defs>
          <pattern id="d1" width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="6" cy="6" r="2.2" fill="#E69A62" fill-opacity="0.5"/>
            <circle cx="14" cy="14" r="1.8" fill="#E69A62" fill-opacity="0.35"/>
          </pattern>
        </defs>
        <path d="M5 2 L175 2 L179 9 L174 18 L179 27 L175 34 L5 34 L1 27 L6 18 L1 9 Z" fill="#FFE4CC" fill-opacity="0.92"/>
        <path d="M5 2 L175 2 L179 9 L174 18 L179 27 L175 34 L5 34 L1 27 L6 18 L1 9 Z" fill="url(#d1)"/>
      </svg>
    `),
  },
  {
    id: 'washi-stripe-sage',
    kind: 'washi',
    label: 'Mint Stripe Washi',
    category: 'washi',
    width: 180,
    height: 36,
    src: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="180" height="36" viewBox="0 0 180 36">
        <defs>
          <pattern id="s1" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <rect width="6" height="14" fill="#86EFAC" fill-opacity="0.45"/>
          </pattern>
        </defs>
        <path d="M6 2 L174 2 L178 10 L174 18 L178 26 L174 34 L6 34 L2 26 L6 18 L2 10 Z" fill="#DCFCE7" fill-opacity="0.92"/>
        <path d="M6 2 L174 2 L178 10 L174 18 L178 26 L174 34 L6 34 L2 26 L6 18 L2 10 Z" fill="url(#s1)"/>
      </svg>
    `),
  },
  // Paper Scraps
  {
    id: 'scrap-kraft-note',
    kind: 'scrap',
    label: 'Torn Kraft Scrap',
    category: 'scrap',
    width: 200,
    height: 140,
    src: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="200" height="140" viewBox="0 0 200 140">
        <path d="M8 10 L42 6 L78 11 L120 5 L164 10 L192 7 L195 45 L190 92 L194 130 L152 135 L108 129 L62 134 L12 131 L6 88 L11 44 Z" fill="#EADBC8" stroke="#D1BDA3" stroke-width="1.5"/>
        <line x1="22" y1="42" x2="176" y2="42" stroke="#C5AE91" stroke-dasharray="3 3"/>
        <line x1="22" y1="70" x2="176" y2="70" stroke="#C5AE91" stroke-dasharray="3 3"/>
        <line x1="22" y1="98" x2="176" y2="98" stroke="#C5AE91" stroke-dasharray="3 3"/>
      </svg>
    `),
  },
  {
    id: 'scrap-lavender-grid',
    kind: 'scrap',
    label: 'Lavender Memo Scrap',
    category: 'scrap',
    width: 190,
    height: 150,
    src: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="190" height="150" viewBox="0 0 190 150">
        <defs>
          <pattern id="lg" width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M16 0H0v16" fill="none" stroke="#B8A9E6" stroke-opacity="0.35"/>
          </pattern>
        </defs>
        <path d="M6 12 L52 6 L104 11 L156 5 L184 12 L182 138 L140 144 L86 139 L34 145 L8 138 Z" fill="#F6F3FF" stroke="#C9BFEF" stroke-width="1.5"/>
        <path d="M6 12 L52 6 L104 11 L156 5 L184 12 L182 138 L140 144 L86 139 L34 145 L8 138 Z" fill="url(#lg)"/>
      </svg>
    `),
  },
  // Doodle & Cutout Stickers
  {
    id: 'doodle-sparkles',
    kind: 'doodle',
    label: 'Starlight Doodles',
    category: 'doodle',
    width: 110,
    height: 110,
    src: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="110" height="110" viewBox="0 0 110 110">
        <rect width="110" height="110" rx="16" fill="#FFFFFF"/>
        <path d="M55 16 L62 42 L88 49 L62 56 L55 82 L48 56 L22 49 L48 42 Z" fill="#E6E0FF" stroke="#4A3B7A" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="84" cy="26" r="5" fill="#FFDAB9" stroke="#4A3B7A" stroke-width="2"/>
        <circle cx="28" cy="84" r="4" fill="#B8A9E6" stroke="#4A3B7A" stroke-width="2"/>
      </svg>
    `),
  },
  {
    id: 'doodle-coffee',
    kind: 'sticker',
    label: 'Iced Latte Sticker',
    category: 'sticker',
    width: 120,
    height: 135,
    src: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="120" height="135" viewBox="0 0 120 135">
        <rect width="120" height="135" fill="#FFFFFF"/>
        <path d="M34 40 L86 40 L79 116 Q60 122 41 116 Z" fill="#F5D9BF" stroke="#4A3B7A" stroke-width="3"/>
        <path d="M36 58 Q60 66 84 58 L79 116 Q60 122 41 116 Z" fill="#C9966B"/>
        <rect x="30" y="32" width="60" height="11" rx="5" fill="#E6E0FF" stroke="#4A3B7A" stroke-width="3"/>
        <path d="M62 32 L68 12" stroke="#4A3B7A" stroke-width="4" stroke-linecap="round"/>
        <text x="60" y="96" text-anchor="middle" font-family="Georgia,serif" font-size="11" font-weight="bold" fill="#FFFFFF">BREW</text>
      </svg>
    `),
  },
  {
    id: 'doodle-stamp',
    kind: 'sticker',
    label: 'Airmail Stamp Sticker',
    category: 'sticker',
    width: 124,
    height: 140,
    src: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="124" height="140" viewBox="0 0 124 140">
        <rect width="124" height="140" fill="#FFFFFF"/>
        <rect x="10" y="10" width="104" height="120" rx="8" fill="#F3F0FF" stroke="#4A3B7A" stroke-width="3" stroke-dasharray="6 4"/>
        <rect x="20" y="22" width="84" height="66" rx="6" fill="#E6E0FF"/>
        <circle cx="48" cy="48" r="11" fill="#FFDAB9"/>
        <path d="M20 76 L46 54 L66 72 L82 60 L104 78 L104 88 L20 88 Z" fill="#B8A9E6"/>
        <text x="62" y="112" text-anchor="middle" font-family="Georgia,serif" font-size="11" font-weight="bold" fill="#4A3B7A">HAVEN POST</text>
      </svg>
    `),
  },
  {
    id: 'doodle-lavender',
    kind: 'doodle',
    label: 'Lavender Sprig',
    category: 'doodle',
    width: 110,
    height: 150,
    src: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="110" height="150" viewBox="0 0 110 150">
        <rect width="110" height="150" fill="#FFFFFF"/>
        <path d="M55 135 Q54 88 58 26" fill="none" stroke="#4A3B7A" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="47" cy="36" rx="7" ry="10" transform="rotate(-22 47 36)" fill="#B8A9E6"/>
        <ellipse cx="66" cy="40" rx="7" ry="10" transform="rotate(24 66 40)" fill="#9E8DE0"/>
        <ellipse cx="45" cy="56" rx="8" ry="11" transform="rotate(-26 45 56)" fill="#C9BFEF"/>
        <ellipse cx="67" cy="60" rx="8" ry="11" transform="rotate(26 67 60)" fill="#B8A9E6"/>
        <ellipse cx="46" cy="78" rx="8" ry="11" transform="rotate(-20 46 78)" fill="#B8A9E6"/>
        <ellipse cx="66" cy="82" rx="8" ry="11" transform="rotate(22 66 82)" fill="#E6E0FF" stroke="#4A3B7A" stroke-width="1.5"/>
        <path d="M55 112 Q34 102 28 94" fill="none" stroke="#4A3B7A" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M55 118 Q76 108 82 100" fill="none" stroke="#4A3B7A" stroke-width="2.5" stroke-linecap="round"/>
      </svg>
    `),
  },
  {
    id: 'doodle-camera',
    kind: 'sticker',
    label: 'Travel Camera Sticker',
    category: 'sticker',
    width: 132,
    height: 108,
    src: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="132" height="108" viewBox="0 0 132 108">
        <rect width="132" height="108" fill="#FFFFFF"/>
        <rect x="14" y="28" width="104" height="66" rx="14" fill="#E6E0FF" stroke="#4A3B7A" stroke-width="3"/>
        <path d="M40 28 L48 16 L84 16 L92 28 Z" fill="#B8A9E6" stroke="#4A3B7A" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="66" cy="61" r="20" fill="#FFFFFF" stroke="#4A3B7A" stroke-width="3"/>
        <circle cx="66" cy="61" r="11" fill="#4A3B7A"/>
        <circle cx="62" cy="57" r="3" fill="#FFFFFF"/>
        <circle cx="99" cy="43" r="4" fill="#FFDAB9"/>
      </svg>
    `),
  },
  // Curated Polaroid / Aesthetic Photo Cards (CORS-safe crisp artwork)
  {
    id: 'photo-cafe-journal',
    kind: 'image',
    label: 'Morning Cafe Journal',
    category: 'photo',
    width: 210,
    height: 245,
    src: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="210" height="245" viewBox="0 0 210 245">
        <rect width="210" height="245" rx="6" fill="#FFFFFF" stroke="#DDD5F7" stroke-width="2"/>
        <defs>
          <linearGradient id="bgCafe" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#F7E8D8"/>
            <stop offset="100%" stop-color="#E6D5C3"/>
          </linearGradient>
        </defs>
        <rect x="14" y="14" width="182" height="180" rx="4" fill="url(#bgCafe)"/>
        <rect x="32" y="42" width="96" height="124" rx="8" fill="#FFFDF8" stroke="#C5AE91" stroke-width="2"/>
        <line x1="46" y1="68" x2="112" y2="68" stroke="#B8A9E6" stroke-width="3" stroke-linecap="round"/>
        <line x1="46" y1="84" x2="104" y2="84" stroke="#D5C8B8" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="46" y1="98" x2="114" y2="98" stroke="#D5C8B8" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="152" cy="138" r="28" fill="#FFFFFF" stroke="#B8A9E6" stroke-width="3"/>
        <circle cx="152" cy="138" r="21" fill="#8C5E3C"/>
        <path d="M144 134 Q152 126 160 134 Q152 146 144 134 Z" fill="#F5E6D3"/>
        <text x="105" y="222" text-anchor="middle" font-family="Georgia,serif" font-size="14" font-style="italic" fill="#4A3B7A">slow coffee &amp; pages</text>
      </svg>
    `),
  },
  {
    id: 'photo-coastal-sunset',
    kind: 'image',
    label: 'Amalfi Coastal Sunset',
    category: 'photo',
    width: 220,
    height: 175,
    src: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="220" height="175" viewBox="0 0 220 175">
        <defs>
          <linearGradient id="skyCoast" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#C8B9F2"/>
            <stop offset="55%" stop-color="#FFDAB9"/>
            <stop offset="100%" stop-color="#93C5FD"/>
          </linearGradient>
        </defs>
        <rect width="220" height="175" rx="10" fill="url(#skyCoast)"/>
        <circle cx="164" cy="48" r="22" fill="#FFF7ED" fill-opacity="0.9"/>
        <path d="M0 112 Q55 72 110 105 Q165 130 220 98 L220 175 L0 175 Z" fill="#5D4E8C" fill-opacity="0.65"/>
        <path d="M0 128 Q60 118 122 132 Q174 142 220 126 L220 175 L0 175 Z" fill="#4A3B7A" fill-opacity="0.85"/>
        <rect x="26" y="76" width="20" height="24" rx="2" fill="#FFFDF8"/>
        <rect x="49" y="84" width="16" height="18" rx="2" fill="#FFE4CC"/>
        <rect x="68" y="88" width="18" height="16" rx="2" fill="#E6E0FF"/>
      </svg>
    `),
  },
  {
    id: 'photo-lavender-field',
    kind: 'image',
    label: 'Lavender Meadow',
    category: 'photo',
    width: 200,
    height: 230,
    src: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="200" height="230" viewBox="0 0 200 230">
        <rect width="200" height="230" rx="6" fill="#FFFFFF" stroke="#DDD5F7" stroke-width="2"/>
        <defs>
          <linearGradient id="lavSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#E6E0FF"/>
            <stop offset="100%" stop-color="#B8A9E6"/>
          </linearGradient>
        </defs>
        <rect x="14" y="14" width="172" height="168" rx="4" fill="url(#lavSky)"/>
        <path d="M14 118 Q100 84 186 118 L186 182 L14 182 Z" fill="#7D6BC2"/>
        <path d="M14 144 Q100 120 186 146 L186 182 L14 182 Z" fill="#4A3B7A"/>
        <circle cx="56" cy="54" r="16" fill="#FFFFFF" fill-opacity="0.75"/>
        <text x="100" y="209" text-anchor="middle" font-family="Georgia,serif" font-size="13" font-style="italic" fill="#4A3B7A">golden hour walk</text>
      </svg>
    `),
  },
]

export function createStudioId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export function buildTemplatePage(
  template: JournalTemplateId,
  customTitle?: string,
  linkedEntry?: { id: string; title: string; date: string; content: string }
): JournalStudioPage {
  const now = new Date().toISOString()

  if (template === 'flourish') {
    return {
      id: createStudioId('jpage'),
      title: customTitle || 'Quick Junk Journal — Everyday Magic',
      template: 'flourish',
      paperBg: 'cream',
      canvasMode: 'a4',
      strokes: [
        {
          id: createStudioId('str'),
          kind: 'pen',
          color: '#B8A9E6',
          size: 'M',
          points: [
            { x: 64, y: 124 },
            { x: 130, y: 118 },
            { x: 210, y: 124 },
            { x: 292, y: 117 },
          ],
        },
      ],
      shapes: [
        {
          id: createStudioId('shp'),
          kind: 'highlight-block',
          x: 420,
          y: 380,
          width: 280,
          height: 150,
          fillColor: '#E6E0FF',
          borderColor: '#B8A9E6',
          opacity: 0.72,
          rotation: -2,
          zIndex: 1,
        },
      ],
      images: [
        {
          id: createStudioId('img'),
          kind: 'scrap',
          src: STUDIO_ASSETS.find((a) => a.id === 'scrap-kraft-note')!.src,
          label: 'Torn Kraft Scrap',
          x: 410,
          y: 120,
          width: 240,
          height: 165,
          rotation: 4,
          opacity: 1,
          zIndex: 2,
        },
        {
          id: createStudioId('img'),
          kind: 'image',
          src: STUDIO_ASSETS.find((a) => a.id === 'photo-cafe-journal')!.src,
          label: 'Morning Cafe Journal',
          x: 78,
          y: 165,
          width: 230,
          height: 268,
          rotation: -6,
          opacity: 1,
          zIndex: 3,
        },
        {
          id: createStudioId('img'),
          kind: 'washi',
          src: STUDIO_ASSETS.find((a) => a.id === 'washi-lavender-grid')!.src,
          label: 'Lavender Grid Washi',
          x: 115,
          y: 145,
          width: 155,
          height: 32,
          rotation: -14,
          opacity: 0.95,
          zIndex: 6,
        },
        {
          id: createStudioId('img'),
          kind: 'image',
          src: STUDIO_ASSETS.find((a) => a.id === 'photo-lavender-field')!.src,
          label: 'Lavender Meadow',
          x: 118,
          y: 470,
          width: 215,
          height: 245,
          rotation: 5,
          opacity: 1,
          zIndex: 4,
        },
        {
          id: createStudioId('img'),
          kind: 'washi',
          src: STUDIO_ASSETS.find((a) => a.id === 'washi-peach-dots')!.src,
          label: 'Peach Polka Washi',
          x: 245,
          y: 465,
          width: 135,
          height: 30,
          rotation: 24,
          opacity: 0.95,
          zIndex: 7,
        },
        {
          id: createStudioId('img'),
          kind: 'doodle',
          src: STUDIO_ASSETS.find((a) => a.id === 'doodle-sparkles')!.src,
          label: 'Starlight Doodles',
          x: 610,
          y: 550,
          width: 96,
          height: 96,
          rotation: 8,
          opacity: 1,
          cutoutApplied: true,
          zIndex: 8,
        },
        {
          id: createStudioId('img'),
          kind: 'sticker',
          src: STUDIO_ASSETS.find((a) => a.id === 'doodle-coffee')!.src,
          label: 'Iced Latte Sticker',
          x: 420,
          y: 560,
          width: 115,
          height: 130,
          rotation: -7,
          opacity: 1,
          zIndex: 8,
        },
      ],
      texts: [
        {
          id: createStudioId('txt'),
          text: 'little moments worth keeping',
          x: 64,
          y: 66,
          width: 440,
          fontFamily: 'serif',
          fontSize: 32,
          color: '#4A3B7A',
          isCustomTitle: true,
          rotation: -1,
          zIndex: 10,
        },
        {
          id: createStudioId('txt'),
          text: 'Flourish Quick Junk Journal • tap any photo & use Freehand Crop to cut organic shapes!',
          x: 432,
          y: 162,
          width: 205,
          fontFamily: 'handwritten',
          fontSize: 15,
          color: '#4A3B7A',
          rotation: 3,
          zIndex: 11,
        },
        {
          id: createStudioId('txt'),
          text: 'Today felt soft and unhurried — iced latte, lavender breeze, and ten quiet pages in my notebook.',
          x: 442,
          y: 406,
          width: 240,
          fontFamily: 'handwritten',
          fontSize: 16,
          color: '#4A3B7A',
          rotation: -1,
          zIndex: 11,
        },
      ],
      comments: [
        {
          id: createStudioId('cmt'),
          authorName: 'Sarah',
          authorInitials: 'SA',
          authorColor: '#7A68B8',
          text: '@Zoe Obsessed with the tilted polaroid + lavender washi combo!',
          createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
          hearts: 2,
          heartedByMe: false,
        },
      ],
      buddies: DEFAULT_BOARD_BUDDIES,
      createdAt: now,
      updatedAt: now,
    }
  }

  if (template === 'happydownloads') {
    return {
      id: createStudioId('jpage'),
      title: customTitle || 'Travel Highlight Spread — Coastal Escape',
      template: 'happydownloads',
      paperBg: 'white',
      canvasMode: 'a4',
      strokes: [],
      shapes: [
        {
          id: createStudioId('shp'),
          kind: 'highlight-block',
          x: 56,
          y: 164,
          width: 340,
          height: 290,
          fillColor: '#E6E0FF',
          borderColor: '#B8A9E6',
          opacity: 0.78,
          rotation: 0,
          zIndex: 1,
        },
        {
          id: createStudioId('shp'),
          kind: 'highlight-block',
          x: 420,
          y: 164,
          width: 318,
          height: 290,
          fillColor: '#FFE6CF',
          borderColor: '#FFDAB9',
          opacity: 0.78,
          rotation: 0,
          zIndex: 1,
        },
        {
          id: createStudioId('shp'),
          kind: 'highlight-block',
          x: 56,
          y: 484,
          width: 682,
          height: 240,
          fillColor: '#E0F2FE',
          borderColor: '#7DD3FC',
          opacity: 0.72,
          rotation: 0,
          zIndex: 1,
        },
      ],
      images: [
        {
          id: createStudioId('img'),
          kind: 'image',
          src: STUDIO_ASSETS.find((a) => a.id === 'photo-coastal-sunset')!.src,
          label: 'Amalfi Coastal Sunset',
          x: 82,
          y: 220,
          width: 288,
          height: 210,
          rotation: -1.5,
          opacity: 1,
          zIndex: 4,
        },
        {
          id: createStudioId('img'),
          kind: 'sticker',
          src: STUDIO_ASSETS.find((a) => a.id === 'doodle-stamp')!.src,
          label: 'Airmail Stamp Sticker',
          x: 618,
          y: 52,
          width: 108,
          height: 122,
          rotation: 10,
          opacity: 1,
          zIndex: 6,
        },
        {
          id: createStudioId('img'),
          kind: 'sticker',
          src: STUDIO_ASSETS.find((a) => a.id === 'doodle-camera')!.src,
          label: 'Travel Camera Sticker',
          x: 580,
          y: 568,
          width: 126,
          height: 104,
          rotation: -6,
          opacity: 1,
          zIndex: 6,
        },
      ],
      texts: [
        {
          id: createStudioId('txt'),
          text: 'COASTAL ESCAPE',
          x: 58,
          y: 64,
          width: 520,
          fontFamily: 'display',
          fontSize: 44,
          color: '#4A3B7A',
          outlineColor: '#B8A9E6',
          outlineWidth: 2,
          isCustomTitle: true,
          rotation: 0,
          zIndex: 10,
        },
        {
          id: createStudioId('txt'),
          text: 'PHOTOS',
          x: 78,
          y: 180,
          width: 220,
          fontFamily: 'sans',
          fontSize: 15,
          color: '#4A3B7A',
          rotation: 0,
          zIndex: 10,
        },
        {
          id: createStudioId('txt'),
          text: 'HIGHLIGHTS\n\n• Cliffside sunset walk at golden hour\n• Lemon sorbet by the harbour\n• Sketching boats in my travel notebook\n• Best gelato shop down the stone stairs',
          x: 444,
          y: 182,
          width: 274,
          fontFamily: 'sans',
          fontSize: 15,
          color: '#6B3410',
          rotation: 0,
          zIndex: 10,
        },
        {
          id: createStudioId('txt'),
          text: 'MEMORIES\n\nThe salt breeze carried music from the piazza below while we watched the sky turn soft lavender and peach. Saving every tiny ticket stub and photo on this spread.',
          x: 80,
          y: 508,
          width: 470,
          fontFamily: 'serif',
          fontSize: 16,
          color: '#0C4A6E',
          rotation: 0,
          zIndex: 10,
        },
      ],
      comments: [],
      buddies: DEFAULT_BOARD_BUDDIES,
      createdAt: now,
      updatedAt: now,
    }
  }

  // Blank or Bridged from Existing Text Entry
  const texts: JournalTextItem[] = linkedEntry
    ? [
        {
          id: createStudioId('txt'),
          text: linkedEntry.title || 'My Journal Page',
          x: 68,
          y: 64,
          width: 520,
          fontFamily: 'serif',
          fontSize: 32,
          color: '#4A3B7A',
          isCustomTitle: true,
          rotation: 0,
          zIndex: 10,
        },
        {
          id: createStudioId('txt'),
          text: linkedEntry.content || 'Start writing, sketching, or dropping Pinterest stickers onto your page...',
          x: 68,
          y: 136,
          width: 620,
          fontFamily: 'sans',
          fontSize: 16,
          color: '#4A3B7A',
          rotation: 0,
          zIndex: 10,
        },
      ]
    : [
        {
          id: createStudioId('txt'),
          text: customTitle || 'New Journal Spread',
          x: 68,
          y: 64,
          width: 520,
          fontFamily: 'serif',
          fontSize: 32,
          color: '#4A3B7A',
          isCustomTitle: true,
          rotation: 0,
          zIndex: 10,
        },
      ]

  return {
    id: linkedEntry ? `entry-${linkedEntry.id}` : createStudioId('jpage'),
    title: customTitle || linkedEntry?.title || 'Untitled Journal Spread',
    template: 'blank',
    paperBg: 'cream',
    canvasMode: 'a4',
    strokes: [],
    images: [],
    texts,
    shapes: [],
    comments: [],
    buddies: DEFAULT_BOARD_BUDDIES,
    linkedEntryId: linkedEntry?.id,
    createdAt: now,
    updatedAt: now,
  }
}

export function loadJournalStudioPages(): JournalStudioPage[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(JOURNAL_STUDIO_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as JournalStudioPage[]
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed
      }
    }
  } catch {
    // ignore storage errors
  }

  const seeded: JournalStudioPage[] = [
    buildTemplatePage('flourish'),
    buildTemplatePage('happydownloads'),
  ]
  saveJournalStudioPages(seeded)
  return seeded
}

export function saveJournalStudioPages(pages: JournalStudioPage[]): boolean {
  if (typeof window === 'undefined') return false
  try {
    window.localStorage.setItem(JOURNAL_STUDIO_STORAGE_KEY, JSON.stringify(pages))
    window.dispatchEvent(new Event('haven-journals-updated'))
    return true
  } catch {
    return false
  }
}

/**
 * Remove white / near-white background pixels from a sticker/photo image (HappyDownloads Sticker Cutout).
 */
export function applyWhiteBackgroundCutout(src: string, threshold = 236): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const w = Math.min(900, img.naturalWidth || 400)
        const h = Math.min(900, img.naturalHeight || 400)
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(src)
          return
        }
        ctx.drawImage(img, 0, 0, w, h)
        const imageData = ctx.getImageData(0, 0, w, h)
        const data = imageData.data
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]
          if (r >= threshold && g >= threshold && b >= threshold) {
            data[i + 3] = 0
          } else if (r >= threshold - 18 && g >= threshold - 18 && b >= threshold - 18) {
            // Soft feathered edge
            const avg = (r + g + b) / 3
            const ratio = Math.max(0, Math.min(1, (threshold - avg) / 18))
            data[i + 3] = Math.round(data[i + 3] * ratio)
          }
        }
        ctx.putImageData(imageData, 0, 0)
        resolve(canvas.toDataURL('image/png'))
      } catch {
        resolve(src)
      }
    }
    img.onerror = () => resolve(src)
    img.src = src
  })
}

function loadCanvasImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

function parsePolygonPoints(clipPath?: string): { xPct: number; yPct: number }[] | null {
  if (!clipPath) return null
  const match = clipPath.match(/^polygon\((.+)\)$/)
  if (!match) return null
  const pts = match[1]
    .split(',')
    .map((pair) => {
      const parts = pair.trim().split(/\s+/)
      const xPct = parseFloat(parts[0])
      const yPct = parseFloat(parts[1])
      if (Number.isNaN(xPct) || Number.isNaN(yPct)) return null
      return { xPct: xPct / 100, yPct: yPct / 100 }
    })
    .filter((p): p is { xPct: number; yPct: number } => p !== null)
  return pts.length >= 3 ? pts : null
}

async function renderJournalToCanvas(page: JournalStudioPage): Promise<HTMLCanvasElement> {
  const width = 794
  const height = 1123
  const scale = 2
  const canvas = document.createElement('canvas')
  canvas.width = width * scale
  canvas.height = height * scale
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  ctx.scale(scale, scale)

  // Paper background
  ctx.fillStyle = page.paperBg === 'cream' ? '#FDFBF5' : '#FFFFFF'
  ctx.fillRect(0, 0, width, height)

  // Subtle dot pattern on paper
  ctx.fillStyle = 'rgba(184, 169, 230, 0.28)'
  for (let gx = 24; gx < width; gx += 24) {
    for (let gy = 24; gy < height; gy += 24) {
      ctx.beginPath()
      ctx.arc(gx, gy, 1, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // 1. Shapes / Highlight Blocks (behind text & images)
  for (const shp of page.shapes) {
    ctx.save()
    ctx.globalAlpha = shp.opacity
    ctx.translate(shp.x + shp.width / 2, shp.y + shp.height / 2)
    ctx.rotate((shp.rotation * Math.PI) / 180)
    ctx.fillStyle = shp.fillColor
    ctx.strokeStyle = shp.borderColor
    ctx.lineWidth = 2
    const rx = -shp.width / 2
    const ry = -shp.height / 2
    if (shp.kind === 'circle') {
      ctx.beginPath()
      ctx.ellipse(0, 0, shp.width / 2, shp.height / 2, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
    } else {
      const r = shp.kind === 'pill' ? Math.min(shp.width, shp.height) / 2 : shp.kind === 'rect' ? 4 : 18
      ctx.beginPath()
      ctx.moveTo(rx + r, ry)
      ctx.arcTo(rx + shp.width, ry, rx + shp.width, ry + shp.height, r)
      ctx.arcTo(rx + shp.width, ry + shp.height, rx, ry + shp.height, r)
      ctx.arcTo(rx, ry + shp.height, rx, ry, r)
      ctx.arcTo(rx, ry, rx + shp.width, ry, r)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    }
    ctx.restore()
  }

  // 2. Images / Stickers / Washi / Scraps (sorted by zIndex)
  const sortedImages = [...page.images].sort((a, b) => a.zIndex - b.zIndex)
  for (const item of sortedImages) {
    const img = await loadCanvasImage(item.src)
    if (!img) continue
    ctx.save()
    ctx.globalAlpha = item.opacity
    ctx.translate(item.x + item.width / 2, item.y + item.height / 2)
    ctx.rotate((item.rotation * Math.PI) / 180)
    const poly = parsePolygonPoints(item.clipPath)
    if (poly) {
      ctx.beginPath()
      poly.forEach((pt, idx) => {
        const px = -item.width / 2 + pt.xPct * item.width
        const py = -item.height / 2 + pt.yPct * item.height
        if (idx === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      })
      ctx.closePath()
      ctx.clip()
    }
    ctx.drawImage(img, -item.width / 2, -item.height / 2, item.width, item.height)
    ctx.restore()
  }

  // 3. Texts & Custom Titles
  for (const txt of page.texts) {
    ctx.save()
    ctx.translate(txt.x, txt.y)
    ctx.rotate((txt.rotation * Math.PI) / 180)
    const weight = txt.isCustomTitle ? '700' : '600'
    ctx.font = `${weight} ${txt.fontSize}px ${getJournalFontCss(txt.fontFamily)}`
    ctx.fillStyle = txt.color
    ctx.textBaseline = 'top'
    const lines = txt.text.split('\n')
    let cursorY = 0
    const lineHeight = txt.fontSize * 1.35
    for (const rawLine of lines) {
      const words = rawLine.split(' ')
      let current = ''
      for (const word of words) {
        const test = current ? `${current} ${word}` : word
        if (ctx.measureText(test).width > txt.width && current) {
          if (txt.outlineColor && txt.outlineWidth) {
            ctx.strokeStyle = txt.outlineColor
            ctx.lineWidth = txt.outlineWidth * 2
            ctx.strokeText(current, 0, cursorY)
          }
          ctx.fillText(current, 0, cursorY)
          current = word
          cursorY += lineHeight
        } else {
          current = test
        }
      }
      if (txt.outlineColor && txt.outlineWidth) {
        ctx.strokeStyle = txt.outlineColor
        ctx.lineWidth = txt.outlineWidth * 2
        ctx.strokeText(current, 0, cursorY)
      }
      ctx.fillText(current, 0, cursorY)
      cursorY += lineHeight
    }
    ctx.restore()
  }

  // 4. Pen & Highlighter Strokes
  for (const stroke of page.strokes) {
    if (stroke.points.length === 0) continue
    ctx.save()
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = stroke.color
    ctx.lineWidth = getJournalStrokeWidth(stroke.size, stroke.kind)
    ctx.globalAlpha = stroke.kind === 'highlighter' ? 0.34 : 1
    ctx.beginPath()
    stroke.points.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x, pt.y)
      else ctx.lineTo(pt.x, pt.y)
    })
    ctx.stroke()
    ctx.restore()
  }

  return canvas
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function sanitizeFilename(title: string): string {
  return (title || 'haven-journal')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'haven-journal'
}

export async function exportJournalPageAsPng(page: JournalStudioPage): Promise<string> {
  const canvas = await renderJournalToCanvas(page)
  const filename = `${sanitizeFilename(page.title)}.png`
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (blob) triggerDownload(blob, filename)
  return filename
}

function buildMinimalPdfFromJpeg(jpegBytes: Uint8Array, imgW: number, imgH: number): Blob {
  const pageW = 595.28 // A4 pt
  const pageH = 841.89
  const enc = new TextEncoder()
  const chunks: Uint8Array[] = []
  const offsets: number[] = []
  let pos = 0

  const pushStr = (s: string) => {
    const b = enc.encode(s)
    chunks.push(b)
    pos += b.length
  }
  const pushBytes = (b: Uint8Array) => {
    chunks.push(b)
    pos += b.length
  }

  pushStr('%PDF-1.4\n')

  offsets.push(pos)
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n')

  offsets.push(pos)
  pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n')

  offsets.push(pos)
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW.toFixed(2)} ${pageH.toFixed(2)}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  )

  offsets.push(pos)
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  )
  pushBytes(jpegBytes)
  pushStr('\nendstream\nendobj\n')

  const contentStream = `q\n${pageW.toFixed(2)} 0 0 ${pageH.toFixed(2)} 0 0 cm\n/Im0 Do\nQ\n`
  offsets.push(pos)
  pushStr(`5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`)

  const xrefPos = pos
  pushStr(`xref\n0 ${offsets.length + 1}\n0000000000 65535 f \n`)
  for (const off of offsets) {
    pushStr(`${String(off).padStart(10, '0')} 00000 n \n`)
  }
  pushStr(`trailer\n<< /Size ${offsets.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`)

  return new Blob(chunks, { type: 'application/pdf' })
}

export async function exportJournalPageAsPdf(page: JournalStudioPage): Promise<string> {
  const canvas = await renderJournalToCanvas(page)
  const filename = `${sanitizeFilename(page.title)}.pdf`
  const dataUrl = canvas.toDataURL('image/jpeg', 0.92)
  const base64 = dataUrl.split(',')[1] || ''
  const bin = atob(base64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i)
  }
  const pdfBlob = buildMinimalPdfFromJpeg(bytes, canvas.width, canvas.height)
  triggerDownload(pdfBlob, filename)
  return filename
}
