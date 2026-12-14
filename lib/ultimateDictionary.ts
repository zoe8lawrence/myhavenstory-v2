import { lookupAncientWord } from '@/lib/ancientWords'
import { EXTENDED_NUANCES } from '@/lib/nuancesExtended'
import {
  lookupPhrasebook,
  normalizePhraseKey,
  NUANCE_LANGUAGES,
  type NuanceLanguageCode,
} from '@/lib/translatePhrasebook'

export type UltimateRegister = 'Formal' | 'Casual' | 'Formal / Deep' | 'Casual / Sweet' | 'Crush' | 'Ancient' | 'Modern'

export type UltimateDictRow = {
  language: string
  word: string
  script: string
  pronunciation: string
  register: string
  whenToUse: string
  mostCommon?: boolean
  speechLang?: string
}

export type UltimateCachedResult = {
  word: string
  languageCode: UltimateLanguageCode
  englishSummary?: string
  rows: UltimateDictRow[]
  cachedAt: number
}

export type UltimateLanguageCode = Exclude<NuanceLanguageCode, 'en'>

export const ULTIMATE_LANGUAGES = NUANCE_LANGUAGES.filter(
  (lang): lang is (typeof NUANCE_LANGUAGES)[number] & { code: UltimateLanguageCode } =>
    lang.code !== 'en'
)

export const ULTIMATE_CACHE_KEY = 'haven-ultimate-dict-cache-v2'
const MAX_CACHE_ENTRIES = 120

export const ULTIMATE_API_LANG_CODE: Record<UltimateLanguageCode, string> = {
  fr: 'fr',
  es: 'es',
  de: 'de',
  it: 'it',
  pt: 'pt',
  nl: 'nl',
  ru: 'ru',
  ar: 'ar',
  hi: 'hi',
  ko: 'ko',
  'zh-CN': 'zh',
  ta: 'ta',
  af: 'af',
  zu: 'zu',
  xh: 'xh',
  st: 'st',
  sw: 'sw',
  sn: 'sn',
  he: 'he',
  ja: 'ja',
}

const KNOWN_PRONUNCIATIONS: Record<string, string> = {
  'fr::banane': '/bah-NAHN/',
  'fr::pomme': '/pohm/',
  'fr::amour': '/ah-MOOR/',
  'fr::étoile': '/ay-TWAHL/',
  'fr::lune': '/loon/',
  'fr::soleil': '/soh-LAY/',
  'fr::eau': '/oh/',
  'fr::maison': '/meh-ZOHN/',
  'es::plátano': '/PLAH-tah-noh/',
  'es::banana': '/bah-NAH-nah/',
  'de::banane': '/bah-NAH-neh/',
  'it::banana': '/bah-NAH-nah/',
  'af::piesang': '/PEE-sahng/',
}

export function formatUltimatePronunciation(
  script: string,
  langCode: UltimateLanguageCode,
  romanizedHint?: string | null
): string {
  const lower = script.trim().toLowerCase()
  const known = KNOWN_PRONUNCIATIONS[`${langCode}::${lower}`]
  if (known) return known
  if (romanizedHint && romanizedHint.startsWith('/')) return romanizedHint
  return `/${lower}/`
}

export function capitalizeDisplayWord(text: string): string {
  const trimmed = text.trim()
  if (!trimmed) return trimmed
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1)
}

export const ULTIMATE_UNSAFE_PATTERN =
  /\b(vagina|penis|vulva|clitoris|scrotum|testicles?|genitals?|sexual(?:ly|ity)?|porn(?:ography|ographic)?|vulgar(?:ity)?|offensive|derogatory|profanity|obscene|lewd|erotic|intercourse|coitus|copulat(?:e|ion)|fornicat(?:e|ion)|masturbat(?:e|ion)|orgasm|prostitut(?:e|ion)|brothel|whore|slut|fuck(?:ing|ed|er)?|shit(?:ty)?|bitch|bastard|cunt|pussy|asshole|dick|cock|tits|boobs|anus|rectum|feces|excrement|semen|sperm|fetish|horny|taboo|slang\s+for\s+genitals|sex\s+organ|reproductive\s+organ|female\s+anatomy|male\s+anatomy)\b/i

