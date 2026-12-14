export const EMPTY_POEM_PLACEHOLDER = 'Content coming soon — Zoë is re-adding this poem'

export const POEMS_TO_REPLACE: Record<string, string> = {
  'Fiasco Flesh Parade': [
    'We wake up each morning,',
    'And start of a new day',
    'By putting our faces on.',
    'A new expression,',
    'A new gesture to deceive ourselves',
    '(And the rest of the world foolishly follows).',
    '',
    'The skin of yesterday is shed and',
    'Of course a new cloak of flesh suits you better;',
    'A scarf of grey wrapped like a noose',
    'Shades of burgundy lipstick stains from ‘love’',
    'are traced over your neck,',
    'scabs of each season laced in a secret longing to be free.',
    'The being that lurks beneath is scarred.',
    'Is that your true self?',
    '“I am scared”',
    'Where would you go if you were to be freed?',
    'Are you being You?',
    '',
    'This world has no place for humans,',
    'Flesh covered monsters lurk in their place.',
  ].join('\n'),
  'Artificial Living': [
    'Feed the machine, it is tired;',
    '“Work.”',
    'Feed the machine, it is hungry;',
    '“Sleep.”',
    'Feed the machine, it is dying;',
    '“No, we’re on a diet.”',
    'The key pass to access your hell (some say PC)',
    'Crashes.',
    'Not sure if whether or not you should be upset that your fellow robot companion,',
    'Burnt-out before you could or that it left you to carry on, on your own.',
    'A sip of black tar in a Styrofoam cup;',
    'Should (at the very least) carry your ashy soul through to the end?',
    'Of what feels like Hades Birthday.',
    '',
    'Scattered like pebbles against the cart wheel carriage dragged by an underpaid pure breed.',
    'Only joy from the bottle of a glass, reruns of a sitcom and unsatisfied pet who owns me.',
    'An unbalanced systematic way of living in a loop of uncontrollable chain of necessity required to exist in society. Or something like that.',
  ].join('\n'),
}

export const I_SCREAM_LOCKED_CTA = '🔒 Continue reading — Buy Full Book for $10'
export const I_SCREAM_LOCKED_TEASER = 'Zaelin is free. But freedom is only the beginning.'

export type PageBlock = {
  kind: 'copyright' | 'heading' | 'paragraph' | 'poem' | 'locked'
  text: string
  chapter?: string
  chapterIndex?: number
}

export type BookChapterMap = {
  pages: PageBlock[][]
  chapterStartPages: number[]
  pageToChapter: number[]
  lockedChapters?: number[]
}

export const COPYRIGHT =
  '© 2026 Zoë S.M Lawrence. All Rights Reserved. This book is free to read on HaVen. You may not copy, reproduce, distribute, or sell it without permission.'

export const READER_PAGE_FOOTER_COPYRIGHT = '© 2026 Zoë S.M Lawrence • HaVen'
export const DEFAULT_SAMPLE_AUTHOR = 'Zoë S.M Lawrence'

export const I_SCREAM_COPYRIGHT = COPYRIGHT

export const SAMPLE_BOOK_IDS = new Set([
  'my-poetry',
  'i-scream',
  'i-scream-novel',
])

export function isSampleBook(book?: {
  id?: string
  title?: string
  subtitle?: string
  status?: string
  isSample?: boolean
  isOfficialHavenBook?: boolean
  priceUsd?: number
}): boolean {
  if (!book) return false
  if (book.isSample === true) return true
  if (typeof book.status === 'string' && book.status.toLowerCase() === 'sample') return true
  if (book.isOfficialHavenBook === true) return true
  if (book.id && SAMPLE_BOOK_IDS.has(book.id)) return true
  if (typeof book.title === 'string' && /sample/i.test(book.title)) return true
  if (typeof book.subtitle === 'string' && /sample/i.test(book.subtitle)) return true
  return false
}

