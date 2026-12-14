import { lookupPhrasebook, NUANCE_LANGUAGES } from '@/lib/translatePhrasebook'
import { isUltimateSafeText } from '@/lib/ultimateDictionary'

export const READER_LANGUAGES = NUANCE_LANGUAGES

export type ReaderTranslateResult = {
  original: string
  translated: string
  pronunciation?: string
  fromLabel: string
  toLabel: string
  speechLang: string
}

export type ReaderDictMeaning = {
  partOfSpeech: string
  isOldOrRare?: boolean
  definitions: { definition: string; example?: string }[]
}

export type ReaderDictResult = {
  word: string
  pronunciation?: string
  meanings: ReaderDictMeaning[]
}

const AFRIKAANS_HINTS = new Set([
  'jammer',
  'boetie',
  'chommie',
  'seun',
  'seuntjie',
  'mamma',
  'waar',
  'dief',
  'bid',
  'glo',
  'soet',
  'kom',
  'wag',
  'dankie',
  'asseblief',
  'moenie',
  'gaan',
  'saam',
  'hart',
  'lief',
  'groot',
  'klein',
  'huis',
  'ster',
])

export function looksAfrikaans(text: string): boolean {
  const words = text
    .toLowerCase()
    .replace(/[^a-z\s'-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
  return words.some((w) => AFRIKAANS_HINTS.has(w))
}

const POS_PRIORITY: Record<string, number> = {
  adjective: 0,
  verb: 1,
  noun: 3,
}

const OLD_OR_RARE_RE =
  /^\((archaic|obsolete|dated|rare|historical|dialect|scottish|poetic|now rare)\b|\b(archaic|obsolete|rare)\b/i

const HIDE_NOUN_WORDS = new Set(['strange', 'weird'])

type MyMemoryRes = {
  responseStatus?: number | string
  responseData?: { translatedText?: string }
  matches?: { translation?: string; match?: number }[]
}

type DictApiEntry = {
  word?: string
  phonetic?: string
  phonetics?: { text?: string }[]
  meanings?: {
    partOfSpeech?: string
    definitions?: { definition?: string; example?: string }[]
  }[]
}

export async function readerTranslate(
  rawText: string,
  fromCode: string,
  toCode: string
): Promise<{ result?: ReaderTranslateResult; error?: string }> {
  const text = rawText.trim()
  if (!text) return { error: 'Enter a word or phrase to translate.' }

  const fromMeta = READER_LANGUAGES.find((l) => l.code === fromCode)
  const toMeta = READER_LANGUAGES.find((l) => l.code === toCode)
  const fromLabel = fromMeta?.label ?? fromCode
  const toLabel = toMeta?.label ?? toCode
  const speechLang = toMeta?.speechLang ?? 'en-US'

  if (fromCode === 'en') {
    const phrase = lookupPhrasebook(text, toCode)
    if (phrase) {
      return {
        result: {
          original: text,
          translated: phrase.script,
          pronunciation: phrase.pronunciation,
          fromLabel,
          toLabel,
          speechLang,
        },
      }
    }
  }

  try {
    const apiTo = toCode === 'zh-CN' ? 'zh-CN' : toCode
    const apiFrom = fromCode === 'zh-CN' ? 'zh-CN' : fromCode
    const res = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(`${apiFrom}|${apiTo}`)}`
    )
    if (!res.ok) return { error: 'This language needs internet. Try again.' }
    const data = (await res.json()) as MyMemoryRes
    let translated = data?.responseData?.translatedText?.trim() ?? ''
    const sourceWords = text.split(/\s+/).filter(Boolean).length

    const better = (data.matches ?? [])
      .map((m) => ({ text: (m.translation ?? '').trim(), score: Number(m.match ?? 0) }))
      .filter((m) => Boolean(m.text) && m.score >= 0.7)
      .sort((a, b) => b.text.length - a.text.length)[0]

    if (
      better &&
      better.text.length > translated.length &&
      (translated.length < 4 || (sourceWords >= 3 && translated.length <= Math.ceil(text.length * 0.45)))
    ) {
      translated = better.text
    }

    if (Number(data?.responseStatus) !== 200 || !translated) {
      return { error: 'This language needs internet. Try again.' }
    }

    return {
      result: {
        original: text,
        translated,
        fromLabel,
        toLabel,
        speechLang,
      },
    }
  } catch {
    return { error: 'This language needs internet. Try again.' }
  }
}

export async function readerDefine(
  rawWord: string
): Promise<{ result?: ReaderDictResult; error?: string }> {
  const cleaned = rawWord
    .trim()
    .split(/\s+/)[0]
    ?.replace(/^[^a-zA-Z]+|[^a-zA-Z'-]+$/g, '') ?? ''
  if (!cleaned) return { error: 'Enter a word to define.' }

  try {
    const res = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(cleaned)}`
    )
    if (!res.ok) return { error: `No definition found for '${cleaned}'.` }
    const data = (await res.json()) as DictApiEntry[]
    if (!Array.isArray(data) || !data.length) {
      return { error: `No definition found for '${cleaned}'.` }
    }

    const resolvedWord = data.find((item) => Boolean(item.word))?.word || cleaned
    const normalized = resolvedWord.trim().toLowerCase()
    const pronunciation =
      data
        .map(
          (item) =>
            item.phonetic?.trim() ||
            item.phonetics?.find((p) => Boolean(p.text?.trim()))?.text?.trim() ||
            ''
        )
        .find(Boolean) || undefined

    const grouped = new Map<
      string,
      {
        partOfSpeech: string
        order: number
        defs: { definition: string; example?: string }[]
        seen: Set<string>
      }
    >()
    let counter = 0

    for (const entry of data) {
      for (const meaning of entry.meanings ?? []) {
        const pos = (meaning.partOfSpeech ?? '').trim()
        const posKey = pos.toLowerCase()
        if (!posKey) continue
        if (posKey === 'noun' && HIDE_NOUN_WORDS.has(normalized)) continue

        const safe = (meaning.definitions ?? []).filter((d) => {
          const text = d.definition?.trim() ?? ''
          if (!text) return false
          if (!isUltimateSafeText(text)) return false
          if (/\((vulgar|offensive|derogatory|obscene|taboo)\b/i.test(text)) return false
          return true
        })
        if (!safe.length) continue

        let group = grouped.get(posKey)
        if (!group) {
          group = { partOfSpeech: pos, order: counter++, defs: [], seen: new Set<string>() }
          grouped.set(posKey, group)
        }
        for (const d of safe) {
          const defText = (d.definition ?? '').trim()
          if (group.seen.has(defText.toLowerCase())) continue
          group.seen.add(defText.toLowerCase())
          const rawEx = d.example?.trim()
          const safeEx = rawEx && isUltimateSafeText(rawEx) ? rawEx : undefined
          group.defs.push({ definition: defText, example: safeEx })
        }
      }
    }

    const collected: { item: ReaderDictMeaning; order: number }[] = []
    for (const [posKey, group] of Array.from(grouped.entries())) {
      if (!group.defs.length) continue
      const ordered = [
        ...group.defs.filter((d) => !OLD_OR_RARE_RE.test(d.definition)),
        ...group.defs.filter((d) => OLD_OR_RARE_RE.test(d.definition)),
      ].slice(0, 2)
      const isOldOrRare = posKey === 'noun' && ordered.every((d) => OLD_OR_RARE_RE.test(d.definition))
      collected.push({
        item: { partOfSpeech: group.partOfSpeech, isOldOrRare, definitions: ordered },
        order: group.order,
      })
    }

    if (!collected.length) return { error: `No definition found for '${cleaned}'.` }

    collected.sort((a, b) => {
      const rankA = a.item.partOfSpeech.toLowerCase() in POS_PRIORITY ? POS_PRIORITY[a.item.partOfSpeech.toLowerCase()] : 2
      const rankB = b.item.partOfSpeech.toLowerCase() in POS_PRIORITY ? POS_PRIORITY[b.item.partOfSpeech.toLowerCase()] : 2
      return rankA !== rankB ? rankA - rankB : a.order - b.order
    })

    return {
      result: {
        word: resolvedWord,
        pronunciation,
        meanings: collected.map((c) => c.item),
      },
    }
  } catch {
    return { error: `No definition found for '${cleaned}'.` }
  }
}