export function isUltimateSafeText(text: string): boolean {
  return !ULTIMATE_UNSAFE_PATTERN.test(text)
}

type CoreWordMeta = {
  meaning: string
  note?: string
  extraRows?: Partial<Record<UltimateLanguageCode, Omit<UltimateDictRow, 'language' | 'speechLang'>[]>>
}

// Compact built-in Top 100 HaVen storytelling words (fast, family-friendly, zero bloat)
export const TOP_100_HAVEN_WORDS: Record<string, CoreWordMeta> = {
  love: {
    meaning: 'Deep affection, care, and devotion of the heart.',
    extraRows: {
      ja: [
        { word: 'Aishiteru', script: '愛してる', pronunciation: '/aye-SHEE-teh-roo/', register: 'Formal / Deep', whenToUse: 'Deep, serious romantic love — wedding / lifetime' },
        { word: 'Daisuki', script: '大好き', pronunciation: '/dye-SKI/', register: 'Casual / Sweet', whenToUse: 'Sweet everyday love — couples, friends, family', mostCommon: true },
        { word: 'Suki', script: '好き', pronunciation: '/SOO-kee/', register: 'Crush', whenToUse: 'I like you — crush, first confession' },
      ],
    },
  },
  friend: { meaning: 'A trusted companion who walks beside you with kindness.' },
  star: { meaning: 'A bright point of light shining in the night sky; a symbol of guidance.' },
  moon: { meaning: 'The silver orb of night that lights quiet skies and tides.' },
  light: { meaning: 'Brightness that reveals, warms, and brings clarity.' },
  dark: { meaning: 'Absence of light; quiet night or mystery.' },
  hope: { meaning: 'Warm trust and expectation that good things are ahead.' },
  dream: { meaning: 'A vision of sleep or a cherished wish of the heart.' },
  brave: { meaning: 'Showing quiet courage even when something feels scary.' },
  home: { meaning: 'A place of warmth, belonging, and safe rest.' },
  heart: { meaning: 'The center of love, courage, and deep feeling.' },
  soul: { meaning: 'The inner spirit and living essence of a person.' },
  peace: { meaning: 'Gentle stillness, harmony, and freedom from worry.' },
  joy: { meaning: 'Deep, bright gladness of heart.' },
  song: { meaning: 'Words set to melody; music carried by voice.' },
  story: { meaning: 'A tale told to share wonder, memory, or truth.' },
  cloud: { meaning: 'A drifting tuft of mist floating gently across the sky.' },
  water: { meaning: 'Clear flowing life in rivers, rain, and seas.' },
  fire: { meaning: 'Warm glowing flame that gives light and heat.' },
  wind: { meaning: 'Moving air; a gentle breeze or rushing gale.' },
  night: { meaning: 'The quiet dark hours between sunset and dawn.' },
  day: { meaning: 'The sunlit hours of waking, work, and life.' },
  king: { meaning: 'A sovereign ruler or noble leader.' },
  queen: { meaning: 'A royal woman who rules with grace and strength.' },
  child: { meaning: 'A young boy or girl full of curiosity and wonder.' },
  mother: { meaning: 'A nurturing woman who gives life, care, and shelter.' },
  father: { meaning: 'A guiding, protective dad who cares for his family.' },
  sister: {
    meaning: 'A female sibling or close sisterly bond.',
    extraRows: {
      ja: [
        { word: 'Oneesan', script: 'お姉さん', pronunciation: '/oh-NEH-sahn/', register: 'Formal', whenToUse: 'Respectful older sister' },
        { word: 'Imouto', script: '妹', pronunciation: '/ee-MOH-toh/', register: 'Casual / Sweet', whenToUse: 'Younger sister', mostCommon: true },
      ],
      af: [{ word: 'Suster / Sussie', script: 'Suster / Sussie', pronunciation: '/SEES-ter / SOO-see/', register: 'Casual / Sweet', whenToUse: 'Suster (formal) · Sussie (sweet casual)', mostCommon: true }],
      fr: [{ word: 'Sœur', script: 'Sœur', pronunciation: '/sur/', register: 'Casual / Sweet', whenToUse: 'Everyday sister', mostCommon: true }],
      es: [{ word: 'Hermana', script: 'Hermana', pronunciation: '/air-MAH-nah/', register: 'Casual / Sweet', whenToUse: 'Sister (Hermanita = sweet little sister)', mostCommon: true }],
    },
  },
  brother: {
    meaning: 'A male sibling or loyal brotherly bond.',
    extraRows: {
      ja: [
        { word: 'Oniisan', script: 'お兄さん', pronunciation: '/oh-NEE-sahn/', register: 'Formal', whenToUse: 'Respectful older brother' },
        { word: 'Otouto', script: '弟', pronunciation: '/oh-TOH-toh/', register: 'Casual / Sweet', whenToUse: 'Younger brother', mostCommon: true },
      ],
      af: [{ word: 'Broer / Boetie', script: 'Broer / Boetie', pronunciation: '/broor / BOO-tee/', register: 'Casual / Sweet', whenToUse: 'Broer (standard) · Boetie (warm South African casual)', mostCommon: true }],
      fr: [{ word: 'Frère', script: 'Frère', pronunciation: '/frair/', register: 'Casual / Sweet', whenToUse: 'Everyday brother', mostCommon: true }],
      es: [{ word: 'Hermano', script: 'Hermano', pronunciation: '/air-MAH-noh/', register: 'Casual / Sweet', whenToUse: 'Brother', mostCommon: true }],
    },
  },
  book: {
    meaning: 'Bound pages carrying stories, knowledge, and imagination.',
    extraRows: {
      ja: [{ word: 'Hon', script: '本', pronunciation: '/hohn/', register: 'Casual / Sweet', whenToUse: 'Everyday word for book', mostCommon: true }],
      af: [{ word: 'Boek', script: 'Boek', pronunciation: '/book/', register: 'Casual / Sweet', whenToUse: 'Everyday word for book', mostCommon: true }],
      fr: [{ word: 'Livre', script: 'Livre', pronunciation: '/leevr/', register: 'Casual / Sweet', whenToUse: 'Everyday word for book', mostCommon: true }],
      es: [{ word: 'Libro', script: 'Libro', pronunciation: '/LEE-broh/', register: 'Casual / Sweet', whenToUse: 'Everyday word for book', mostCommon: true }],
      ko: [{ word: 'Chaek', script: '책', pronunciation: '/chek/', register: 'Casual / Sweet', whenToUse: 'Everyday word for book', mostCommon: true }],
      ar: [{ word: 'Kitab', script: 'كتاب', pronunciation: '/kee-TAHB/', register: 'Formal', whenToUse: 'Standard book', mostCommon: true }],
      he: [{ word: 'Sefer', script: 'ספר', pronunciation: '/SEH-fair/', register: 'Formal', whenToUse: 'Book / scroll', mostCommon: true }],
    },
  },
  write: {
    meaning: 'To shape thoughts and stories into words on a page.',
    extraRows: {
      ja: [{ word: 'Kaku', script: '書く', pronunciation: '/KAH-koo/', register: 'Casual / Sweet', whenToUse: 'To write (Kakimasu = polite)', mostCommon: true }],
      af: [{ word: 'Skryf', script: 'Skryf', pronunciation: '/skrayf/', register: 'Casual / Sweet', whenToUse: 'To write', mostCommon: true }],
      fr: [{ word: 'Écrire', script: 'Écrire', pronunciation: '/ay-KREER/', register: 'Casual / Sweet', whenToUse: 'To write', mostCommon: true }],
      es: [{ word: 'Escribir', script: 'Escribir', pronunciation: '/ehs-kree-BEER/', register: 'Casual / Sweet', whenToUse: 'To write', mostCommon: true }],
    },
  },
  read: {
    meaning: 'To explore written words and step into another world.',
    extraRows: {
      ja: [{ word: 'Yomu', script: '読む', pronunciation: '/YOH-moo/', register: 'Casual / Sweet', whenToUse: 'To read (Yomimasu = polite)', mostCommon: true }],
      af: [{ word: 'Lees', script: 'Lees', pronunciation: '/lees/', register: 'Casual / Sweet', whenToUse: 'To read', mostCommon: true }],
      fr: [{ word: 'Lire', script: 'Lire', pronunciation: '/leer/', register: 'Casual / Sweet', whenToUse: 'To read', mostCommon: true }],
      es: [{ word: 'Leer', script: 'Leer', pronunciation: '/leh-AIR/', register: 'Casual / Sweet', whenToUse: 'To read', mostCommon: true }],
    },
  },
  magic: {
    meaning: 'Enchanting wonder that feels beyond ordinary rules.',
    extraRows: {
      ja: [{ word: 'Mahou', script: '魔法', pronunciation: '/mah-HOH/', register: 'Casual / Sweet', whenToUse: 'Storybook magic / enchantment', mostCommon: true }],
      af: [{ word: 'Towerkuns', script: 'Towerkuns', pronunciation: '/TOH-ver-kuhns/', register: 'Casual / Sweet', whenToUse: 'Storybook magic', mostCommon: true }],
      fr: [{ word: 'Magie', script: 'Magie', pronunciation: '/mah-ZHEE/', register: 'Casual / Sweet', whenToUse: 'Magic, wonder', mostCommon: true }],
      es: [{ word: 'Magia', script: 'Magia', pronunciation: '/MAH-hyah/', register: 'Casual / Sweet', whenToUse: 'Magic, enchantment', mostCommon: true }],
    },
  },
  secret: {
    meaning: 'Something kept private, hidden, or shared only with trusted ones.',
    extraRows: {
      ja: [{ word: 'Himitsu', script: '秘密', pronunciation: '/hee-MEE-tsoo/', register: 'Casual / Sweet', whenToUse: 'Secret', mostCommon: true }],
      af: [{ word: 'Geheim', script: 'Geheim', pronunciation: '/kheh-HAYM/', register: 'Casual / Sweet', whenToUse: 'Secret', mostCommon: true }],
      fr: [{ word: 'Secret', script: 'Secret', pronunciation: '/suh-KREH/', register: 'Casual / Sweet', whenToUse: 'Secret', mostCommon: true }],
      es: [{ word: 'Secreto', script: 'Secreto', pronunciation: '/seh-KREH-toh/', register: 'Casual / Sweet', whenToUse: 'Secret', mostCommon: true }],
    },
  },
  fate: { meaning: 'Destiny; the unfolding path woven into a life.' },
  weird: { meaning: 'Unusually strange, quirky, or delightfully unexpected.' },
  happy: {
    meaning: 'Feeling bright gladness, warmth, and contentment.',
    extraRows: {
      ja: [
        { word: 'Shiawase', script: '幸せ', pronunciation: '/shee-ah-WAH-seh/', register: 'Formal / Deep', whenToUse: 'Deep lasting happiness' },
        { word: 'Ureshii', script: '嬉しい', pronunciation: '/oo-reh-SHEE/', register: 'Casual / Sweet', whenToUse: 'Glad / happy in the moment', mostCommon: true },
      ],
      af: [{ word: 'Gelukkig / Bly', script: 'Gelukkig / Bly', pronunciation: '/kheh-LEEK-ikh / blay/', register: 'Casual / Sweet', whenToUse: 'Gelukkig (deep happy) · Bly (glad)', mostCommon: true }],
    },
  },
  sad: {
    meaning: 'Feeling sorrow, heaviness, or tender longing.',
    extraRows: {
      ja: [{ word: 'Kanashii', script: '悲しい', pronunciation: '/kah-nah-SHEE/', register: 'Casual / Sweet', whenToUse: 'Sad, sorrowful', mostCommon: true }],
      af: [{ word: 'Hartseer', script: 'Hartseer', pronunciation: '/HAHRT-seer/', register: 'Casual / Sweet', whenToUse: 'Literally "heart-sore" — sad', mostCommon: true }],
    },
  },
  smile: {
    meaning: 'A warm curve of the lips showing kindness or happiness.',
    extraRows: {
      ja: [{ word: 'Egao', script: '笑顔', pronunciation: '/eh-GAH-oh/', register: 'Casual / Sweet', whenToUse: 'Warm smiling face', mostCommon: true }],
      af: [{ word: 'Glimlag', script: 'Glimlag', pronunciation: '/KHLEEM-lahkh/', register: 'Casual / Sweet', whenToUse: 'Gentle smile', mostCommon: true }],
    },
  },
  laugh: { meaning: 'A bright sound of joy and amusement.' },
  tear: { meaning: 'A clear drop falling from the eyes in sorrow or deep joy.' },
  hug: { meaning: 'A warm embrace holding someone close.' },
  kiss: { meaning: 'A tender touch of affection.' },
  beautiful: { meaning: 'Full of grace, radiance, and pleasing harmony.' },
  strong: { meaning: 'Steady, resilient, and full of inner or physical power.' },
  gentle: { meaning: 'Soft, kind, and careful in touch or spirit.' },
  kind: { meaning: 'Caring, generous, and thoughtful toward others.' },
  sky: { meaning: 'The wide expanse above holding sun, clouds, and stars.' },
  rain: { meaning: 'Fresh drops falling softly from clouds to nourish the earth.' },
  sun: { meaning: 'The golden star that warms the morning and lights the day.' },
  earth: { meaning: 'The living ground beneath our feet; our shared home.' },
  tree: { meaning: 'A rooted living shelter of trunk, branches, and leaves.' },
  flower: { meaning: 'A colorful blossom unfolding in sunlight.' },
  forest: { meaning: 'A quiet woodland filled with tall trees and rustling leaves.' },
  river: { meaning: 'A flowing stream journeying steadily toward the sea.' },
  ocean: { meaning: 'The vast deep sea stretching beyond the horizon.' },
  mountain: { meaning: 'A towering peak rising high into the clouds.' },
  road: { meaning: 'A winding path leading from one place to the next.' },
  door: { meaning: 'An opening into a new room, home, or possibility.' },
  window: { meaning: 'A frame of glass letting sunlight and sky indoors.' },
  lantern: { meaning: 'A warm handheld light guiding steps through the dark.' },
  candle: { meaning: 'A small steady flame glowing in a cozy room.' },
  shadow: { meaning: 'A soft silhouette cast wherever light meets form.' },
  whisper: { meaning: 'Words spoken very softly in quiet trust.' },
  voice: { meaning: 'The living sound that carries words, song, and feeling.' },
  memory: { meaning: 'A treasured moment kept alive inside the mind and heart.' },
  time: { meaning: 'The gentle flow of moments, seasons, and years.' },
  promise: { meaning: 'A faithful word given with honor and care.' },
  truth: { meaning: 'What is real, honest, and enduring.' },
  faith: { meaning: 'Deep trust in what is unseen and good.' },
  grace: { meaning: 'Unmerited kindness, elegance, and gentle favor.' },
  mercy: { meaning: 'Compassionate forgiveness and tender care.' },
  wonder: { meaning: 'Wide-eyed awe at something rare or magical.' },
  quiet: { meaning: 'Peaceful stillness free from noise and rush.' },
  warm: { meaning: 'Comfortably cozy in temperature or kindness.' },
  soft: { meaning: 'Gentle to the touch, ear, or heart.' },
  sweet: { meaning: 'Pleasant, tender, and endearing.' },
  gold: { meaning: 'Warm shining treasure; the color of starlight and sunrise.' },
  silver: { meaning: 'Cool moonlit sheen of pale metallic light.' },
  rose: { meaning: 'A fragrant layered blossom symbolizing love.' },
  bird: { meaning: 'A winged creature of sky and morning song.' },
  wing: { meaning: 'Feathered span that lifts flight into the air.' },
  feather: { meaning: 'A light, delicate plume — classic symbol of writing and flight.' },
  crown: { meaning: 'A royal circlet of honor and leadership.' },
  castle: { meaning: 'A storied stone fortress of towers and courtyards.' },
  garden: { meaning: 'A tended haven of flowers, green leaves, and quiet paths.' },
  town: { meaning: 'A cozy community of homes, lanes, and neighbors.' },
  journey: { meaning: 'A meaningful travel from beginning to discovery.' },
  adventure: { meaning: 'An exciting quest into the unknown.' },
  hero: { meaning: 'Someone who acts with courage and care for others.' },
  angel: { meaning: 'A heavenly messenger of light and protection.' },
  miracle: { meaning: 'An extraordinary moment of wonder beyond expectation.' },
  blessing: { meaning: 'A gracious gift of favor, peace, and goodwill.' },
  prayer: { meaning: 'A heartfelt whisper spoken in hope and reverence.' },
  gratitude: { meaning: 'Warm thankfulness for gifts big and small.' },
  forgive: { meaning: 'To release hurt and choose peace and mercy.' },
  heal: { meaning: 'To grow whole and gentle again after pain.' },
  sleep: { meaning: 'Deep peaceful rest for body and mind.' },
  wake: { meaning: 'To open one’s eyes to a fresh new morning.' },
  dawn: { meaning: 'The first soft blush of morning light across the sky.' },
  dusk: { meaning: 'The quiet lavender twilight as evening settles in.' },
  courage: { meaning: 'Steadfast strength of heart in the face of fear.' },
  wisdom: { meaning: 'Clear understanding shaped by patience and experience.' },
  beauty: { meaning: 'Harmony and radiance that stirs quiet delight.' },
  silence: { meaning: 'Calm, unbroken stillness where thoughts can breathe.' },
  spark: { meaning: 'A tiny bright flash that begins a flame or idea.' },
  glow: { meaning: 'A soft, steady radiance of warmth and light.' },
  mist: { meaning: 'A delicate veil of cool droplets hovering above dawn fields.' },
  snow: { meaning: 'Soft white crystals drifting silently from winter clouds.' },
  autumn: { meaning: 'The golden season of crisp air and falling leaves.' },
  spring: { meaning: 'The bright season of blossoms, rain, and new beginnings.' },
  summer: { meaning: 'The warm sun-drenched season of long golden days.' },
  winter: { meaning: 'The quiet frosty season of cozy blankets and hearth light.' },
  compass: { meaning: 'A faithful guide pointing toward true north.' },
  map: { meaning: 'A drawn chart of hidden paths, towns, and starlight.' },
  key: { meaning: 'A small instrument that unlocks a hidden door or secret.' },
  bridge: { meaning: 'A crossing that joins two separated shores.' },
  island: { meaning: 'A quiet sanctuary surrounded by open water.' },
  haven: { meaning: 'A safe, peaceful shelter for rest, stories, and belonging.' },
  letter: { meaning: 'Written words folded with care for someone dear.' },
  poem: { meaning: 'Measured words painted with rhythm, music, and feeling.' },
}