const I_SCREAM_SECTIONS: { heading: string; locked?: boolean; paragraphs: string[] }[] = [
  {
    heading: 'ONE',
    paragraphs: [
      'The room held its breath.',
      'A rocking chair sat motionless near the window, its wooden runners frozen mid-arc as if paused by an unseen hand. On a small table beside it, a bowl of soup sat half-eaten, a spoon resting in the  liquid like a miniature boat abandoned at sea. The Bible lay open, its pages ruffling gently in the breeze that slipped through the lace curtains, pages turning of their own accord, as if some invisible reader scanned the words with infinite patience.',
      'Sunlight spilled through the single window, warm and golden, the kind of light that seemed to carry the weight of decades. Dust particles danced in the beam, suspended and sparkling, tiny witnesses to the silence that filled the room. The lace curtains lifted, fell, lifted again in a rhythm that might have been breathing.',
      'In the worn armchair facing the window sat an old man.',
      'His face was a landscape of weathered creases, the kind carved by years of sun and wind and something else—something that lived behind the eyes. His silver stubble caught the light, each hair a thread against the brown leather of his skin. Deep lines ran from his nose to the corners of his mouth, grooves that spoke of smiles that had come hard and frowns that had come easy.',
      'His chest rose and fell, barely.',
      'He stared out the window as if something had his complete attention. Something beyond the glass, beyond the yard, beyond the visible world entirely. His eyes, pale and watery with age, held a stillness that seemed to belong to another realm entirely.',
      "The camera; if there had been a camera. Begun a slow push toward him. A movement so gradual it felt like a held breath. The kind of approach that makes the viewer's heart quicken even as the screen barely changes.",
      'Closer now.',
      'The warmth of the light caught the silver stubble on his jaw, the deep lines around his mouth. His chest rose, fell. Rose and fell.',
      'Closer still.',
      'A low buzzing began. A single fly, its drone the only sound in the room beyond the whispering pages of the Bible.',
      'The frame tightened on his face. The breeze lifted a strand of grey hair, and it drifted across his forehead like a question mark.',
      'The buzzing grew louder. Closer.',
      'His head turned to face the camera to face us.',
      'He did not blink. He did not move. He simply stared forward directly into the lens, into the audience, because now we had his attention.',
      'A black fly landed on the white of his left eye.',
      'Legs twitching. Antennae probing. The insect stood on his eyeball and the old man did not blink, did not flinch, as if undisturbed.',
      'Slowly, deliberately, his lips curled into a smirk.',
      'His head tilted to one side, at an angle that was deeply, fundamentally wrong. The kind of angle that spoke of a neck that no longer followed the rules of human anatomy.',
      'The fly remained on his eye.',
      "The Bible's pages stopped turning.",
    ],
  },
  {
    heading: 'TWO',
    paragraphs: [
      'The hum of flies became the drone of a distant engine.',
      'Two vans sat in an empty parking lot, their white paint dulled by dust and time. The engines idled, patient and hungry.',
      'Sunlight pierced through rusted corrugated iron in the Cape Town slums, each ray a hot finger probing the shadows. The day was dusty and still, the kind of heat that seemed to press down on everything, flattening hope along with the rubbish that lined the muddy paths. The wind carried the smell of sewage and frying oil, a combination that had become the perfume of survival.',
      'Zaelin sat on a broken crate outside his shack, bare feet dangling above the mud. He was six years old, though he looked younger—malnourished and small, with ribs that pressed against his skin like the keys of a xylophone. His clothes were rags, his hair matted, his eyes too old for his face.',
      'In his hand, he held a stick.',
      'In the dirt before him, he traced shapes. A dove, its wings spread in flight. Then another dove, and another, a flock of them rising from the mud as if taking flight toward a sky that existed only in his imagination.',
      'His stomach growled. He ignored it.',
      'The door of the shack banged open behind him. His mother stumbled out, gaunt and hollow-eyed, her arms covered in the tiny track marks that told a story he was too young to understand. She grabbed his wrist without a word, her grip bony and desperate, and yanked him down the muddy path.',
      '"Mamma..." Zaelin was stumbling trying to keep up. "Waar gaan ons?" Where are we going?',
      "She didn't answer. Just the pull of her hand and the shuffle of her torn sandals through the muck.",
      "They emerged from the slums into a world of tall buildings and crowds and noise. Zaelin's eyes widened, drinking in a world he rarely saw through gleaming windows, the cars that moved like metal beetles, the people who walked without looking where they stepped.",
      'His mother stopped outside a small ice cream parlour. A sign above the door read: "I Scream, You Scream, We All Scream for Ice Cream." The letters were cheerful and colorful, a promise of sweetness in a world that offered none.',
      '"Wag hier," she said.',
      'Wait here.',
      'She disappeared into the crowd.',
      'Zaelin stood alone outside the parlour, his bare feet on the hot pavement, his eyes fixed on the door through which his mother had vanished. The minutes stretched. The sun beat down.',
      'The door opened.',
      'A priest stepped out, licking a vanilla cone, chatting with his companion. He was in his sixties, his face round and kind beneath a thatch of white hair. His companion wore the same white collar, but his eyes were harder, scanning the street with suspicion.',
      'The priest nearly tripped over Zaelin.',
      '"Jammer, my seun." The priest\'s smile was quick and genuine.',
      'Sorry, my son.',
      'His companion tugged his sleeve. "Moenie met die kind praat nie. Hy\'s \'n dief."',
      "Don’t speak to him, he's a thief.",
      "Zaelin looked up at the priest, expecting the same dismissal he always received, the same averted eyes. But the priest's smile caught him off guard, and he sheepishly looked away.",
      'The priest crouched down, bringing himself to the boy\'s level. "Weet jy, God kan jou enigiets gee wat jou hart begeer. Wat wil jy he, seuntjie?" Do you know what, God can give you anything your heart desires. What do you want my son?',
      "Zaelin's lips trembled. He stared at the ice cream in the priest's hand, at the perfect swirl of vanilla, at the flake that glistened in the sun.",
      "Then he looked into the priest's eyes.",
      '"Ek wil \'n chommie he," he whispered. I want a friend.',
      "The priest's smile deepened, but his eyes grew wet. He reached out and placed a hand on Zaelin's shoulder—a touch so gentle it might have been a breeze.",
      '"Bid," the priest said. Pray. "Glo met jou hele hart. Hy\'t jou gehoor." Believe with your whole heart,',
      "He stood, turned to the counter, and bought a cone with a chocolate flake. He pressed it into Zaelin's hands, his fingers lingering for just a moment.",
      'Zaelin stared at the ice cream, mesmerized. A perfect swirl. The flake glistened.',
      "His mother's hand snapped onto his arm and yanked him backward. The cone wobbled in his grip, but he didn't drop it.",
      '"Kom!" She dragged him through the crowd, her fingers digging into his flesh.',
      'Zaelin held the cone like a holy relic, his eyes fixed on its perfection.',
      'His mother threw him forward. He stumbled, landed at the feet of two men in leather jackets. A white van idled behind them in an empty parking lot, its engine rumbling like something hungry.',
      'His ice cream splatted onto the cobblestone. The chocolate flake broke in two.',
      '"Mamma?"',
      "His mother didn't look back. She took a wad of cash from one of the men, counted it, and walked away, her sandals slapping against the pavement.",
      "The men grabbed Zaelin's arms. He didn't protest. Didn't scream. Just watched his mother's back grow smaller and smaller as the van doors slammed behind him.",
      'The van drove away. The only thing left in the alley was a smashed ice cream cone, melting under the African sun.',
    ],
  },
  {
    heading: 'THREE',
    paragraphs: [
      "The van traveled for what felt like hours. Or days. Zaelin had no way of knowing. He sat in darkness, his wrists bound, his mouth dry, his stomach empty. The men spoke a language he didn't understand, their voices rough and cruel.",
      "They stopped somewhere. A house. A room. A bed that wasn't a bed but a mattress on the floor. Zaelin lay there in the darkness, staring at the ceiling, waiting for something—he didn't know what.",
      "The door opened. A woman entered, her face painted, her eyes cold. She spoke in a language he didn't understand. She pointed to the floor. She pointed to him.",
      'Zaelin learned quickly.',
      "He learned that some people bought children. He learned that some children were used for things that made his stomach turn. He learned that crying didn't help, that begging didn't help, that nothing helped.",
      'He learned to be silent.',
      "The woman sold him to another man. This man took him to a different country, where the signs were in Greek and Japanese and Russian and Yoruba and Spanish—a Tower of Babel made of neon lights. Zaelin couldn't read any of them. He couldn't speak any of the languages. He couldn't even remember his mother's face anymore.",
      "The man kept him in a basement. Other children were there, too, their eyes hollow, their bodies broken. They were taken upstairs one by one, and sometimes they came back down, and sometimes they didn't.",
      'Zaelin learned to be invisible.',
      'He learned to make himself small. To breathe quietly. To stare at the wall and think of nothing.',
      'The man sold him again. Another country. Another basement. Another door that opened and closed and opened and closed.',
      'Zaelin learned to hate.',
      "It was a cold hatred, a quiet hatred, the kind that lived in his bones and fed on his hunger. He didn't scream. He didn't fight. He just waited.",
      'And then one day, the door opened, and no one came to take him.',
      'He waited. Hours passed. The door remained open.',
      "Zaelin stood. His legs were weak, his body shaking. He walked up the stairs, step by step, and emerged into a narrow alley. Puddles of rainwater scattered across makeshift cobblestone pavement. All around him, signs in languages he couldn't read. The air smelled of smoke and garbage and something else—freedom.",
      'He was eight years old.',
      'He had no money. No food. No shelter. No language.',
      'He had nothing.',
      'But he was free.',
    ],
  },
  { heading: 'FOUR', locked: true, paragraphs: [] },
  { heading: 'FIVE', locked: true, paragraphs: [] },
  { heading: 'SIX', locked: true, paragraphs: [] },
  { heading: 'SEVEN', locked: true, paragraphs: [] },
  { heading: 'EIGHT', locked: true, paragraphs: [] },
  { heading: 'NINE', locked: true, paragraphs: [] },
  { heading: 'TEN', locked: true, paragraphs: [] },
]

