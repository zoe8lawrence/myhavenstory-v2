'use client'

import { PointerEvent, useEffect, useRef, useState } from 'react'
import {
  BookOpen,
  Check,
  Copy,
  Eraser,
  ExternalLink,
  Globe,
  Highlighter,
  Lock,
  Maximize2,
  Mic,
  Minus,
  PenTool,
  Plus,
  RotateCcw,
  Sparkles,
  Type,
  Volume2,
  Wrench,
} from 'lucide-react'
import { lookupAncientWord, type AncientWordEntry } from '@/lib/ancientWords'
import {
  lookupNuances,
  lookupPhrasebook,
  NUANCE_LANGUAGES,
  NUANCE_QUICK_PHRASES,
  type NuanceLanguageCode,
  type NuanceRow,
  type NuanceTag,
} from '@/lib/translatePhrasebook'
import {
  capitalizeDisplayWord,
  formatUltimatePronunciation,
  getBuiltInUltimateRows,
  isUltimateSafeText,
  readUltimateCache,
  ULTIMATE_API_LANG_CODE,
  ULTIMATE_LANGUAGES,
  writeUltimateCache,
  type UltimateDictRow,
  type UltimateLanguageCode,
} from '@/lib/ultimateDictionary'
import {
  STYLUS_COLORS,
  type StylusColor,
  type StylusPressure,
  type StylusThickness,
  type StylusTool,
  type WriteTab,
} from '@/lib/writeData'

type StylusPanelProps = {
  tab: WriteTab
  noteText: string
  onNoteChange: (value: string) => void
  sketchDataUrl?: string
  onSketchChange: (dataUrl: string) => void
  color: StylusColor
  onColorChange: (color: StylusColor) => void
  highlighterColor: StylusColor
  onHighlighterColorChange: (color: StylusColor) => void
  tool: StylusTool
  onToolChange: (tool: StylusTool) => void
  thickness: StylusThickness
  onThicknessChange: (thickness: StylusThickness) => void
  pressure: StylusPressure
  onPressureChange: (pressure: StylusPressure) => void
  palmRejection: boolean
  onPalmRejectionChange: (enabled: boolean) => void
  fontSize: number
  onFontSizeChange: (size: number) => void
  isSpeaking: boolean
  onToggleSpeak: () => void
  onTranslate: () => void
  onTranscribe: () => void
  onDictionaryLookup: (word: string) => void
  onInsertTranscript?: (text: string) => void
  onOpenFocusMode?: () => void
  isWriter?: boolean
  onRequestUnlock?: (feature: string) => void
}

type DictionaryDefinitionItem = {
  definition: string
  example?: string
}

type DictionaryMeaningItem = {
  partOfSpeech: string
  isOldOrRare?: boolean
  definitions: DictionaryDefinitionItem[]
}

type DictionaryResult = {
  word: string
  pronunciation?: string
  meanings: DictionaryMeaningItem[]
}

const PART_OF_SPEECH_PRIORITY: Record<string, number> = {
  adjective: 0,
  verb: 1,
  noun: 3,
}

function getPartOfSpeechRank(pos: string): number {
  const key = pos.trim().toLowerCase()
  return key in PART_OF_SPEECH_PRIORITY ? PART_OF_SPEECH_PRIORITY[key] : 2
}

const UNSAFE_DICTIONARY_PATTERN =
  /\b(vagina|penis|vulva|clitoris|scrotum|testicles?|genitals?|sexual(?:ly|ity)?|porn(?:ography|ographic)?|vulgar(?:ity)?|offensive|derogatory|profanity|obscene|lewd|erotic|intercourse|coitus|copulat(?:e|ion)|fornicat(?:e|ion)|masturbat(?:e|ion)|orgasm|prostitut(?:e|ion)|brothel|whore|slut|fuck(?:ing|ed|er)?|shit(?:ty)?|bitch|bastard|cunt|pussy|asshole|dick|cock|tits|boobs|anus|rectum|feces|excrement|semen|sperm|fetish|horny|taboo|slang\s+for\s+genitals|sex\s+organ|reproductive\s+organ|female\s+anatomy|male\s+anatomy)\b/i