// Lookup built-in Top 100 + Ancient + Phrasebook rows for a word & target language
export function getBuiltInUltimateRows(
  rawWord: string,
  langCode: UltimateLanguageCode
): { isTop100: boolean; englishSummary?: string; rows: UltimateDictRow[] } {
  const key = normalizePhraseKey(rawWord)
  const langMeta = ULTIMATE_LANGUAGES.find((l) => l.code === langCode)
  const langLabel = langMeta?.label ?? langCode
  const speechLang = langMeta?.speechLang
  const topMeta = TOP_100_HAVEN_WORDS[key]

  const rows: UltimateDictRow[] = []
  const seen = new Set<string>()
  const pushUnique = (row: UltimateDictRow) => {
    const dedupe = `${row.language.toLowerCase()}::${row.word.toLowerCase()}::${row.script.toLowerCase()}`
    if (seen.has(dedupe)) return
    seen.add(dedupe)
    rows.push(row)
  }

  // 1) Curated extra rows from TOP_100_HAVEN_WORDS
  const extra = topMeta?.extraRows?.[langCode]
  if (extra) {
    for (const item of extra) {
      pushUnique({ ...item, language: langLabel, speechLang })
    }
  }

  // 2) Nuances from EXTENDED_NUANCES (exact or "i love you" alias for "love")
  const nuanceLookupKey = key === 'love' ? 'i love you' : key
  const nuanceMatches = EXTENDED_NUANCES[nuanceLookupKey]?.[langCode] ?? lookupPhrasebook(key, langCode)?.nuances
  if (nuanceMatches) {
    for (const n of nuanceMatches) {
      const register = n.tags.join(' / ') || 'Casual'
      pushUnique({
        language: langLabel,
        word: n.version,
        script: n.script,
        pronunciation: n.pronunciation.startsWith('/') ? n.pronunciation : `/${n.pronunciation}/`,
        register,
        whenToUse: n.whenToUse,
        mostCommon: n.mostCommon,
        speechLang,
      })
    }
  }

  // 3) Ancient Words rows (Aramaic, Hebrew, Old Greek, Scottish, Old English/Germanic)
  const ancient = lookupAncientWord(key)
  if (ancient) {
    // Prioritize Aramaic, Hebrew, Old Greek first for clean storytelling insight, then Scottish & Germanic
    const ancientPriority: Record<string, number> = {
      Aramaic: 0,
      Hebrew: 1,
      'Old Greek': 2,
      Scottish: 3,
      'Old English / Germanic': 4,
    }
    const sortedAncient = [...ancient.entries].sort(
      (a, b) => (ancientPriority[a.language] ?? 9) - (ancientPriority[b.language] ?? 9)
    )
    for (const entry of sortedAncient) {
      pushUnique({
        language: entry.language,
        word: entry.oldWord,
        script: entry.oldWord,
        pronunciation: entry.pronunciation,
        register: 'Ancient',
        whenToUse: entry.meaning,
      })
    }
  }

  return {
    isTop100: Boolean(topMeta),
    englishSummary: topMeta?.meaning,
    rows,
  }
}