function paginate(blocks: PageBlock[], maxChars = 980): PageBlock[][] {
  const pages: PageBlock[][] = []
  let current: PageBlock[] = []
  let count = 0

  for (const block of blocks) {
    const size = block.text.length + (block.kind === 'heading' ? 48 : 16)
    if (current.length && count + size > maxChars) {
      pages.push(current)
      current = [block]
      count = size
    } else {
      current.push(block)
      count += size
    }
  }

  if (current.length) pages.push(current)
  return pages
}

function buildIScreamChapterMap(): BookChapterMap {
  const pages: PageBlock[][] = []
  const chapterStartPages: number[] = []
  const pageToChapter: number[] = []
  const lockedChapters: number[] = []

  I_SCREAM_SECTIONS.forEach((section, sectionIdx) => {
    const chapterNum = sectionIdx + 1
    chapterStartPages.push(pages.length + 1)

    if (section.locked) {
      lockedChapters.push(chapterNum)
      pages.push([
        {
          kind: 'heading',
          text: section.heading,
          chapter: section.heading,
          chapterIndex: chapterNum,
        },
        {
          kind: 'locked',
          text: I_SCREAM_LOCKED_TEASER,
          chapter: section.heading,
          chapterIndex: chapterNum,
        },
      ])
      pageToChapter.push(chapterNum)
      return
    }

    const sectionBlocks: PageBlock[] = [
      {
        kind: 'heading',
        text: section.heading,
        chapter: section.heading,
        chapterIndex: chapterNum,
      },
      ...section.paragraphs.map((text) => ({
        kind: 'paragraph' as const,
        text,
        chapter: section.heading,
        chapterIndex: chapterNum,
      })),
    ]
    const sectionPages = paginate(sectionBlocks)
    for (const p of sectionPages) {
      pages.push(p)
      pageToChapter.push(chapterNum)
    }
  })

  return { pages, chapterStartPages, pageToChapter, lockedChapters }
}