const OLD_OR_RARE_PATTERN =
  /^\((archaic|obsolete|dated|rare|historical|dialect|scottish|poetic|now rare)\b|\b(archaic|obsolete|rare)\b/i

const HIDE_NOUN_IN_MODERN = new Set(['strange', 'weird'])

function isFamilyFriendlyText(text: string): boolean {
  return !UNSAFE_DICTIONARY_PATTERN.test(text)
}

type DictionaryApiEntry = {
  word?: string
  phonetic?: string
  phonetics?: { text?: string }[]
  meanings?: {
    partOfSpeech?: string
    definitions?: {
      definition?: string
      example?: string
    }[]
  }[]
}

type MyMemoryMatch = {
  translation?: string
  match?: number
  quality?: number | string
}

type MyMemoryApiResponse = {
  responseStatus?: number | string
  responseData?: {
    translatedText?: string
  }
  matches?: MyMemoryMatch[]
}

type TranslationDisplay = {
  script: string
  pronunciation: string
  englishMeaning: string
  tags: NuanceTag[]
}

type JishoApiResponse = {
  data?: {
    is_common?: boolean
    japanese?: { word?: string; reading?: string }[]
    senses?: { english_definitions?: string[]; tags?: string[]; parts_of_speech?: string[] }[]
  }[]
}

type GlosbeApiResponse = {
  tuc?: {
    phrase?: { text?: string }
    meanings?: { text?: string }[]
  }[]
}

const TRANSLATE_LANGUAGES = [
  { code: 'en', label: 'English', speechLang: 'en-US' },
  { code: 'af', label: 'Afrikaans', speechLang: 'af-ZA' },
  { code: 'zu', label: 'Zulu', speechLang: 'zu-ZA' },
  { code: 'xh', label: 'Xhosa', speechLang: 'xh-ZA' },
  { code: 'st', label: 'Sotho', speechLang: 'st-ZA' },
  { code: 'fr', label: 'French', speechLang: 'fr-FR' },
  { code: 'es', label: 'Spanish', speechLang: 'es-ES' },
  { code: 'pt', label: 'Portuguese', speechLang: 'pt-PT' },
  { code: 'de', label: 'German', speechLang: 'de-DE' },
  { code: 'ta', label: 'Tamil', speechLang: 'ta-IN' },
  { code: 'ar', label: 'Arabic', speechLang: 'ar-SA' },
  { code: 'ko', label: 'Korean', speechLang: 'ko-KR' },
  { code: 'ja', label: 'Japanese', speechLang: 'ja-JP' },
  { code: 'zh-CN', label: 'Chinese (Mandarin)', speechLang: 'zh-CN' },
  { code: 'hi', label: 'Hindi', speechLang: 'hi-IN' },
  { code: 'ru', label: 'Russian', speechLang: 'ru-RU' },
  { code: 'it', label: 'Italian', speechLang: 'it-IT' },
  { code: 'nl', label: 'Dutch', speechLang: 'nl-NL' },
  { code: 'sw', label: 'Swahili', speechLang: 'sw-KE' },
  { code: 'sn', label: 'Shona', speechLang: 'sn-ZW' },
  { code: 'he', label: 'Hebrew', speechLang: 'he-IL' },
] as const

type ToolTab = 'translate' | 'nuances' | 'dictionary' | 'transcribe'
type DictionarySubTab = 'ultimate' | 'modern' | 'ancient'

const ULTIMATE_QUICK_WORDS = ['love', 'star', 'brave', 'hope', 'friend', 'weird'] as const

interface BrowserSpeechRecognitionAlternative {
  transcript: string
}

interface BrowserSpeechRecognitionResult {
  isFinal: boolean
  0: BrowserSpeechRecognitionAlternative
}

interface BrowserSpeechRecognitionEvent {
  resultIndex: number
  results: ArrayLike<BrowserSpeechRecognitionResult>
}

interface BrowserSpeechRecognitionErrorEvent {
  error: string
}

interface BrowserSpeechRecognition {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null
  onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition

type WindowWithSpeechRecognition = Window & {
  SpeechRecognition?: SpeechRecognitionCtor
  webkitSpeechRecognition?: SpeechRecognitionCtor
}

const CYRILLIC_MAP: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'ye', ё: 'yo', ж: 'zh', з: 'z',
  и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r',
  с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh',
  щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
}

const HEBREW_MAP: Record<string, string> = {
  א: 'a', ב: 'b', ג: 'g', ד: 'd', ה: 'h', ו: 'v', ז: 'z', ח: 'kh', ט: 't',
  י: 'y', כ: 'k', ך: 'kh', ל: 'l', מ: 'm', ם: 'm', נ: 'n', ן: 'n', ס: 's',
  ע: 'a', פ: 'p', ף: 'f', צ: 'ts', ץ: 'ts', ק: 'k', ר: 'r', ש: 'sh', ת: 't',
}

const ARABIC_MAP: Record<string, string> = {
  ا: 'a', أ: 'a', إ: 'i', آ: 'aa', ب: 'b', ت: 't', ث: 'th', ج: 'j', ح: 'h',
  خ: 'kh', د: 'd', ذ: 'dh', ر: 'r', ز: 'z', س: 's', ش: 'sh', ص: 's', ض: 'd',
  ط: 't', ظ: 'z', ع: 'a', غ: 'gh', ف: 'f', ق: 'q', ك: 'k', ل: 'l', م: 'm',
  ن: 'n', ه: 'h', و: 'w', ي: 'y', ى: 'a', ة: 'a',
}

const HANGUL_L = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h']
const HANGUL_V = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i']
const HANGUL_T = ['', 'k', 'k', 'k', 'n', 'n', 'n', 't', 'l', 'l', 'l', 'l', 'l', 'l', 'l', 'l', 'm', 'p', 'p', 't', 't', 'ng', 't', 't', 'k', 't', 'p', 't']

function romanizeHangul(input: string): string {
  let out = ''
  for (const ch of input) {
    const code = ch.charCodeAt(0)
    if (code >= 0xac00 && code <= 0xd7a3) {
      const idx = code - 0xac00
      const l = Math.floor(idx / 588)
      const v = Math.floor((idx % 588) / 28)
      const t = idx % 28
      out += `${HANGUL_L[l]}${HANGUL_V[v]}${HANGUL_T[t]}`
    } else {
      out += ch
    }
  }
  return out
}

function getPronunciationHint(text: string, langCode: string): string | null {
  const trimmed = text.trim()
  if (!trimmed) return null
  if (langCode === 'ru') {
    const mapped = Array.from(trimmed.toLowerCase())
      .map((c) => CYRILLIC_MAP[c] ?? c)
      .join('')
    return mapped !== trimmed.toLowerCase() ? `/${mapped}/` : null
  }
  if (langCode === 'ko') {
    const mapped = romanizeHangul(trimmed)
    return mapped !== trimmed ? `/${mapped}/` : null
  }
  if (langCode === 'he') {
    const mapped = Array.from(trimmed)
      .map((c) => HEBREW_MAP[c] ?? c)
      .join('')
    return mapped !== trimmed ? `/${mapped}/` : null
  }
  if (langCode === 'ar') {
    const mapped = Array.from(trimmed)
      .map((c) => ARABIC_MAP[c] ?? c)
      .join('')
    return mapped !== trimmed ? `/${mapped}/` : null
  }
  if (['ja', 'zh-CN', 'hi', 'ta'].includes(langCode)) {
    return 'Click Listen to hear pronunciation'
  }
  return null
}

const ANCIENT_SUGGESTIONS = ['love', 'hope', 'star', 'brave', 'weird', 'friend'] as const

function readMainSelectedText(): string {
  if (typeof window === 'undefined') return ''
  const activeEl = document.activeElement
  if (
    activeEl &&
    activeEl.closest('main') &&
    (activeEl instanceof HTMLTextAreaElement || activeEl instanceof HTMLInputElement)
  ) {
    const start = activeEl.selectionStart ?? 0
    const end = activeEl.selectionEnd ?? 0
    if (end > start) {
      return activeEl.value.slice(start, end).trim()
    }
  }
  const selection = window.getSelection()
  const text = selection?.toString().trim() ?? ''
  if (!text) return ''
  const anchorNode = selection?.anchorNode
  const anchorEl =
    anchorNode instanceof Element ? anchorNode : anchorNode?.parentElement ?? null
  if (anchorEl && anchorEl.closest('aside')) return ''
  return text
}

export function StylusPanel({
  tab,
  noteText,
  onNoteChange,
  sketchDataUrl,
  onSketchChange,
  color,
  onColorChange,
  highlighterColor,
  onHighlighterColorChange,
  tool,
  onToolChange,
  thickness,
  onThicknessChange,
  pressure,
  onPressureChange,
  palmRejection,
  onPalmRejectionChange,
  fontSize,
  onFontSizeChange,
  isSpeaking,
  onToggleSpeak,
  onTranslate,
  onTranscribe,
  onDictionaryLookup,
  onInsertTranscript,
  onOpenFocusMode,
  isWriter = true,
  onRequestUnlock,
}: StylusPanelProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const drawingRef = useRef(false)
  const lastPointRef = useRef<{ x: number; y: number } | null>(null)
  const capturedSelectionRef = useRef('')
  const dictRequestIdRef = useRef(0)
  const ultimateRequestIdRef = useRef(0)
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null)
  const wantsListeningRef = useRef(false)

  const [activeToolTab, setActiveToolTab] = useState<ToolTab>('dictionary')
  const [dictSubTab, setDictSubTab] = useState<DictionarySubTab>('ultimate')

  const [ultimateWord, setUltimateWord] = useState('love')
  const [ultimateLang, setUltimateLang] = useState<UltimateLanguageCode>('ja')
  const [ultimateLoading, setUltimateLoading] = useState(false)
  const [ultimateRows, setUltimateRows] = useState<UltimateDictRow[]>(
    () => getBuiltInUltimateRows('love', 'ja').rows
  )
  const [ultimateEnglishSummary, setUltimateEnglishSummary] = useState<string>(
    () => getBuiltInUltimateRows('love', 'ja').englishSummary ?? ''
  )
  const [ultimateFromCache, setUltimateFromCache] = useState(false)
  const [ultimateWiktionaryWord, setUltimateWiktionaryWord] = useState('')

  const [dictWord, setDictWord] = useState('')
  const [dictLoading, setDictLoading] = useState(false)
  const [dictEntry, setDictEntry] = useState<DictionaryResult | null>(null)
  const [dictError, setDictError] = useState('')

  const [ancientWord, setAncientWord] = useState('weird')
  const [ancientResult, setAncientResult] = useState<{ key: string; entries: AncientWordEntry[] } | null>(
    () => lookupAncientWord('weird')
  )
  const [ancientError, setAncientError] = useState('')

  const [translateInput, setTranslateInput] = useState('')
  const [fromLang, setFromLang] = useState('en')
  const [toLang, setToLang] = useState<string>('af')
  const [translateLoading, setTranslateLoading] = useState(false)
  const [translationResult, setTranslationResult] = useState<TranslationDisplay | null>(null)
  const [translateError, setTranslateError] = useState('')
  const [copiedTranslation, setCopiedTranslation] = useState(false)

  const [nuanceInput, setNuanceInput] = useState('I love you')
  const [nuanceLang, setNuanceLang] = useState<NuanceLanguageCode>('ja')
  const [nuanceLoading, setNuanceLoading] = useState(false)
  const [nuanceRows, setNuanceRows] = useState<NuanceRow[]>(
    () => lookupNuances('I love you', 'ja') ?? []
  )
  const [nuanceError, setNuanceError] = useState('')

  const [isTranscribing, setIsTranscribing] = useState(false)
  const [transcriptFinal, setTranscriptFinal] = useState('')
  const [transcriptInterim, setTranscriptInterim] = useState('')
  const [transcribeError, setTranscribeError] = useState('')
  const [copiedTranscript, setCopiedTranscript] = useState(false)

  useEffect(() => {
    return () => {
      wantsListeningRef.current = false
      recognitionRef.current?.stop()
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    if (!sketchDataUrl) return
    const img = new window.Image()
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    }
    img.src = sketchDataUrl
  }, [sketchDataUrl, tab])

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
    if (palmRejection && event.pointerType === 'touch' && (event.width > 32 || event.height > 32)) {
      return
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    drawingRef.current = true
    lastPointRef.current = getPoint(event)
  }

  const handlePointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || !lastPointRef.current) return

    const next = getPoint(event)
    ctx.save()
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    const widthScale = thickness === 'thin' ? 1.8 : thickness === 'thick' ? 5.2 : 3
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out'
      ctx.lineWidth = thickness === 'thin' ? 10 : thickness === 'thick' ? 22 : 15
      ctx.globalAlpha = 1
    } else if (tool === 'highlighter') {
      ctx.globalCompositeOperation = 'source-over'
      ctx.strokeStyle = highlighterColor
      ctx.lineWidth = thickness === 'thin' ? 9 : thickness === 'thick' ? 18 : 13
      ctx.globalAlpha = 0.45
    } else {
      ctx.globalCompositeOperation = 'source-over'
      ctx.strokeStyle = color
      ctx.lineWidth = widthScale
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
    if (!drawingRef.current) return
    drawingRef.current = false
    lastPointRef.current = null
    const canvas = canvasRef.current
    if (canvas) {
      onSketchChange(canvas.toDataURL('image/png'))
    }
  }

  const clearCanvas = () => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }
    onSketchChange('')
  }

  const captureSelectionBeforeBlur = () => {
    capturedSelectionRef.current = readMainSelectedText()
  }

  const lookupDictionary = async (rawWord: string) => {
    const cleaned = rawWord.trim()
    if (!cleaned) return
    const requestId = ++dictRequestIdRef.current
    setDictLoading(true)
    setDictError('')
    setDictEntry(null)
    try {
      const response = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(cleaned)}`
      )
      if (requestId !== dictRequestIdRef.current) return
      if (!response.ok) {
        setDictError(`No definition found for '${cleaned}'.`)
        return
      }
      const data = (await response.json()) as DictionaryApiEntry[]
      if (requestId !== dictRequestIdRef.current) return
      if (!Array.isArray(data) || !data.length) {
        setDictError(`No definition found for '${cleaned}'.`)
        return
      }

      const resolvedWord = data.find((item) => Boolean(item.word))?.word || cleaned
      const normalizedWord = resolvedWord.trim().toLowerCase()
      const pronunciation =
        data
          .map(
            (item) =>
              item.phonetic?.trim() ||
              item.phonetics?.find((p) => Boolean(p.text?.trim()))?.text?.trim() ||
              ''
          )
          .find(Boolean) || undefined

      const groupedByPos = new Map<
        string,
        {
          partOfSpeech: string
          order: number
          rawDefs: DictionaryDefinitionItem[]
          seenDefs: Set<string>
        }
      >()
      let posCounter = 0

      for (const entry of data) {
        for (const meaning of entry.meanings ?? []) {
          const partOfSpeech = (meaning.partOfSpeech ?? '').trim()
          const posKey = partOfSpeech.toLowerCase()
          if (!posKey) continue
          if (posKey === 'noun' && HIDE_NOUN_IN_MODERN.has(normalizedWord)) continue

          const safeDefs = (meaning.definitions ?? []).filter((d) => {
            const text = d.definition?.trim() ?? ''
            if (!text) return false
            if (!isFamilyFriendlyText(text)) return false
            if (/\((vulgar|offensive|derogatory|obscene|taboo)\b/i.test(text)) return false
            return true
          })
          if (!safeDefs.length) continue

          let group = groupedByPos.get(posKey)
          if (!group) {
            group = {
              partOfSpeech,
              order: posCounter++,
              rawDefs: [],
              seenDefs: new Set<string>(),
            }
            groupedByPos.set(posKey, group)
          }

          for (const d of safeDefs) {
            const defText = (d.definition ?? '').trim()
            const key = defText.toLowerCase()
            if (group.seenDefs.has(key)) continue
            group.seenDefs.add(key)
            const rawExample = d.example?.trim()
            const safeExample =
              rawExample && isFamilyFriendlyText(rawExample) ? rawExample : undefined
            group.rawDefs.push({ definition: defText, example: safeExample })
          }
        }
      }

      const collected: { item: DictionaryMeaningItem; order: number }[] = []
      for (const [posKey, group] of Array.from(groupedByPos.entries())) {
        if (!group.rawDefs.length) continue
        const orderedDefs = [
          ...group.rawDefs.filter((d) => !OLD_OR_RARE_PATTERN.test(d.definition)),
          ...group.rawDefs.filter((d) => OLD_OR_RARE_PATTERN.test(d.definition)),
        ].slice(0, 2)

        const isOldOrRare =
          posKey === 'noun' && orderedDefs.every((d) => OLD_OR_RARE_PATTERN.test(d.definition))

        collected.push({
          item: {
            partOfSpeech: group.partOfSpeech,
            isOldOrRare,
            definitions: orderedDefs,
          },
          order: group.order,
        })
      }

      if (!collected.length) {
        setDictError(`No definition found for '${cleaned}'.`)
        return
      }

      collected.sort((a, b) => {
        const rankDiff =
          getPartOfSpeechRank(a.item.partOfSpeech) - getPartOfSpeechRank(b.item.partOfSpeech)
        return rankDiff !== 0 ? rankDiff : a.order - b.order
      })

      setDictEntry({
        word: resolvedWord,
        pronunciation,
        meanings: collected.map((entry) => entry.item),
      })
      onDictionaryLookup(resolvedWord)
    } catch {
      if (requestId !== dictRequestIdRef.current) return
      setDictError(`No definition found for '${cleaned}'.`)
    } finally {
      if (requestId === dictRequestIdRef.current) {
        setDictLoading(false)
      }
    }
  }

  const runAncientLookup = (rawWord: string) => {
    const cleaned = rawWord.trim()
    if (!cleaned) return
    const match = lookupAncientWord(cleaned)
    if (match) {
      setAncientResult(match)
      setAncientError('')
    } else {
      setAncientResult(null)
      setAncientError(
        `Ancient meaning coming soon for '${cleaned}' — try: love, hope, star, brave, weird, friend.`
      )
    }
  }

  const handleTranslateClick = () => {
    const selected = capturedSelectionRef.current || readMainSelectedText()
    capturedSelectionRef.current = ''
    setActiveToolTab('translate')
    if (selected) {
      setTranslateInput(selected)
      setTranslateError('')
    }
  }

  const lookupUltimateDictionary = async (rawWord: string, targetLang: UltimateLanguageCode) => {
    const cleaned = rawWord.trim()
    if (!cleaned) return
    const requestId = ++ultimateRequestIdRef.current
    setUltimateWiktionaryWord('')
    setUltimateFromCache(false)

    // 1) Instant localStorage cache hit
    const cached = readUltimateCache(cleaned, targetLang)
    if (cached && cached.rows.length > 0) {
      setUltimateRows(cached.rows)
      setUltimateEnglishSummary(cached.englishSummary ?? '')
      setUltimateFromCache(true)
      setUltimateLoading(false)
      return
    }

    setUltimateLoading(true)
    setUltimateRows([])
    setUltimateEnglishSummary('')

    const langMeta = ULTIMATE_LANGUAGES.find((l) => l.code === targetLang)
    const langLabel = langMeta?.label ?? targetLang
    const speechLang = langMeta?.speechLang
    const builtIn = getBuiltInUltimateRows(cleaned, targetLang)
    const normalizedLower = cleaned.toLowerCase()

    // 2) Try free APIs in parallel:
    //    - Japanese: Jisho
    //    - Non-Japanese: (a) MyMemory first, (b) Glosbe fallback
    //    - English meaning: DictionaryAPI
    const fetchTargetLangApi = async (): Promise<UltimateDictRow[]> => {
      if (targetLang === 'ja') {
        try {
          const res = await fetch(
            `https://jisho.org/api/v1/search/words?keyword=${encodeURIComponent(cleaned)}`
          )
          if (!res.ok) return []
          const data = (await res.json()) as JishoApiResponse
          const rows: UltimateDictRow[] = []
          for (const item of (data.data ?? []).slice(0, 2)) {
            const jp = item.japanese?.[0]
            const script = jp?.word || jp?.reading || ''
            const reading = jp?.reading || script
            const defs = (item.senses?.[0]?.english_definitions ?? [])
              .filter((d) => isUltimateSafeText(d))
              .slice(0, 2)
              .join('; ')
            if (!script || !defs) continue
            const rawTags = (item.senses?.[0]?.tags ?? []).join(' ').toLowerCase()
            const register = rawTags.includes('formal') || rawTags.includes('polite')
              ? 'Formal'
              : rawTags.includes('colloquial') || rawTags.includes('familiar')
                ? 'Casual'
                : item.is_common
                  ? 'Casual / Sweet'
                  : 'Modern'
            rows.push({
              language: langLabel,
              word: reading,
              script,
              pronunciation: `/${reading}/`,
              register,
              whenToUse: defs,
              speechLang,
            })
          }
          return rows
        } catch {
          return []
        }
      }

      // (a) MyMemory API first for all non-Japanese languages
      const apiCode = ULTIMATE_API_LANG_CODE[targetLang]
      try {
        const res = await fetch(
          `https://api.mymemory.translated.net/get?q=${encodeURIComponent(cleaned)}&langpair=${encodeURIComponent(`en|${apiCode}`)}`
        )
        if (res.ok) {
          const data = (await res.json()) as MyMemoryApiResponse
          const primary = data?.responseData?.translatedText?.trim() ?? ''
          if (Number(data?.responseStatus) === 200 && primary && isUltimateSafeText(primary)) {
            const script = primary.toLowerCase() === primary ? primary : primary
            const displayWord = capitalizeDisplayWord(primary)
            const hint = getPronunciationHint(primary, targetLang)
            const pronunciation = formatUltimatePronunciation(primary, targetLang, hint)
            return [
              {
                language: langLabel,
                word: displayWord,
                script: script.toLowerCase(),
                pronunciation,
                register: 'Casual',
                whenToUse: `Everyday ${langLabel} word for "${cleaned}"`,
                speechLang,
              },
            ]
          }
        }
      } catch {
        // fall through to Glosbe
      }

      // (b) Glosbe API fallback
      if (langMeta) {
        try {
          const res = await fetch(
            `https://glosbe.com/gapi/translate?from=eng&dest=${encodeURIComponent(langMeta.glosbeDest)}&format=json&phrase=${encodeURIComponent(cleaned)}`
          )
          if (res.ok) {
            const data = (await res.json()) as GlosbeApiResponse
            const rows: UltimateDictRow[] = []
            for (const item of (data.tuc ?? []).slice(0, 4)) {
              const script = item.phrase?.text?.trim() ?? ''
              if (!script || !isUltimateSafeText(script)) continue
              const rawMeaning = item.meanings?.[0]?.text?.trim() ?? ''
              const whenToUse =
                rawMeaning && isUltimateSafeText(rawMeaning)
                  ? rawMeaning
                  : `Everyday ${langLabel} word for "${cleaned}"`
              const hint = getPronunciationHint(script, targetLang)
              rows.push({
                language: langLabel,
                word: capitalizeDisplayWord(script),
                script: script.toLowerCase(),
                pronunciation: formatUltimatePronunciation(script, targetLang, hint),
                register: rows.length === 0 ? 'Casual' : 'Formal',
                whenToUse,
                speechLang,
              })
              if (rows.length >= 2) break
            }
            return rows
          }
        } catch {
          // graceful fallback to Wiktionary link
        }
      }
      return []
    }

    const fetchEnglishApi = async (): Promise<{
      summary?: string
      rows: UltimateDictRow[]
    }> => {
      try {
        const res = await fetch(
          `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(cleaned)}`
        )
        if (!res.ok) return { rows: [] }
        const data = (await res.json()) as DictionaryApiEntry[]
        if (!Array.isArray(data) || !data.length) return { rows: [] }

        const pron =
          data
            .map(
              (item) =>
                item.phonetic?.trim() ||
                item.phonetics?.find((p) => Boolean(p.text?.trim()))?.text?.trim() ||
                ''
            )
            .find(Boolean) || `/${cleaned}/`

        const safeDefs: { pos: string; def: string }[] = []
        for (const entry of data) {
          for (const meaning of entry.meanings ?? []) {
            const pos = (meaning.partOfSpeech ?? '').trim().toLowerCase()
            if (pos === 'noun' && HIDE_NOUN_IN_MODERN.has(normalizedLower)) continue
            for (const d of meaning.definitions ?? []) {
              const def = d.definition?.trim() ?? ''
              if (!def || !isUltimateSafeText(def)) continue
              if (/\((vulgar|offensive|derogatory|obscene|taboo)\b/i.test(def)) continue
              safeDefs.push({ pos: meaning.partOfSpeech ?? 'Modern', def })
            }
          }
        }

        safeDefs.sort((a, b) => getPartOfSpeechRank(a.pos) - getPartOfSpeechRank(b.pos))
        const topDef = safeDefs[0]
        if (!topDef) return { rows: [] }

        return {
          summary: topDef.def,
          rows: [
            {
              language: 'English',
              word: cleaned,
              script: cleaned,
              pronunciation: pron,
              register: `Modern (${topDef.pos})`,
              whenToUse: topDef.def,
              speechLang: 'en-US',
            },
          ],
        }
      } catch {
        return { rows: [] }
      }
    }

    const [apiLangRows, apiEn] = await Promise.all([fetchTargetLangApi(), fetchEnglishApi()])
    if (requestId !== ultimateRequestIdRef.current) return

    // 3) Merge with strict target-language-first order + strict (Language + Word) deduplication
    const merged: UltimateDictRow[] = []
    const seenLangWord = new Set<string>()
    const addRow = (row: UltimateDictRow) => {
      if (!isUltimateSafeText(row.whenToUse) || !isUltimateSafeText(row.word)) return
      const key = `${row.language.trim().toLowerCase()}::${row.word.trim().toLowerCase()}`
      if (seenLangWord.has(key)) return
      seenLangWord.add(key)
      merged.push(row)
    }

    const builtInTargetRows = builtIn.rows.filter((r) => r.register !== 'Ancient')
    const builtInAncientRows = builtIn.rows.filter((r) => r.register === 'Ancient')

    // Target language ALWAYS first (built-in Top 100 / Nuances + live API rows)
    builtInTargetRows.forEach(addRow)
    apiLangRows.slice(0, 2).forEach(addRow)

    const hasTargetLangRow = merged.some(
      (r) => r.language.trim().toLowerCase() === langLabel.trim().toLowerCase()
    )

    // English meaning row (at most one, never duplicated)
    if (apiEn.rows.length) {
      addRow(apiEn.rows[0])
    } else if (builtIn.englishSummary) {
      addRow({
        language: 'English',
        word: cleaned,
        script: cleaned,
        pronunciation: `/${cleaned}/`,
        register: 'Modern',
        whenToUse: builtIn.englishSummary,
        speechLang: 'en-US',
      })
    }

    // Ancient rows (Aramaic, Hebrew, Old Greek, Scottish, Germanic)
    builtInAncientRows.forEach(addRow)

    const summary = builtIn.englishSummary || apiEn.summary || ''

    if (merged.length > 0) {
      setUltimateRows(merged)
      setUltimateEnglishSummary(summary)
      // If neither built-in nor APIs produced a row for the chosen language, also show the Wiktionary button
      if (!hasTargetLangRow) {
        setUltimateWiktionaryWord(cleaned)
      } else {
        writeUltimateCache({
          word: cleaned,
          languageCode: targetLang,
          englishSummary: summary,
          rows: merged,
          cachedAt: Date.now(),
        })
      }
    } else {
      setUltimateRows([])
      setUltimateEnglishSummary('')
      setUltimateWiktionaryWord(cleaned)
    }
    setUltimateLoading(false)
  }

  const handleDictionaryClick = () => {
    const selected = capturedSelectionRef.current || readMainSelectedText()
    capturedSelectionRef.current = ''
    setActiveToolTab('dictionary')
    if (selected) {
      const firstToken = selected
        .split(/\s+/)[0]
        .replace(/^[^a-zA-Z]+|[^a-zA-Z'-]+$/g, '')
      const targetWord = firstToken || selected
      if (dictSubTab === 'ultimate') {
        setUltimateWord(targetWord)
        void lookupUltimateDictionary(targetWord, ultimateLang)
      } else if (dictSubTab === 'ancient') {
        setAncientWord(targetWord)
        runAncientLookup(targetWord)
      } else {
        setDictWord(targetWord)
        void lookupDictionary(targetWord)
      }
    }
  }

  const handleNuancesClick = () => {
    const selected = capturedSelectionRef.current || readMainSelectedText()
    capturedSelectionRef.current = ''
    setActiveToolTab('nuances')
    if (selected) {
      setNuanceInput(selected)
      void runNuanceLookup(selected, nuanceLang)
    }
  }

  const runNuanceLookup = async (rawPhrase: string, targetLang: NuanceLanguageCode) => {
    const cleaned = rawPhrase.trim()
    if (!cleaned) return
    setNuanceLoading(true)
    setNuanceError('')

    const builtIn = lookupNuances(cleaned, targetLang)
    if (builtIn?.length) {
      setNuanceRows(builtIn)
      setNuanceLoading(false)
      return
    }

    try {
      if (targetLang === 'ja') {
        const res = await fetch(
          `https://jisho.org/api/v1/search/words?keyword=${encodeURIComponent(cleaned)}`
        )
        if (res.ok) {
          const data = (await res.json()) as JishoApiResponse
          const rows: NuanceRow[] = (data.data ?? []).slice(0, 4).map((item, idx) => {
            const jp = item.japanese?.[0]
            const script = jp?.word || jp?.reading || cleaned
            const reading = jp?.reading || script
            const defs = item.senses?.[0]?.english_definitions?.slice(0, 3).join(', ') || cleaned
            const rawTags = (item.senses?.[0]?.tags ?? []).join(' ').toLowerCase()
            const tags: NuanceTag[] = rawTags.includes('formal') || rawTags.includes('polite')
              ? ['Formal']
              : rawTags.includes('colloquial') || rawTags.includes('familiar')
                ? ['Casual', 'Friendly']
                : rawTags.includes('poetic') || rawTags.includes('archaic')
                  ? ['Old / Poetic']
                  : idx === 0
                    ? ['Formal']
                    : ['Casual', 'Friendly']
            return {
              version: reading,
              script,
              pronunciation: reading,
              whenToUse: defs,
              tags,
            }
          })
          if (rows.length) {
            setNuanceRows(rows)
            return
          }
        }
      } else {
        const langMeta = NUANCE_LANGUAGES.find((l) => l.code === targetLang)
        if (langMeta) {
          const res = await fetch(
            `https://glosbe.com/gapi/translate?from=eng&dest=${encodeURIComponent(langMeta.glosbeDest)}&format=json&phrase=${encodeURIComponent(cleaned)}`
          )
          if (res.ok) {
            const data = (await res.json()) as GlosbeApiResponse
            const rows: NuanceRow[] = (data.tuc ?? [])
              .filter((item) => Boolean(item.phrase?.text?.trim()))
              .slice(0, 4)
              .map((item, idx) => {
                const script = item.phrase?.text?.trim() ?? cleaned
                const hint = getPronunciationHint(script, targetLang) ?? script
                const meaning = item.meanings?.[0]?.text?.trim() || `${langMeta.label} expression for "${cleaned}"`
                const tags: NuanceTag[] = idx === 0 ? ['Formal'] : ['Casual', 'Friendly']
                return {
                  version: script,
                  script,
                  pronunciation: hint,
                  whenToUse: meaning,
                  tags,
                }
              })
            if (rows.length) {
              setNuanceRows(rows)
              return
            }
          }
        }
      }

      setNuanceRows([])
      setNuanceError(
        `Nuance coming soon for '${cleaned}' in this language — try: I love you, Thank you, Hello.`
      )
    } catch {
      setNuanceRows([])
      setNuanceError(
        `Nuance coming soon for '${cleaned}' in this language — try: I love you, Thank you, Hello.`
      )
    } finally {
      setNuanceLoading(false)
    }
  }

  const runTranslate = async () => {
    const text = translateInput.trim()
    if (!text) return
    setTranslateLoading(true)
    setTranslateError('')
    setTranslationResult(null)
    setCopiedTranslation(false)

    // Built-in phrasebook guarantees full, accurate translations for common phrases
    if (fromLang === 'en') {
      const phraseMatch = lookupPhrasebook(text, toLang)
      if (phraseMatch) {
        setTranslationResult({
          script: phraseMatch.script,
          pronunciation: phraseMatch.pronunciation,
          englishMeaning: phraseMatch.englishMeaning,
          tags: phraseMatch.tags,
        })
        setTranslateLoading(false)
        return
      }
    }

    try {
      const langPair = `${fromLang}|${toLang}`
      const response = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(langPair)}`
      )
      if (!response.ok) {
        setTranslateError('This language needs internet. Try again.')
        return
      }
      const data = (await response.json()) as MyMemoryApiResponse
      const primary = data?.responseData?.translatedText?.trim() ?? ''
      const sourceWordCount = text.split(/\s+/).filter(Boolean).length

      // Avoid showing cut-off / truncated snippets when a fuller match exists
      const betterMatch = (data.matches ?? [])
        .map((m) => ({
          text: (m.translation ?? '').trim(),
          score: Number(m.match ?? 0),
        }))
        .filter((m) => Boolean(m.text) && m.score >= 0.7)
        .sort((a, b) => b.text.length - a.text.length)[0]

      let fullScript = primary
      if (
        betterMatch &&
        betterMatch.text.length > fullScript.length &&
        (fullScript.length < 4 || (sourceWordCount >= 3 && fullScript.length <= Math.ceil(text.length * 0.45)))
      ) {
        fullScript = betterMatch.text
      }

      if (Number(data?.responseStatus) !== 200 || !fullScript) {
        setTranslateError('This language needs internet. Try again.')
        return
      }

      const pron = getPronunciationHint(fullScript, toLang) || fullScript
      const englishMeaning = fromLang === 'en' ? text : toLang === 'en' ? fullScript : text
      const tags: NuanceTag[] = /please|thank|sorry|sir|madam/i.test(text)
        ? ['Formal']
        : /love|heart|miss|beautiful|darling/i.test(text)
          ? ['Romantic']
          : ['Friendly', 'Casual']

      setTranslationResult({
        script: fullScript,
        pronunciation: pron,
        englishMeaning,
        tags,
      })
      void onTranslate
    } catch {
      setTranslateError('This language needs internet. Try again.')
    } finally {
      setTranslateLoading(false)
    }
  }

  const handleCopyTranslation = async () => {
    if (!translationResult) return
    const copyPayload = `${translationResult.script}\n${translationResult.pronunciation}\n${translationResult.englishMeaning}`
    try {
      await navigator.clipboard?.writeText(copyPayload)
      setCopiedTranslation(true)
      window.setTimeout(() => setCopiedTranslation(false), 1800)
    } catch {
      // ignore clipboard errors
    }
  }

  const speakInLanguage = (textToSpeak: string, langCode: string) => {
    if (!textToSpeak || typeof window === 'undefined' || !('speechSynthesis' in window)) return
    const target = TRANSLATE_LANGUAGES.find((lang) => lang.code === langCode)
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(textToSpeak)
    if (target) utterance.lang = target.speechLang
    window.speechSynthesis.speak(utterance)
  }

  const handleSpeakTranslation = () => {
    if (!translationResult) return
    speakInLanguage(translationResult.script, toLang)
  }

  const stopTranscribing = () => {
    wantsListeningRef.current = false
    try {
      recognitionRef.current?.stop()
    } catch {
      // ignore stop errors
    }
    setIsTranscribing(false)
    setTranscriptInterim('')
  }

  const startTranscribing = async () => {
    setTranscribeError('')
    if (typeof window === 'undefined') return
    const win = window as WindowWithSpeechRecognition
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition
    if (!SpeechRec) {
      setTranscribeError('Transcribe needs Chrome + microphone permission. Allow mic and try again.')
      return
    }

    // Request microphone permission on first click
    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        stream.getTracks().forEach((track) => track.stop())
      } catch {
        setTranscribeError('Transcribe needs Chrome + microphone permission. Allow mic and try again.')
        return
      }
    }

    try {
      const recognition = new SpeechRec()
      recognition.lang = 'en-ZA'
      recognition.continuous = true
      recognition.interimResults = true

      recognition.onresult = (event) => {
        let addedFinal = ''
        let currentInterim = ''
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i]
          const chunk = result[0]?.transcript ?? ''
          if (result.isFinal) {
            addedFinal += chunk
          } else {
            currentInterim += chunk
          }
        }
        if (addedFinal.trim()) {
          setTranscriptFinal((prev) => (prev ? `${prev.trimEnd()} ${addedFinal.trim()}` : addedFinal.trim()))
        }
        setTranscriptInterim(currentInterim)
      }

      recognition.onerror = (event) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed' || event.error === 'audio-capture') {
          setTranscribeError('Transcribe needs Chrome + microphone permission. Allow mic and try again.')
          wantsListeningRef.current = false
          setIsTranscribing(false)
        }
      }

      recognition.onend = () => {
        if (wantsListeningRef.current) {
          try {
            recognition.start()
            return
          } catch {
            // fall through to stop state
          }
        }
        setIsTranscribing(false)
        setTranscriptInterim('')
      }

      recognitionRef.current = recognition
      wantsListeningRef.current = true
      recognition.start()
      setIsTranscribing(true)
      void onTranscribe
    } catch {
      setTranscribeError('Transcribe needs Chrome + microphone permission. Allow mic and try again.')
      wantsListeningRef.current = false
      setIsTranscribing(false)
    }
  }

  const combinedTranscript = `${transcriptFinal}${transcriptInterim ? `${transcriptFinal ? ' ' : ''}${transcriptInterim}` : ''}`.trim()

  const handleCopyTranscript = async () => {
    if (!combinedTranscript) return
    try {
      await navigator.clipboard?.writeText(combinedTranscript)
      setCopiedTranscript(true)
      window.setTimeout(() => setCopiedTranscript(false), 1800)
    } catch {
      // ignore clipboard errors
    }
  }

  const handleInsertTranscriptClick = () => {
    if (!combinedTranscript) return
    onInsertTranscript?.(combinedTranscript)
  }

  return (
    <aside className="flex min-w-0 flex-col gap-4 rounded-2xl border border-[#DDD5F7] bg-[#FFFFFF] p-5 shadow-[0_6px_20px_rgba(74,59,122,0.05)]">
      {/* Stylus Note Box */}
      <div>
        <div className="mb-2 flex items-center justify-between gap-1">
          <h2 className="flex items-center gap-1.5 text-[16px] font-bold text-[#4A3B7A]">
            <PenTool size={15} className="text-[#B8A9E6]" />
            Stylus Note
          </h2>
          <div className="flex items-center gap-1">
            {onOpenFocusMode && (
              <button
                type="button"
                onClick={onOpenFocusMode}
                className="inline-flex items-center gap-1 rounded-lg bg-[#E6E0FF] px-2 py-1 text-[11px] font-bold text-[#4A3B7A] transition hover:bg-[#EFE0E3]"
                title="Open Stylus Focus Mode"
              >
                <Maximize2 size={11} />
                Focus
              </button>
            )}
            <button
              type="button"
              onClick={clearCanvas}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#6B5B9A] transition hover:bg-[#E6E0FF] hover:text-[#4A3B7A]"
              title="Clear drawn strokes"
            >
              <RotateCcw size={12} />
              Clear ink
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-[#DDD5F7] bg-[#F3F0FF] p-3.5">
          <textarea
            value={noteText}
            onChange={(event) => onNoteChange(event.target.value)}
            rows={tab === 'novels' ? 4 : 2}
            aria-label="Stylus note text"
            className="w-full resize-none bg-transparent text-xs font-bold leading-5 text-[#2a1a4a] outline-none placeholder:text-[#8f7fa5]"
            placeholder="Jot a quick private note..."
          />

          {/* Clean blank stylus drawing pad (no starter cloud/star placeholder sketches) */}
          <div className="relative mt-2 h-28 w-full overflow-hidden rounded-xl border border-[#dcc8f3] bg-[#FEFEFE]">
            <canvas
              ref={canvasRef}
              width={280}
              height={112}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishStroke}
              onPointerCancel={finishStroke}
              className="relative z-10 h-full w-full cursor-crosshair touch-none"
            />
          </div>
        </div>
      </div>

      {/* Colors: 6 Pastels + Black + Grey (exact match with Reader highlights) */}
      <div>
        <p className="mb-2 text-xs font-extrabold text-[#2a1a4a]">Pen Colours</p>
        <div className="flex flex-wrap items-center gap-2">
          {STYLUS_COLORS.map((swatch) => {
            const activeHex = tool === 'highlighter' ? highlighterColor : color
            const active = activeHex === swatch.value && tool !== 'eraser'
            return (
              <button
                key={swatch.name}
                type="button"
                onClick={() => {
                  if (tool === 'highlighter') {
                    onHighlighterColorChange(swatch.value)
                  } else {
                    onColorChange(swatch.value)
                    onToolChange('pen')
                  }
                }}
                aria-label={swatch.name}
                title={swatch.name}
                className={`grid h-7 w-7 place-items-center rounded-full border border-black/15 transition ${
                  active ? 'scale-110 ring-2 ring-[#8B5CF6] ring-offset-2' : 'hover:scale-105'
                }`}
                style={{ backgroundColor: swatch.value }}
              >
                {active && (
                  <Check
                    size={13}
                    style={{ color: swatch.isDark ? '#FFFFFF' : '#1F2937' }}
                  />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Pen / Highlighter / Eraser */}
      <div>
        <p className="mb-2 text-xs font-extrabold text-[#2a1a4a]">Tools</p>
        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => onToolChange('pen')}
            className={`flex items-center justify-center gap-1 rounded-xl px-2 py-2 text-[11px] font-extrabold transition ${
              tool === 'pen'
                ? 'bg-[#c9a7eb] text-[#2a1a4a] shadow-[0_4px_12px_rgba(124,92,214,0.18)]'
                : 'border border-[#e4dced] bg-[#faf7fe] text-[#5a5566] hover:bg-[#f2ecfa]'
            }`}
          >
            <PenTool size={13} />
            Pen
          </button>
          <button
            type="button"
            onClick={() => onToolChange('highlighter')}
            className={`flex items-center justify-center gap-1 rounded-xl px-2 py-2 text-[11px] font-extrabold transition ${
              tool === 'highlighter'
                ? 'bg-[#c9a7eb] text-[#2a1a4a] shadow-[0_4px_12px_rgba(124,92,214,0.18)]'
                : 'border border-[#e4dced] bg-[#faf7fe] text-[#5a5566] hover:bg-[#f2ecfa]'
            }`}
          >
            <Highlighter size={13} />
            Highlight
          </button>
          <button
            type="button"
            onClick={() => onToolChange('eraser')}
            className={`flex items-center justify-center gap-1 rounded-xl px-2 py-2 text-[11px] font-extrabold transition ${
              tool === 'eraser'
                ? 'bg-[#c9a7eb] text-[#2a1a4a] shadow-[0_4px_12px_rgba(124,92,214,0.18)]'
                : 'border border-[#e4dced] bg-[#faf7fe] text-[#5a5566] hover:bg-[#f2ecfa]'
            }`}
          >
            <Eraser size={13} />
            Eraser
          </button>
        </div>
      </div>

      {/* Thickness Slider: Thin / Medium / Thick */}
      <div>
        <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold text-[#2a1a4a]">
          <span>Thickness</span>
          <span className="capitalize text-[#6848c2]">{thickness}</span>
        </div>
        <input
          type="range"
          min={0}
          max={2}
          step={1}
          value={thickness === 'thin' ? 0 : thickness === 'thick' ? 2 : 1}
          onChange={(event) => {
            const idx = Number(event.target.value)
            const next: StylusThickness = idx === 0 ? 'thin' : idx === 2 ? 'thick' : 'medium'
            onThicknessChange(next)
            onPressureChange(idx === 2 ? 'hard' : 'light')
          }}
          aria-label="Pen thickness"
          className="w-full accent-[#8B5CF6]"
        />
        <div className="mt-1 flex justify-between text-[10px] font-bold text-[#8f7fa5]">
          <span>Thin</span>
          <span>Medium</span>
          <span>Thick</span>
        </div>
      </div>

      {/* Palm Rejection */}
      <div className="flex items-center justify-between rounded-xl border border-[#e6dcf2] bg-[#faf7fe] px-3 py-2">
        <span className="text-xs font-extrabold text-[#2a1a4a]">
          Palm Rejection: <span className="text-[#6848c2]">{palmRejection ? 'ON' : 'OFF'}</span>
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={palmRejection}
          aria-label="Toggle Palm Rejection"
          onClick={() => onPalmRejectionChange(!palmRejection)}
          className={`relative h-6 w-11 rounded-full transition ${
            palmRejection ? 'bg-[#a98ce3]' : 'bg-[#d8cee5]'
          }`}
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
              palmRejection ? 'left-[22px]' : 'left-0.5'
            }`}
          />
        </button>
      </div>

      {/* Tools Menu */}
      <div className="border-t border-[#e9e0f4] pt-3">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-[#2a1a4a]">
          <Wrench size={14} className="text-[#7c5cd6]" />
          Tools
        </p>

        {/* 4 Tool Tabs: Translate | Nuances | Dictionary | Transcribe */}
        <div className="mb-2.5 grid grid-cols-2 gap-1 rounded-xl bg-[#f3ecfa] p-1">
          <button
            type="button"
            onMouseDown={captureSelectionBeforeBlur}
            onClick={handleTranslateClick}
            className={`flex items-center justify-center gap-1 rounded-lg px-1.5 py-1.5 text-[11px] font-extrabold transition ${
              activeToolTab === 'translate'
                ? 'bg-[#c9a7eb] text-[#2a1a4a] shadow-sm'
                : 'text-[#5a5566] hover:text-[#2a1a4a]'
            }`}
          >
            <Globe size={12} />
            Translate
          </button>
          <button
            type="button"
            onMouseDown={captureSelectionBeforeBlur}
            onClick={handleNuancesClick}
            className={`flex items-center justify-center gap-1 rounded-lg px-1.5 py-1.5 text-[11px] font-extrabold transition ${
              activeToolTab === 'nuances'
                ? 'bg-[#c9a7eb] text-[#2a1a4a] shadow-sm'
                : 'text-[#5a5566] hover:text-[#2a1a4a]'
            }`}
          >
            <Sparkles size={12} />
            Nuances
          </button>
          <button
            type="button"
            onMouseDown={captureSelectionBeforeBlur}
            onClick={() => {
              if (!isWriter && onRequestUnlock) {
                onRequestUnlock('Dictionary')
                return
              }
              handleDictionaryClick()
            }}
            className={`flex items-center justify-center gap-1 rounded-lg px-1.5 py-1.5 text-[11px] font-extrabold transition ${
              activeToolTab === 'dictionary'
                ? 'bg-[#c9a7eb] text-[#2a1a4a] shadow-sm'
                : 'text-[#5a5566] hover:text-[#2a1a4a]'
            }`}
          >
            {!isWriter ? <Lock size={11} /> : <BookOpen size={12} />}
            Dictionary
          </button>
          <button
            type="button"
            onClick={() => {
              if (!isWriter && onRequestUnlock) {
                onRequestUnlock('Transcribe (Voice to Text)')
                return
              }
              setActiveToolTab('transcribe')
            }}
            className={`flex items-center justify-center gap-1 rounded-lg px-1.5 py-1.5 text-[11px] font-extrabold transition ${
              activeToolTab === 'transcribe'
                ? 'bg-[#c9a7eb] text-[#2a1a4a] shadow-sm'
                : 'text-[#5a5566] hover:text-[#2a1a4a]'
            }`}
          >
            {!isWriter ? <Lock size={11} /> : <Mic size={12} />}
            Transcribe
          </button>
        </div>

        <div className="space-y-2">
          {/* TAB 1: TRANSLATE */}
          {activeToolTab === 'translate' && (
            <div className="space-y-2 rounded-xl border border-[#dcc8f3] bg-[#faf7fe] p-2.5">
              <textarea
                value={translateInput}
                onChange={(event) => setTranslateInput(event.target.value)}
                rows={2}
                placeholder="Type or select text to translate"
                className="w-full resize-none rounded-lg border border-[#dcc8f3] bg-white px-2 py-1.5 text-xs font-semibold text-[#2a1a4a] outline-none placeholder:text-[#9b8bad] focus:border-[#7c5cd6]"
              />
              <div className="grid grid-cols-2 gap-1.5">
                <label className="block min-w-0">
                  <span className="mb-0.5 block text-[10px] font-extrabold text-[#8f7fa5]">From</span>
                  <select
                    value={fromLang}
                    onChange={(event) => setFromLang(event.target.value)}
                    aria-label="Translate from language"
                    className="w-full min-w-0 rounded-lg border border-[#dcc8f3] bg-white px-1.5 py-1 text-[11px] font-bold text-[#2a1a4a] outline-none focus:border-[#7c5cd6]"
                  >
                    {TRANSLATE_LANGUAGES.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block min-w-0">
                  <span className="mb-0.5 block text-[10px] font-extrabold text-[#8f7fa5]">To</span>
                  <select
                    value={toLang}
                    onChange={(event) => setToLang(event.target.value)}
                    aria-label="Translate to language"
                    className="w-full min-w-0 rounded-lg border border-[#dcc8f3] bg-white px-1.5 py-1 text-[11px] font-bold text-[#2a1a4a] outline-none focus:border-[#7c5cd6]"
                  >
                    {TRANSLATE_LANGUAGES.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <button
                type="button"
                disabled={translateLoading || !translateInput.trim()}
                onClick={() => void runTranslate()}
                className="w-full rounded-lg bg-[#c9a7eb] px-3 py-1.5 text-xs font-extrabold text-[#2a1a4a] transition hover:bg-[#b891e2] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {translateLoading ? 'Translating...' : 'Translate'}
              </button>
              {translateError && (
                <p className="text-[11px] font-bold text-[#b42318]">{translateError}</p>
              )}
              {translationResult && (
                <div className="space-y-1.5 rounded-xl border border-[#c9a7eb] bg-[#f3ecfa] p-2.5">
                  <div className="flex flex-wrap gap-1">
                    {translationResult.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold text-[#5f42b5]"
                      >
                        [{tag}]
                      </span>
                    ))}
                  </div>
                  <p className="whitespace-pre-wrap break-words text-sm font-extrabold leading-5 text-[#2a1a4a]">
                    {translationResult.script}
                  </p>
                  <p className="whitespace-pre-wrap break-words text-[11px] font-bold leading-4 text-[#6848c2]">
                    {translationResult.pronunciation}
                  </p>
                  <p className="whitespace-pre-wrap break-words text-[11px] font-semibold leading-4 text-[#5a5566]">
                    Meaning: {translationResult.englishMeaning}
                  </p>
                  <div className="flex items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => void handleCopyTranslation()}
                      className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#5f42b5] shadow-sm transition hover:bg-[#ede6f7]"
                    >
                      {copiedTranslation ? <Check size={12} /> : <Copy size={12} />}
                      {copiedTranslation ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      type="button"
                      onClick={handleSpeakTranslation}
                      className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#5f42b5] shadow-sm transition hover:bg-[#ede6f7]"
                    >
                      <Volume2 size={12} />
                      Listen
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: NUANCES (Formal vs Casual) */}
          {activeToolTab === 'nuances' && (
            <div className="space-y-2 rounded-xl border border-[#dcc8f3] bg-[#faf7fe] p-2.5">
              <p className="text-[11px] font-extrabold text-[#5f42b5]">
                Nuances — Formal vs Casual
              </p>
              <div className="flex gap-1.5">
                <input
                  value={nuanceInput}
                  onChange={(event) => {
                    setNuanceInput(event.target.value)
                    setNuanceError('')
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') void runNuanceLookup(nuanceInput, nuanceLang)
                  }}
                  placeholder="Phrase (e.g. I love you, thank you)..."
                  className="min-w-0 flex-1 rounded-lg border border-[#dcc8f3] bg-white px-2 py-1 text-xs font-semibold text-[#2a1a4a] outline-none placeholder:text-[#9b8bad] focus:border-[#7c5cd6]"
                />
                <button
                  type="button"
                  disabled={nuanceLoading || !nuanceInput.trim()}
                  onClick={() => void runNuanceLookup(nuanceInput, nuanceLang)}
                  className="rounded-lg bg-[#c9a7eb] px-2.5 py-1 text-[11px] font-extrabold text-[#2a1a4a] transition hover:bg-[#b891e2] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Go
                </button>
              </div>
              <select
                value={nuanceLang}
                onChange={(event) => {
                  const nextLang = event.target.value as NuanceLanguageCode
                  setNuanceLang(nextLang)
                  if (nuanceInput.trim()) void runNuanceLookup(nuanceInput, nextLang)
                }}
                aria-label="Nuances language"
                className="w-full rounded-lg border border-[#dcc8f3] bg-white px-2 py-1 text-[11px] font-bold text-[#2a1a4a] outline-none focus:border-[#7c5cd6]"
              >
                {NUANCE_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>
              <div className="flex flex-wrap gap-1">
                {NUANCE_QUICK_PHRASES.map((phrase) => (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => {
                      setNuanceInput(phrase)
                      void runNuanceLookup(phrase, nuanceLang)
                    }}
                    className="rounded-full bg-[#efe6fa] px-2 py-0.5 text-[10px] font-bold text-[#5f42b5] hover:bg-[#c9a7eb] hover:text-[#2a1a4a]"
                  >
                    {phrase}
                  </button>
                ))}
              </div>
              {nuanceLoading && (
                <p className="text-[11px] font-bold text-[#6848c2]">Checking nuances...</p>
              )}
              {nuanceError && (
                <p className="rounded-lg bg-white p-2 text-[11px] font-bold leading-4 text-[#6848c2]">
                  {nuanceError}
                </p>
              )}
              {nuanceRows.length > 0 && (
                <div className="max-h-72 overflow-auto rounded-lg border border-[#e3d4f5] bg-white">
                  <table className="w-full border-collapse text-left text-[10px]">
                    <thead>
                      <tr className="border-b border-[#ece3f7] bg-[#f6effd] text-[#5f42b5]">
                        <th className="px-2 py-1.5 font-extrabold">Version</th>
                        <th className="px-2 py-1.5 font-extrabold">Script / Spelling</th>
                        <th className="px-2 py-1.5 font-extrabold">Pronunciation</th>
                        <th className="px-2 py-1.5 font-extrabold">When to use</th>
                      </tr>
                    </thead>
                    <tbody>
                      {nuanceRows.map((row, idx) => (
                        <tr
                          key={`${row.version}-${idx}`}
                          className={`border-b border-[#f5effc] align-top last:border-b-0 ${
                            row.mostCommon ? 'bg-[#faf6ff]' : ''
                          }`}
                        >
                          <td className="px-2 py-1.5 font-extrabold text-[#2a1a4a]">
                            <div className="flex items-center gap-1">
                              <span>{row.version}</span>
                              {row.mostCommon && (
                                <span title="Most common sweet / casual version" aria-label="Most common">
                                  ⭐
                                </span>
                              )}
                            </div>
                            <div className="mt-1 flex flex-wrap gap-0.5">
                              {row.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="rounded bg-[#f3ecfa] px-1 py-0.5 text-[9px] font-extrabold text-[#5f42b5]"
                                >
                                  [{tag}]
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="px-2 py-1.5 font-bold text-[#5f42b5]">
                            <div>{row.script}</div>
                            <button
                              type="button"
                              onClick={() => speakInLanguage(row.script, nuanceLang)}
                              aria-label={`Listen to ${row.version}`}
                              className="mt-1 inline-flex items-center gap-0.5 rounded bg-[#f6effd] px-1.5 py-0.5 text-[9px] font-extrabold text-[#6848c2] hover:bg-[#c9a7eb] hover:text-[#2a1a4a]"
                            >
                              <Volume2 size={10} />
                              Listen
                            </button>
                          </td>
                          <td className="px-2 py-1.5 font-semibold text-[#7c5cd6]">
                            {row.pronunciation}
                          </td>
                          <td className="px-2 py-1.5 font-semibold leading-4 text-[#3c3444]">
                            {row.whenToUse}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: DICTIONARY (Ultimate Dictionary | Modern | Ancient Words | Nuances) */}
          {activeToolTab === 'dictionary' && (
            <div className="space-y-2 rounded-xl border border-[#dcc8f3] bg-[#faf7fe] p-2.5">
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#efe6fa] p-0.5">
                <button
                  type="button"
                  onClick={() => setDictSubTab('ultimate')}
                  className={`rounded-md px-2 py-1 text-[11px] font-extrabold transition ${
                    dictSubTab === 'ultimate'
                      ? 'bg-[#c9a7eb] text-[#2a1a4a] shadow-sm'
                      : 'text-[#6d6275] hover:text-[#2a1a4a]'
                  }`}
                >
                  Ultimate Dictionary
                </button>
                <button
                  type="button"
                  onClick={() => setDictSubTab('modern')}
                  className={`rounded-md px-2 py-1 text-[11px] font-extrabold transition ${
                    dictSubTab === 'modern'
                      ? 'bg-white text-[#5f42b5] shadow-sm'
                      : 'text-[#6d6275] hover:text-[#2a1a4a]'
                  }`}
                >
                  Modern
                </button>
                <button
                  type="button"
                  onClick={() => setDictSubTab('ancient')}
                  className={`rounded-md px-2 py-1 text-[11px] font-extrabold transition ${
                    dictSubTab === 'ancient'
                      ? 'bg-white text-[#5f42b5] shadow-sm'
                      : 'text-[#6d6275] hover:text-[#2a1a4a]'
                  }`}
                >
                  Ancient Words
                </button>
                <button
                  type="button"
                  onClick={() => setActiveToolTab('nuances')}
                  className="rounded-md px-2 py-1 text-[11px] font-extrabold text-[#6d6275] transition hover:bg-white/70 hover:text-[#5f42b5]"
                >
                  Nuances
                </button>
              </div>

              {dictSubTab === 'ultimate' ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-[11px] font-extrabold text-[#5f42b5]">
                      Ultimate Dictionary · 20 Languages
                    </p>
                    {ultimateFromCache && (
                      <span className="rounded-full bg-[#efe6fa] px-2 py-0.5 text-[9px] font-extrabold text-[#6848c2]">
                        Instant · cached
                      </span>
                    )}
                  </div>

                  <div className="flex gap-1.5">
                    <input
                      value={ultimateWord}
                      onChange={(event) => {
                        setUltimateWord(event.target.value)
                        setUltimateWiktionaryWord('')
                      }}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') void lookupUltimateDictionary(ultimateWord, ultimateLang)
                      }}
                      placeholder="Search any word (e.g. love, star, brave)..."
                      className="min-w-0 flex-1 rounded-lg border border-[#dcc8f3] bg-white px-2 py-1 text-xs font-semibold text-[#2a1a4a] outline-none placeholder:text-[#9b8bad] focus:border-[#7c5cd6]"
                    />
                    <button
                      type="button"
                      disabled={ultimateLoading || !ultimateWord.trim()}
                      onClick={() => void lookupUltimateDictionary(ultimateWord, ultimateLang)}
                      className="rounded-lg bg-[#c9a7eb] px-2.5 py-1 text-[11px] font-extrabold text-[#2a1a4a] transition hover:bg-[#b891e2] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Go
                    </button>
                  </div>

                  <select
                    value={ultimateLang}
                    onChange={(event) => {
                      const nextLang = event.target.value as UltimateLanguageCode
                      setUltimateLang(nextLang)
                      if (ultimateWord.trim()) void lookupUltimateDictionary(ultimateWord, nextLang)
                    }}
                    aria-label="Ultimate Dictionary language"
                    className="w-full rounded-lg border border-[#dcc8f3] bg-white px-2 py-1 text-[11px] font-bold text-[#2a1a4a] outline-none focus:border-[#7c5cd6]"
                  >
                    {ULTIMATE_LANGUAGES.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.label}
                      </option>
                    ))}
                  </select>

                  <div className="flex flex-wrap gap-1">
                    {ULTIMATE_QUICK_WORDS.map((word) => (
                      <button
                        key={word}
                        type="button"
                        onClick={() => {
                          setUltimateWord(word)
                          void lookupUltimateDictionary(word, ultimateLang)
                        }}
                        className="rounded-full bg-[#efe6fa] px-2 py-0.5 text-[10px] font-bold text-[#5f42b5] hover:bg-[#c9a7eb] hover:text-[#2a1a4a]"
                      >
                        {word}
                      </button>
                    ))}
                  </div>

                  {ultimateLoading && (
                    <p className="text-[11px] font-bold text-[#6848c2]">
                      Searching Ultimate Dictionary...
                    </p>
                  )}

                  {!ultimateLoading && ultimateEnglishSummary && (
                    <p className="rounded-lg border border-[#e6dcf2] bg-white px-2.5 py-1.5 text-[11px] font-semibold leading-4 text-[#3c3444]">
                      <span className="font-extrabold text-[#5f42b5]">Meaning: </span>
                      {ultimateEnglishSummary}
                    </p>
                  )}

                  {!ultimateLoading && ultimateRows.length > 0 && (
                    <div className="max-h-72 overflow-auto rounded-lg border border-[#e3d4f5] bg-white">
                      <table className="w-full border-collapse text-left text-[10px]">
                        <thead>
                          <tr className="border-b border-[#ece3f7] bg-[#f6effd] text-[#5f42b5]">
                            <th className="px-1.5 py-1.5 font-extrabold">Language</th>
                            <th className="px-1.5 py-1.5 font-extrabold">Word</th>
                            <th className="px-1.5 py-1.5 font-extrabold">Script</th>
                            <th className="px-1.5 py-1.5 font-extrabold">Pronunciation</th>
                            <th className="px-1.5 py-1.5 font-extrabold">Formal / Casual / Ancient</th>
                            <th className="px-1.5 py-1.5 font-extrabold">When to use</th>
                          </tr>
                        </thead>
                        <tbody>
                          {ultimateRows.map((row, idx) => (
                            <tr
                              key={`${row.language}-${row.word}-${idx}`}
                              className={`border-b border-[#f5effc] align-top last:border-b-0 ${
                                row.mostCommon ? 'bg-[#faf6ff]' : ''
                              }`}
                            >
                              <td className="px-1.5 py-1.5 font-extrabold text-[#2a1a4a]">
                                {row.language}
                              </td>
                              <td className="px-1.5 py-1.5 font-extrabold text-[#2a1a4a]">
                                <span className="inline-flex items-center gap-0.5">
                                  {row.word}
                                  {row.mostCommon && (
                                    <span title="Most common sweet / casual version" aria-label="Most common">
                                      ⭐
                                    </span>
                                  )}
                                </span>
                              </td>
                              <td className="px-1.5 py-1.5 font-bold text-[#5f42b5]">
                                <div>{row.script}</div>
                                {row.speechLang && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
                                      window.speechSynthesis.cancel()
                                      const u = new SpeechSynthesisUtterance(row.script)
                                      u.lang = row.speechLang!
                                      window.speechSynthesis.speak(u)
                                    }}
                                    aria-label={`Listen to ${row.word}`}
                                    className="mt-0.5 inline-flex items-center gap-0.5 rounded bg-[#f6effd] px-1 py-0.5 text-[9px] font-extrabold text-[#6848c2] hover:bg-[#c9a7eb] hover:text-[#2a1a4a]"
                                  >
                                    <Volume2 size={9} />
                                  </button>
                                )}
                              </td>
                              <td className="px-1.5 py-1.5 font-semibold text-[#7c5cd6]">
                                {row.pronunciation}
                              </td>
                              <td className="px-1.5 py-1.5">
                                <span
                                  className={`inline-block rounded-full px-1.5 py-0.5 text-[9px] font-extrabold ${
                                    row.register === 'Ancient'
                                      ? 'bg-[#f4efe3] text-[#8a6026]'
                                      : 'bg-[#f2e8fc] text-[#5f42b5]'
                                  }`}
                                >
                                  {row.register}
                                </span>
                              </td>
                              <td className="px-1.5 py-1.5 font-semibold leading-4 text-[#3c3444]">
                                {row.whenToUse}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {!ultimateLoading && ultimateWiktionaryWord && (
                    <div className="space-y-2 rounded-xl border border-[#c9a7eb] bg-white p-2.5">
                      <p className="text-[11px] font-bold leading-4 text-[#5a5566]">
                        Ultimate meaning for &apos;{ultimateWiktionaryWord}&apos; in{' '}
                        {ULTIMATE_LANGUAGES.find((l) => l.code === ultimateLang)?.label ?? ultimateLang} — tap to load from Wiktionary
                      </p>
                      <a
                        href={`https://en.wiktionary.org/wiki/${encodeURIComponent(ultimateWiktionaryWord)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#c9a7eb] px-3 py-1.5 text-[11px] font-extrabold text-[#2a1a4a] transition hover:bg-[#b891e2]"
                      >
                        See {ultimateWiktionaryWord} in{' '}
                        {ULTIMATE_LANGUAGES.find((l) => l.code === ultimateLang)?.label ?? ultimateLang} on Wiktionary
                        <ExternalLink size={12} />
                      </a>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <p className="text-[10px] font-semibold text-[#8f7fa5]">
                      Family-friendly meanings only (top 2 per source).
                    </p>
                    {ultimateWord.trim() && !ultimateWiktionaryWord && (
                      <a
                        href={`https://en.wiktionary.org/wiki/${encodeURIComponent(ultimateWord.trim())}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 text-[10px] font-extrabold text-[#6848c2] hover:underline"
                      >
                        Wiktionary
                        <ExternalLink size={10} />
                      </a>
                    )}
                  </div>
                </div>
              ) : dictSubTab === 'modern' ? (
                <>
                  <div className="flex gap-1.5">
                    <input
                      value={dictWord}
                      onChange={(event) => {
                        setDictWord(event.target.value)
                        setDictEntry(null)
                        setDictError('')
                      }}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') void lookupDictionary(dictWord)
                      }}
                      placeholder="Type a word (e.g. weird)..."
                      className="min-w-0 flex-1 rounded-lg border border-[#dcc8f3] bg-white px-2 py-1 text-xs font-semibold text-[#2a1a4a] outline-none placeholder:text-[#9b8bad] focus:border-[#7c5cd6]"
                    />
                    <button
                      type="button"
                      disabled={dictLoading || !dictWord.trim()}
                      onClick={() => void lookupDictionary(dictWord)}
                      className="rounded-lg bg-[#c9a7eb] px-2.5 py-1 text-[11px] font-extrabold text-[#2a1a4a] transition hover:bg-[#b891e2] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Go
                    </button>
                  </div>
                  {dictLoading && (
                    <p className="text-[11px] font-bold text-[#6848c2]">Looking up...</p>
                  )}
                  {dictError && (
                    <p className="text-[11px] font-bold leading-4 text-[#b42318]">{dictError}</p>
                  )}
                  {dictEntry && (
                    <div className="max-h-60 space-y-2.5 overflow-y-auto rounded-lg border border-[#e3d4f5] bg-white p-2.5">
                      <div className="flex flex-wrap items-baseline gap-1.5 border-b border-[#f0e7fb] pb-1.5">
                        <span className="text-xs font-extrabold text-[#2a1a4a]">{dictEntry.word}</span>
                        {dictEntry.pronunciation && (
                          <span className="text-[11px] font-semibold text-[#7c5cd6]">
                            {dictEntry.pronunciation}
                          </span>
                        )}
                      </div>
                      <ul className="space-y-2.5">
                        {dictEntry.meanings.map((meaning, idx) => (
                          <li
                            key={`${meaning.partOfSpeech}-${idx}`}
                            className="space-y-1.5 border-b border-[#f5effc] pb-2 last:border-b-0 last:pb-0"
                          >
                            {meaning.partOfSpeech && (
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="inline-block rounded-full bg-[#f2e8fc] px-2 py-0.5 text-[10px] font-extrabold text-[#5f42b5]">
                                  {meaning.partOfSpeech}
                                </span>
                                {meaning.isOldOrRare && (
                                  <span className="text-[10px] font-bold text-[#8f7fa5]">
                                    (Old / Rare)
                                  </span>
                                )}
                              </div>
                            )}
                            {meaning.definitions.map((def, defIdx) => (
                              <div key={defIdx} className="space-y-1">
                                <p className="text-[11px] font-semibold leading-4 text-[#3c3444]">
                                  {def.definition}
                                </p>
                                {def.example && (
                                  <p className="border-l-2 border-[#c9a7eb] pl-2 text-[11px] font-semibold italic leading-4 text-[#6d6275]">
                                    “{def.example}”
                                  </p>
                                )}
                              </div>
                            ))}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <p className="pt-0.5 text-[10px] font-semibold text-[#8f7fa5]">
                    HaVen Dictionary shows family-friendly meanings only.
                  </p>
                </>
              ) : (
                <div className="space-y-2">
                  <p className="text-[11px] font-extrabold leading-4 text-[#5f42b5]">
                    Old Words - Scottish / Germanic / Hebrew / Aramaic / Old Greek
                  </p>
                  <div className="flex gap-1.5">
                    <input
                      value={ancientWord}
                      onChange={(event) => {
                        setAncientWord(event.target.value)
                        setAncientError('')
                      }}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') runAncientLookup(ancientWord)
                      }}
                      placeholder="Try brave, weird, love, star..."
                      className="min-w-0 flex-1 rounded-lg border border-[#dcc8f3] bg-white px-2 py-1 text-xs font-semibold text-[#2a1a4a] outline-none placeholder:text-[#9b8bad] focus:border-[#7c5cd6]"
                    />
                    <button
                      type="button"
                      disabled={!ancientWord.trim()}
                      onClick={() => runAncientLookup(ancientWord)}
                      className="rounded-lg bg-[#c9a7eb] px-2.5 py-1 text-[11px] font-extrabold text-[#2a1a4a] transition hover:bg-[#b891e2] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Go
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {ANCIENT_SUGGESTIONS.map((word) => (
                      <button
                        key={word}
                        type="button"
                        onClick={() => {
                          setAncientWord(word)
                          runAncientLookup(word)
                        }}
                        className="rounded-full bg-[#efe6fa] px-2 py-0.5 text-[10px] font-bold text-[#5f42b5] hover:bg-[#c9a7eb] hover:text-[#2a1a4a]"
                      >
                        {word}
                      </button>
                    ))}
                  </div>
                  {ancientError && (
                    <p className="rounded-lg bg-white p-2 text-[11px] font-bold leading-4 text-[#6848c2]">
                      {ancientError}
                    </p>
                  )}
                  {ancientResult && (
                    <div className="max-h-64 overflow-auto rounded-lg border border-[#e3d4f5] bg-white">
                      <table className="w-full border-collapse text-left text-[10px]">
                        <thead>
                          <tr className="border-b border-[#ece3f7] bg-[#f6effd] text-[#5f42b5]">
                            <th className="px-2 py-1.5 font-extrabold">Language</th>
                            <th className="px-2 py-1.5 font-extrabold">Old Word</th>
                            <th className="px-2 py-1.5 font-extrabold">Pronunciation</th>
                            <th className="px-2 py-1.5 font-extrabold">Meaning</th>
                          </tr>
                        </thead>
                        <tbody>
                          {ancientResult.entries.map((row) => (
                            <tr key={`${row.language}-${row.oldWord}`} className="border-b border-[#f5effc] last:border-b-0">
                              <td className="px-2 py-1.5 font-extrabold text-[#2a1a4a]">{row.language}</td>
                              <td className="px-2 py-1.5 font-bold text-[#5f42b5]">{row.oldWord}</td>
                              <td className="px-2 py-1.5 font-semibold text-[#7c5cd6]">{row.pronunciation}</td>
                              <td className="px-2 py-1.5 font-semibold text-[#3c3444]">{row.meaning}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: TRANSCRIBE */}
          {activeToolTab === 'transcribe' && (
            <div className="space-y-2 rounded-xl border border-[#dcc8f3] bg-[#faf7fe] p-2.5">
              <button
                type="button"
                onClick={() => {
                  if (isTranscribing) {
                    stopTranscribing()
                  } else {
                    void startTranscribing()
                  }
                }}
                className={`flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-extrabold text-white shadow-sm transition ${
                  isTranscribing
                    ? 'bg-[#991b1b] hover:bg-[#7f1d1d]'
                    : 'bg-[#dc2626] hover:bg-[#b91c1c]'
                }`}
              >
                {isTranscribing ? '⏹ Stop' : '🎤 Start Transcribing'}
              </button>

              {isTranscribing && (
                <div className="flex items-center gap-2 text-[11px] font-extrabold text-[#b91c1c]">
                  <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#ef4444]" />
                  <span>Listening...</span>
                </div>
              )}

              {transcribeError && (
                <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] p-2 text-[11px] font-bold leading-4 text-[#b42318]">
                  {transcribeError}
                </p>
              )}

              <textarea
                value={combinedTranscript}
                onChange={(event) => {
                  setTranscriptFinal(event.target.value)
                  setTranscriptInterim('')
                }}
                rows={4}
                placeholder="Your spoken words will appear here live..."
                className="w-full resize-none rounded-lg border border-[#dcc8f3] bg-white p-2 text-xs font-semibold leading-5 text-[#2a1a4a] outline-none placeholder:text-[#9b8bad] focus:border-[#7c5cd6]"
              />

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  disabled={!combinedTranscript}
                  onClick={handleInsertTranscriptClick}
                  className="flex-1 rounded-lg bg-[#c9a7eb] px-2.5 py-1.5 text-[11px] font-extrabold text-[#2a1a4a] transition hover:bg-[#b891e2] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Insert into my story
                </button>
                <button
                  type="button"
                  disabled={!combinedTranscript}
                  onClick={() => void handleCopyTranscript()}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#dcc8f3] bg-white px-2.5 py-1.5 text-[11px] font-extrabold text-[#5f42b5] hover:bg-[#f3ecfa] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {copiedTranscript ? <Check size={12} /> : <Copy size={12} />}
                  {copiedTranscript ? 'Copied' : 'Copy'}
                </button>
                <button
                  type="button"
                  disabled={!combinedTranscript && !transcribeError}
                  onClick={() => {
                    setTranscriptFinal('')
                    setTranscriptInterim('')
                    setTranscribeError('')
                  }}
                  className="rounded-lg border border-[#dcc8f3] bg-white px-2.5 py-1.5 text-[11px] font-extrabold text-[#6d6275] hover:bg-[#f3ecfa] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          {/* Keep Text-To-Speech & Font Size 16px as they are */}
          <button
            type="button"
            onClick={() => {
              if (!isWriter && onRequestUnlock) {
                onRequestUnlock('Text-to-Speech (Read Aloud)')
                return
              }
              onToggleSpeak()
            }}
            className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-bold transition ${
              isSpeaking ? 'bg-[#c9a7eb] text-[#2a1a4a]' : 'text-[#2a1a4a] hover:bg-[#f3ecfa]'
            }`}
          >
            {!isWriter ? (
              <Lock size={14} className="text-[#7c5cd6]" />
            ) : (
              <Volume2 size={15} className={isSpeaking ? 'text-[#2a1a4a]' : 'text-[#7c5cd6]'} />
            )}
            {isSpeaking ? 'Stop Reading' : 'Text-To-Speech'}
          </button>

          <div className="flex items-center justify-between rounded-xl border border-[#e6dcf2] bg-[#faf7fe] px-2.5 py-2">
            <span className="flex items-center gap-1.5 text-xs font-bold text-[#2a1a4a]">
              <Type size={14} className="text-[#7c5cd6]" />
              Font Size {fontSize}px
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onFontSizeChange(Math.max(12, fontSize - 1))}
                aria-label="Decrease font size"
                className="grid h-6 w-6 place-items-center rounded-md border border-[#dcc8f3] bg-white text-[#5f42b5] hover:bg-[#f3ecfa]"
              >
                <Minus size={12} />
              </button>
              <button
                type="button"
                onClick={() => onFontSizeChange(Math.min(24, fontSize + 1))}
                aria-label="Increase font size"
                className="grid h-6 w-6 place-items-center rounded-md border border-[#dcc8f3] bg-white text-[#5f42b5] hover:bg-[#f3ecfa]"
              >
                <Plus size={12} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