export function readUltimateCache(
  word: string,
  langCode: UltimateLanguageCode
): UltimateCachedResult | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(ULTIMATE_CACHE_KEY)
    if (!raw) return null
    const map = JSON.parse(raw) as Record<string, UltimateCachedResult>
    const key = `${normalizePhraseKey(word)}::${langCode}`
    return map[key] ?? null
  } catch {
    return null
  }
}

export function writeUltimateCache(entry: UltimateCachedResult): void {
  if (typeof window === 'undefined') return
  try {
    const raw = window.localStorage.getItem(ULTIMATE_CACHE_KEY)
    const map: Record<string, UltimateCachedResult> = raw ? (JSON.parse(raw) as Record<string, UltimateCachedResult>) : {}
    const key = `${normalizePhraseKey(entry.word)}::${entry.languageCode}`
    map[key] = entry
    const keys = Object.keys(map)
    if (keys.length > MAX_CACHE_ENTRIES) {
      keys
        .sort((a, b) => (map[a]?.cachedAt ?? 0) - (map[b]?.cachedAt ?? 0))
        .slice(0, keys.length - MAX_CACHE_ENTRIES)
        .forEach((oldest) => {
          delete map[oldest]
        })
    }
    window.localStorage.setItem(ULTIMATE_CACHE_KEY, JSON.stringify(map))
  } catch {
    // ignore storage quota errors
  }
}