export const I_SCREAM_CHAPTER_MAP: BookChapterMap = buildIScreamChapterMap()
export const I_SCREAM_PAGES: PageBlock[][] = I_SCREAM_CHAPTER_MAP.pages

const midnightBlocks: PageBlock[] = [
  { kind: 'heading', text: 'The Midnight Library' },
  { kind: 'paragraph', text: 'Between one life and the next, a library waits in the dark. Each book on its shelves is a life Nora Seed might have lived, if she had chosen differently.' },
  { kind: 'paragraph', text: 'This title is in your HaVen library. Open a page, keep a highlight, and return when you are ready to continue.' },
  { kind: 'paragraph', text: 'The quiet between pages is part of the story. Turn them slowly. The next life is only a page away.' },
]

export const MIDNIGHT_LIBRARY_PAGES: PageBlock[][] = paginate(midnightBlocks, 700)

export const FOOTPRINT_POEM = [
  'The sound of waves,',
  'beat against a family of rocks like a drum and',
  "birds' sing-song a tune with the whispers of the wind.",
  'The land filled with sugar sand sparkles,',
  'under the dimly lit fireball hung like a fluorescent bulb;',
  'with its fellow companions of fluff cotton strung across the sky.',
  'The tide rolls in,',
  'with all its might to meet the shore,',
  'though retreats in fear of his scornful lover: the moon.',
  'A translucent figure disrupts this harmony',
  'and strides across',
  'the unoccupied beachfront.',
].join('\n')

export const WHAT_DOES_ONE_SAY_POEM = [
  'You spoke to the void in me, once a dark abyss',
  'Your words reach,',
  '',
  'A place buried and long forgotten,',
  'my heart.',
  'Pierced,',
  'By your words of kindness',
  'Soft and warm embraced',
  'You are,',
  'Callous to the bone is my soul scrapped and my heart laid bare.',
  '',
  'What does one say, and should one say',
  'When they have never experienced such love before.',
].join('\n')

export const GARLIC_POEM = [
  'Too sweet your aroma is,',
  'Pure white is your colour,',
  '(A sheepish innocence)',
  'Too bitter to fully grasp,',
  'A tangy aftertaste',
  'Each word you spoke',
  'Was like garlic cloves',
  'Thrown to my face.',
].join('\n')

export const SONG_OF_PRAISE_STUPIDITY_POEM = [
  'Again!',
  'I lived',
  'and breathed in ways',
  'I was not taught since young.',
  '',
  'Once more!',
  'I failed',
  'and stumbled about in agony.',
  'Though I will never learn and continue this tune of mishaps.',
  '',
  'I shall therefore sing for my stupidity, as I have lived for my own',
  'praise.',
].join('\n')

export const FIASCO_FLESH_PARADE_POEM = POEMS_TO_REPLACE['Fiasco Flesh Parade']

export const ARTIFICIAL_LIVING_POEM = POEMS_TO_REPLACE['Artificial Living']

export type PoetryEntry = {
  title: string
  content: string
}

export const MY_POETRY_ENTRIES: PoetryEntry[] = [
  { title: 'Footprint', content: FOOTPRINT_POEM },
  { title: 'What does one say?', content: WHAT_DOES_ONE_SAY_POEM },
  { title: 'Garlic', content: GARLIC_POEM },
  { title: 'A song of Praise for my Stupidity', content: SONG_OF_PRAISE_STUPIDITY_POEM },
  { title: 'Fiasco Flesh Parade', content: POEMS_TO_REPLACE['Fiasco Flesh Parade'] ?? '' },
  { title: 'Artificial Living', content: POEMS_TO_REPLACE['Artificial Living'] ?? '' },
]

export const MY_POETRY_PAGES: PageBlock[][] = MY_POETRY_ENTRIES.map((poem, index) => [
  { kind: 'heading', text: poem.title, chapter: poem.title, chapterIndex: index + 1 },
  { kind: 'poem', text: poem.content, chapter: poem.title, chapterIndex: index + 1 },
])

export const MY_POETRY_CHAPTER_MAP: BookChapterMap = {
  pages: MY_POETRY_PAGES,
  chapterStartPages: MY_POETRY_ENTRIES.map((_, index) => index + 1),
  pageToChapter: MY_POETRY_ENTRIES.map((_, index) => index + 1),
}

type StoredUserBookChapter = { title: string; content: string }
type StoredUserBook = {
  id: string
  title?: string
  category?: string
  content?: string
  chapters?: StoredUserBookChapter[]
  firstThreeFree?: boolean
}

function getPublishedStoreBookChapterMap(bookId: string, sampleOnly = false): BookChapterMap | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem('haven-store-books')
    if (!raw) return null
    const list = JSON.parse(raw) as StoredUserBook[]
    if (!Array.isArray(list)) return null
    const found = list.find((item) => item.id === bookId)
    if (!found) return null

    const rawChapters =
      Array.isArray(found.chapters) && found.chapters.length > 0
        ? found.chapters
        : [{ title: found.title || 'Chapter 1', content: found.content || '' }]

    const chaptersToRender =
      sampleOnly && found.firstThreeFree !== false ? rawChapters.slice(0, 3) : rawChapters

    const pages: PageBlock[][] = []
    const chapterStartPages: number[] = []
    const pageToChapter: number[] = []

    chaptersToRender.forEach((ch, idx) => {
      const chapterNum = idx + 1
      const text = (ch.content ?? '').trim()
      chapterStartPages.push(pages.length + 1)

      if (found.category === 'Poetry') {
        pages.push([
          { kind: 'heading', text: ch.title, chapter: ch.title, chapterIndex: chapterNum },
          { kind: 'poem', text, chapter: ch.title, chapterIndex: chapterNum },
        ])
        pageToChapter.push(chapterNum)
      } else {
        const paragraphs = text
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean)
        const blocks: PageBlock[] = [
          { kind: 'heading', text: ch.title, chapter: ch.title, chapterIndex: chapterNum },
          ...(paragraphs.length
            ? paragraphs.map((p) => ({
                kind: 'paragraph' as const,
                text: p,
                chapter: ch.title,
                chapterIndex: chapterNum,
              }))
            : [
                {
                  kind: 'paragraph' as const,
                  text: text || EMPTY_POEM_PLACEHOLDER,
                  chapter: ch.title,
                  chapterIndex: chapterNum,
                },
              ]),
        ]
        const chapterPages = paginate(blocks)
        for (const p of chapterPages) {
          pages.push(p)
          pageToChapter.push(chapterNum)
        }
      }
    })

    return pages.length > 0 ? { pages, chapterStartPages, pageToChapter } : null
  } catch {
    return null
  }
}

export function getBookChapterMap(bookId: string, sampleOnly = false): BookChapterMap {
  if (bookId === 'i-scream' || bookId === 'i-scream-novel') {
    return I_SCREAM_CHAPTER_MAP
  }
  if (bookId === 'my-poetry') {
    if (!sampleOnly) return MY_POETRY_CHAPTER_MAP
    return {
      pages: MY_POETRY_PAGES.slice(0, 3),
      chapterStartPages: [1, 2, 3],
      pageToChapter: [1, 2, 3],
    }
  }
  const userMap = getPublishedStoreBookChapterMap(bookId, sampleOnly)
  if (userMap) return userMap

  const fallbackPages = paginate([
    { kind: 'paragraph', text: 'Open Beyond Words — Sample or I Scream — Novel Sample by Zoë S.M Lawrence to read free on HaVen.' },
  ])
  return {
    pages: fallbackPages,
    chapterStartPages: [1],
    pageToChapter: fallbackPages.map(() => 1),
  }
}

export function getBookPages(bookId: string, sampleOnly = false): PageBlock[][] {
  return getBookChapterMap(bookId, sampleOnly).pages
}

export function getPagePlainText(bookId: string, page: number) {
  const blocks = getBookPages(bookId)[Math.max(0, page - 1)] ?? []
  return blocks.map((block) => block.text).join(' ')
}

export function getStoryQuote(bookId: string, page: number) {
  const blocks = getBookPages(bookId)[Math.max(0, page - 1)] ?? []
  const paragraph = blocks.find(
    (block) => block.kind === 'paragraph' || block.kind === 'poem'
  )
  if (paragraph?.kind === 'poem') {
    return paragraph.text.split('\n')[0] ?? 'The sound of waves,'
  }
  return paragraph?.text ?? (bookId === 'my-poetry' ? 'The sound of waves,' : 'The room held its breath.')
}
