import { EXTENDED_NUANCES } from '@/lib/nuancesExtended'

export type NuanceTag = 'Formal' | 'Casual' | 'Romantic' | 'Friendly' | 'Old / Poetic'

export type NuanceRow = {
  version: string
  script: string
  pronunciation: string
  whenToUse: string
  tags: NuanceTag[]
  mostCommon?: boolean
}

export type PhrasebookTranslation = {
  script: string
  pronunciation: string
  englishMeaning: string
  tags: NuanceTag[]
  nuances: NuanceRow[]
}

export type NuanceLanguageCode =
  | 'en'
  | 'af'
  | 'zu'
  | 'xh'
  | 'st'
  | 'fr'
  | 'es'
  | 'pt'
  | 'de'
  | 'ta'
  | 'ar'
  | 'ko'
  | 'ja'
  | 'zh-CN'
  | 'hi'
  | 'ru'
  | 'it'
  | 'nl'
  | 'sw'
  | 'sn'
  | 'he'

export const NUANCE_LANGUAGES: {
  code: NuanceLanguageCode
  label: string
  glosbeDest: string
  speechLang: string
}[] = [
  { code: 'en', label: 'English', glosbeDest: 'eng', speechLang: 'en-US' },
  { code: 'af', label: 'Afrikaans', glosbeDest: 'afr', speechLang: 'af-ZA' },
  { code: 'zu', label: 'Zulu', glosbeDest: 'zul', speechLang: 'zu-ZA' },
  { code: 'xh', label: 'Xhosa', glosbeDest: 'xho', speechLang: 'xh-ZA' },
  { code: 'st', label: 'Sotho', glosbeDest: 'sot', speechLang: 'st-ZA' },
  { code: 'fr', label: 'French', glosbeDest: 'fra', speechLang: 'fr-FR' },
  { code: 'es', label: 'Spanish', glosbeDest: 'spa', speechLang: 'es-ES' },
  { code: 'pt', label: 'Portuguese', glosbeDest: 'por', speechLang: 'pt-PT' },
  { code: 'de', label: 'German', glosbeDest: 'deu', speechLang: 'de-DE' },
  { code: 'ta', label: 'Tamil', glosbeDest: 'tam', speechLang: 'ta-IN' },
  { code: 'ar', label: 'Arabic', glosbeDest: 'ara', speechLang: 'ar-SA' },
  { code: 'ko', label: 'Korean', glosbeDest: 'kor', speechLang: 'ko-KR' },
  { code: 'ja', label: 'Japanese', glosbeDest: 'jpn', speechLang: 'ja-JP' },
  { code: 'zh-CN', label: 'Chinese (Mandarin)', glosbeDest: 'cmn', speechLang: 'zh-CN' },
  { code: 'hi', label: 'Hindi', glosbeDest: 'hin', speechLang: 'hi-IN' },
  { code: 'ru', label: 'Russian', glosbeDest: 'rus', speechLang: 'ru-RU' },
  { code: 'it', label: 'Italian', glosbeDest: 'ita', speechLang: 'it-IT' },
  { code: 'nl', label: 'Dutch', glosbeDest: 'nld', speechLang: 'nl-NL' },
  { code: 'sw', label: 'Swahili', glosbeDest: 'swa', speechLang: 'sw-KE' },
  { code: 'sn', label: 'Shona', glosbeDest: 'sna', speechLang: 'sn-ZW' },
  { code: 'he', label: 'Hebrew', glosbeDest: 'heb', speechLang: 'he-IL' },
]

export const NUANCE_QUICK_PHRASES = [
  'I love you',
  'Thank you',
  'Hello',
  'Goodbye',
  'Friend',
  'Sorry',
  'Good morning',
  'I miss you',
  'You are beautiful',
  'Good luck',
] as const

type PhraseMap = Record<string, Partial<Record<NuanceLanguageCode, PhrasebookTranslation>>>

function makePair(
  englishMeaning: string,
  formal: [string, string, string, string, NuanceTag[]],
  casual: [string, string, string, string, NuanceTag[]],
  extra?: [string, string, string, string, NuanceTag[]]
): PhrasebookTranslation {
  const nuances: NuanceRow[] = [
    { version: formal[0], script: formal[1], pronunciation: formal[2], whenToUse: formal[3], tags: formal[4] },
    { version: casual[0], script: casual[1], pronunciation: casual[2], whenToUse: casual[3], tags: casual[4] },
  ]
  if (extra) {
    nuances.push({
      version: extra[0],
      script: extra[1],
      pronunciation: extra[2],
      whenToUse: extra[3],
      tags: extra[4],
    })
  }
  return {
    script: formal[1],
    pronunciation: `${formal[0]} · ${formal[2]}`,
    englishMeaning,
    tags: formal[4],
    nuances,
  }
}

export const PHRASEBOOK: PhraseMap = {
  'i love you': {
    ja: {
      script: '私はあなたを愛しています',
      pronunciation: 'Watashi wa anata o aishite imasu · wah-TAH-shee wah ah-NAH-tah oh aye-SHEE-teh ee-MAHSS',
      englishMeaning: 'I love you',
      tags: ['Formal', 'Romantic'],
      nuances: [
        {
          version: 'Aishiteru',
          script: '愛してる',
          pronunciation: 'aye-SHEE-teh-roo',
          whenToUse: 'Deep, serious, romantic, formal — wedding / lifetime',
          tags: ['Formal', 'Romantic'],
        },
        {
          version: 'Daisuki',
          script: '大好き',
          pronunciation: 'dye-SKI',
          whenToUse: 'Sweet, casual, everyday — couples, friends, family',
          tags: ['Casual', 'Friendly'],
        },
        {
          version: 'Suki',
          script: '好き',
          pronunciation: 'SOO-kee',
          whenToUse: 'I like you — crush, first confession',
          tags: ['Casual', 'Romantic'],
        },
      ],
    },
    ko: {
      script: '사랑해',
      pronunciation: 'Saranghae · sah-rahng-HYEH',
      englishMeaning: 'I love you',
      tags: ['Casual', 'Romantic'],
      nuances: [
        {
          version: 'Saranghamnida',
          script: '사랑합니다',
          pronunciation: 'sah-rahng-hahm-NEE-dah',
          whenToUse: 'Very formal, solemn, heartfelt — vows, elders, speeches',
          tags: ['Formal', 'Romantic'],
        },
        {
          version: 'Saranghaeyo',
          script: '사랑해요',
          pronunciation: 'sah-rahng-HEH-yoh',
          whenToUse: 'Polite, warm romantic love — everyday with partner or family',
          tags: ['Romantic', 'Friendly'],
        },
        {
          version: 'Saranghae',
          script: '사랑해',
          pronunciation: 'sah-rahng-HYEH',
          whenToUse: 'Close, intimate, casual — couples and very close friends',
          tags: ['Casual', 'Romantic'],
        },
      ],
    },
    ar: {
      script: 'أنا أحبك',
      pronunciation: 'Ana uhibbuk · ah-nah oo-HEE-book',
      englishMeaning: 'I love you',
      tags: ['Formal', 'Romantic'],
      nuances: [
        {
          version: 'Ana uhibbuk',
          script: 'أنا أحبك',
          pronunciation: 'ah-nah oo-HEE-book',
          whenToUse: 'Standard formal & poetic Arabic — heartfelt, sincere',
          tags: ['Formal', 'Romantic'],
        },
        {
          version: 'Bahebbak / Bahebbik',
          script: 'بحبك',
          pronunciation: 'bah-HEB-bahk / bah-HEB-beek',
          whenToUse: 'Warm everyday spoken Arabic — couples, family, close friends',
          tags: ['Casual', 'Friendly'],
        },
        {
          version: "A'shiquk",
          script: 'أعشقك',
          pronunciation: 'ah-SHIH-kook',
          whenToUse: 'Deep poetic devotion — passionate love in poetry or songs',
          tags: ['Old / Poetic', 'Romantic'],
        },
      ],
    },
    ta: {
      script: 'நான் உன்னை காதலிக்கிறேன்',
      pronunciation: 'Naan unnai kaadhalikiren · nahn OON-nye kah-dah-lee-kee-ren',
      englishMeaning: 'I love you',
      tags: ['Formal', 'Romantic'],
      nuances: [
        {
          version: 'Naan unnai kaadhalikiren',
          script: 'நான் உன்னை காதலிக்கிறேன்',
          pronunciation: 'nahn OON-nye kah-dah-lee-kee-ren',
          whenToUse: 'Classic, sincere romantic confession',
          tags: ['Formal', 'Romantic'],
        },
        {
          version: 'Unnai romba pidikkum',
          script: 'உன்னை ரொம்ப பிடிக்கும்',
          pronunciation: 'oon-nye ROHM-bah pee-dee-koom',
          whenToUse: 'Sweet, casual "I really like/love you" — friends, crush, family',
          tags: ['Casual', 'Friendly'],
        },
        {
          version: 'En uyire',
          script: 'என் உயிரே',
          pronunciation: 'en oo-yee-RAY',
          whenToUse: 'Poetic "You are my very life/soul" — deep romance',
          tags: ['Old / Poetic', 'Romantic'],
        },
      ],
    },
    he: {
      script: 'אני אוהב אותך',
      pronunciation: 'Ani ohev otach · ani oh-HEV oh-TAHKH',
      englishMeaning: 'I love you',
      tags: ['Romantic', 'Formal'],
      nuances: [
        {
          version: 'Ani ohev otach',
          script: 'אני אוהב אותך',
          pronunciation: 'ani oh-HEV oh-TAHKH',
          whenToUse: 'Sincere love (man speaking to woman; woman says Ani ohevet otcha)',
          tags: ['Formal', 'Romantic'],
        },
        {
          version: 'Ani met alayich',
          script: 'אני מת עלייך',
          pronunciation: 'ani MET ah-LAH-yeekh',
          whenToUse: 'Casual Israeli "I adore you / crazy about you" — partners & close friends',
          tags: ['Casual', 'Friendly'],
        },
        {
          version: 'Ahuvati',
          script: 'אהובתי',
          pronunciation: 'ah-hoo-vah-TEE',
          whenToUse: 'Poetic "My beloved" — letters, songs, tender moments',
          tags: ['Old / Poetic', 'Romantic'],
        },
      ],
    },
    fr: makePair(
      'I love you',
      ["Je t'aime", "Je t'aime", 'zhuh TEM', 'Deep romantic or family love — heartfelt', ['Formal', 'Romantic']],
      ["Je t'adore", "Je t'adore", 'zhuh tah-DOR', 'Warm, casual "I adore you" — friends, sweet affection', ['Casual', 'Friendly']],
      ["Je t'aime bien", "Je t'aime bien", 'zhuh tem BYEN', 'Friendly "I like you" — platonic warmth', ['Friendly', 'Casual']]
    ),
    es: makePair(
      'I love you',
      ['Te amo', 'Te amo', 'teh AH-moh', 'Deep, serious romantic love — partner or soul mate', ['Formal', 'Romantic']],
      ['Te quiero', 'Te quiero', 'teh KYEH-roh', 'Warm everyday love — friends, family, dating', ['Casual', 'Friendly']],
      ['Te adoro', 'Te adoro', 'teh ah-DOH-roh', 'Tender poetic adoration — very affectionate', ['Old / Poetic', 'Romantic']]
    ),
    af: makePair(
      'I love you',
      ['Ek is lief vir jou', 'Ek is lief vir jou', 'ek is LEEF fer yoh', 'Warm, sincere love — partners, family, close friends', ['Formal', 'Romantic']],
      ['Ek het jou lief', 'Ek het jou lief', 'ek het yoh LEEF', 'Poetic, deep emotional love — vows & heartfelt letters', ['Old / Poetic', 'Romantic']],
      ['Ek hou baie van jou', 'Ek hou baie van jou', 'ek hoh BAH-yah fahn yoh', 'Sweet "I really like you" — crush or friendship', ['Casual', 'Friendly']]
    ),
  },

  'thank you': {
    ja: makePair(
      'Thank you',
      ['Arigatou gozaimasu', 'ありがとうございます', 'ah-ree-GAH-toh goh-zye-MAHSS', 'Polite & formal — elders, strangers, work', ['Formal']],
      ['Arigatou', 'ありがとう', 'ah-ree-GAH-toh', 'Warm casual — friends, family, peers', ['Casual', 'Friendly']],
      ['Domo', 'どうも', 'DOH-moh', 'Quick relaxed "thanks" — everyday passing moment', ['Casual']]
    ),
    ko: makePair(
      'Thank you',
      ['Gamsahamnida', '감사합니다', 'gahm-sah-hahm-NEE-dah', 'Formal & respectful — elders, strangers, work', ['Formal']],
      ['Gomawoyo', '고마워요', 'goh-mah-WOH-yoh', 'Polite friendly thanks — acquaintances', ['Friendly']],
      ['Gomawo', '고마워', 'goh-MAH-woh', 'Casual thanks — close friends & younger people', ['Casual']]
    ),
    ar: makePair(
      'Thank you',
      ['Shukran jazeelan', 'شكراً جزيلاً', 'SHOOK-rahn jah-ZEE-lahn', 'Polite formal "Thank you very much"', ['Formal']],
      ['Shukran', 'شكراً', 'SHOOK-rahn', 'Everyday warm thanks — works everywhere', ['Casual', 'Friendly']],
      ['Yislamo', 'يسلمو', 'yiss-LAH-moh', 'Warm friendly "Bless your hands" — hospitality & favors', ['Friendly']]
    ),
    ta: makePair(
      'Thank you',
      ['Mikka nandri', 'மிக்க நன்றி', 'MEEK-kah NAHN-dree', 'Formal heartfelt "Thank you very much"', ['Formal']],
      ['Nandri', 'நன்றி', 'NAHN-dree', 'Polite everyday "Thank you"', ['Friendly']],
      ['Romba thanks', 'ரொம்ப நன்றி', 'ROHM-bah NAHN-dree', 'Warm casual gratitude among friends', ['Casual']]
    ),
    he: makePair(
      'Thank you',
      ['Toda raba', 'תודה רבה', 'toh-DAH rah-BAH', 'Polite & heartfelt "Thank you very much"', ['Formal', 'Friendly']],
      ['Toda', 'תודה', 'toh-DAH', 'Everyday casual "Thanks"', ['Casual']]
    ),
    fr: makePair(
      'Thank you',
      ['Je vous remercie', 'Je vous remercie', 'zhuh voo ruh-mair-SEE', 'Formal gratitude — professional or elders', ['Formal']],
      ['Merci beaucoup', 'Merci beaucoup', 'mair-SEE boh-KOO', 'Warm everyday "Thank you very much"', ['Friendly', 'Casual']]
    ),
    es: makePair(
      'Thank you',
      ['Muchas gracias', 'Muchas gracias', 'MOO-chahs GRAH-syahs', 'Polite warm "Thank you very much"', ['Formal', 'Friendly']],
      ['Mil gracias', 'Mil gracias', 'meel GRAH-syahs', 'Casual warm "A thousand thanks"', ['Casual', 'Friendly']]
    ),
    af: makePair(
      'Thank you',
      ['Baie dankie', 'Baie dankie', 'BAH-yah DAHN-kee', 'Polite warm "Thank you very much"', ['Formal', 'Friendly']],
      ['Dankie', 'Dankie', 'DAHN-kee', 'Everyday casual "Thanks"', ['Casual']]
    ),
  },

  hello: {
    ja: makePair(
      'Hello',
      ['Konnichiwa', 'こんにちは', 'kohn-nee-chee-WAH', 'Polite daytime greeting — strangers & peers', ['Formal', 'Friendly']],
      ['Yaa / Osu', 'やあ', 'yah', 'Very casual "Hey!" — close friends', ['Casual']]
    ),
    ko: makePair(
      'Hello',
      ['Annyeonghaseyo', '안녕하세요', 'ahn-nyung-hah-SEH-yoh', 'Polite standard hello — almost everyone', ['Formal', 'Friendly']],
      ['Annyeong', '안녕', 'ahn-NYUNG', 'Casual "Hi" — close friends & kids', ['Casual']]
    ),
    ar: makePair(
      'Hello',
      ['As-salamu alaykum', 'السلام عليكم', 'ahs-sah-LAH-moo ah-LAY-koom', 'Respectful formal "Peace be upon you"', ['Formal']],
      ['Marhaba', 'مرحبا', 'MAR-hah-bah', 'Warm friendly "Hello / Welcome"', ['Friendly', 'Casual']],
      ['Ahlan', 'أهلاً', 'AH-lahn', 'Relaxed casual "Hi / Glad to see you"', ['Casual']]
    ),
    ta: makePair(
      'Hello',
      ['Vanakkam', 'வணக்கம்', 'vah-nahk-KAHM', 'Respectful traditional greeting for all ages', ['Formal', 'Friendly']],
      ['Eppadi irukkeenga', 'எப்படி இருக்கீங்க', 'EP-pah-dee ee-roo-KEEN-gah', 'Warm friendly "How are you?" greeting', ['Casual', 'Friendly']]
    ),
    he: makePair(
      'Hello',
      ['Shalom', 'שלום', 'shah-LOHM', 'Classic respectful "Peace / Hello"', ['Formal', 'Old / Poetic']],
      ['Hey / Ma nishma', 'היי / מה נשמע', 'hay / mah neesh-MAH', 'Casual everyday "Hi / What’s up?"', ['Casual', 'Friendly']]
    ),
    fr: makePair(
      'Hello',
      ['Bonjour', 'Bonjour', 'bohn-ZHOOR', 'Polite standard daytime greeting', ['Formal']],
      ['Salut', 'Salut', 'sah-LOO', 'Casual "Hi" — friends & family', ['Casual', 'Friendly']]
    ),
    es: makePair(
      'Hello',
      ['Buenos días', 'Buenos días', 'BWEH-nohs DEE-ahs', 'Polite respectful greeting', ['Formal']],
      ['Hola', 'Hola', 'OH-lah', 'Warm casual "Hi / Hello"', ['Casual', 'Friendly']]
    ),
    af: makePair(
      'Hello',
      ['Goeiedag', 'Goeiedag', 'KHOO-yeh-dahkh', 'Polite formal "Good day"', ['Formal']],
      ['Hallo', 'Hallo', 'hah-LOH', 'Warm everyday "Hello"', ['Casual', 'Friendly']]
    ),
  },

  goodbye: {
    ja: makePair(
      'Goodbye',
      ['Sayounara', 'さようなら', 'sah-yoh-NAH-rah', 'Formal or long farewell', ['Formal']],
      ['Mata ne', 'またね', 'mah-tah NEH', 'Warm casual "See you later!" — friends', ['Casual', 'Friendly']],
      ['Ja ne', 'じゃあね', 'jah NEH', 'Light relaxed "Bye!" — close friends', ['Casual']]
    ),
    ko: makePair(
      'Goodbye',
      ['Annyeonghi gyeseyo', '안녕히 계세요', 'ahn-nyung-hee gyeh-SEH-yoh', 'Polite goodbye when you are leaving', ['Formal']],
      ['Jal ga', '잘 가', 'jahl GAH', 'Casual "Go well / Bye" — close friends', ['Casual', 'Friendly']]
    ),
    ar: makePair(
      'Goodbye',
      ['Ma’a as-salama', 'مع السلامة', 'mah-ah ahs-sah-LAH-mah', 'Warm respectful "Go with peace"', ['Formal', 'Friendly']],
      ['Yalla bye / Ashoofak', 'أشوفك قريب', 'ah-SHOO-fahk kah-REEB', 'Casual "See you soon!" — friends', ['Casual']]
    ),
    ta: makePair(
      'Goodbye',
      ['Poittu varugiren', 'போயிட்டு வருகிறேன்', 'poy-too vah-roo-gee-REN', 'Polite "I will go and return" — auspicious farewell', ['Formal', 'Friendly']],
      ['Poittu varen', 'போயிட்டு வரேன்', 'poy-too vah-REN', 'Warm casual "See you soon!"', ['Casual']]
    ),
    he: makePair(
      'Goodbye',
      ['Lehitraot', 'להתראות', 'leh-heet-rah-OHT', 'Polite "Until we see each other again"', ['Formal', 'Friendly']],
      ['Yalla bye', 'יאללה ביי', 'YAH-lah bye', 'Casual everyday Israeli goodbye', ['Casual']]
    ),
    fr: makePair(
      'Goodbye',
      ['Au revoir', 'Au revoir', 'oh ruh-VWAHR', 'Polite standard goodbye', ['Formal']],
      ['À bientôt', 'À bientôt', 'ah byen-TOH', 'Warm "See you soon" — friends & family', ['Casual', 'Friendly']]
    ),
    es: makePair(
      'Goodbye',
      ['Adiós', 'Adiós', 'ah-DYOHS', 'Classic formal or final goodbye', ['Formal']],
      ['Hasta luego', 'Hasta luego', 'AHS-tah LWEH-goh', 'Friendly casual "See you later"', ['Casual', 'Friendly']]
    ),
    af: makePair(
      'Goodbye',
      ['Totsiens', 'Totsiens', 'toht-SEENS', 'Polite "Until we see again"', ['Formal']],
      ['Sien jou later', 'Sien jou later', 'seen yoh LAH-ter', 'Casual "See you later"', ['Casual', 'Friendly']]
    ),
  },

  friend: {
    ja: makePair(
      'Friend',
      ['Yuujin', '友人', 'YOO-jeen', 'Formal word for friend — writing & introductions', ['Formal']],
      ['Tomodachi', '友達', 'toh-moh-DAH-chee', 'Warm everyday "friend"', ['Casual', 'Friendly']],
      ['Shinyuu', '親友', 'SHEEN-yoo', 'Best friend / kindred soul', ['Old / Poetic', 'Friendly']]
    ),
    ko: makePair(
      'Friend',
      ['Chingu', '친구', 'CHEEN-goo', 'Everyday friend (usually same age)', ['Friendly', 'Casual']],
      ['Jeolchin', '절친', 'JUHL-cheen', 'Close best friend', ['Casual', 'Friendly']]
    ),
    ar: makePair(
      'Friend',
      ['Sadiq', 'صديق', 'sah-DEEK', 'Standard "true friend" (from root for honesty)', ['Formal', 'Friendly']],
      ['Sahib / Habibi', 'صاحب / حبيبي', 'SAH-heeb / hah-BEE-bee', 'Warm casual buddy / dear friend', ['Casual', 'Friendly']]
    ),
    ta: makePair(
      'Friend',
      ['Nanban', 'நண்பன்', 'NAHN-bahn', 'Classic warm "friend" (female: Thozhi)', ['Formal', 'Friendly']],
      ['Machi / Machan', 'மச்சி', 'MAH-chee', 'Playful casual "buddy / pal"', ['Casual']]
    ),
    he: makePair(
      'Friend',
      ['Chaver', 'חבר', 'khah-VAIR', 'Standard "friend" (female: Chavera)', ['Formal', 'Friendly']],
      ['Achi', 'אחי', 'ah-KHEE', 'Casual friendly "bro / close mate"', ['Casual']]
    ),
    fr: makePair(
      'Friend',
      ['Ami / Amie', 'Ami / Amie', 'ah-MEE', 'Classic standard friend', ['Formal', 'Friendly']],
      ['Copain / Copine', 'Copain / Copine', 'koh-PAN / koh-PEEN', 'Casual buddy / pal', ['Casual']]
    ),
    es: makePair(
      'Friend',
      ['Amigo / Amiga', 'Amigo / Amiga', 'ah-MEE-goh', 'Warm universal friend', ['Formal', 'Friendly']],
      ['Compa', 'Compa', 'KOHM-pah', 'Casual close pal', ['Casual']]
    ),
    af: makePair(
      'Friend',
      ['Vriend / Vriendin', 'Vriend / Vriendin', 'freent / freen-DIN', 'Standard warm friend', ['Formal', 'Friendly']],
      ['Chommie / Pel', 'Chommie / Pel', 'CHOH-mee / pel', 'Warm South African casual bestie / pal', ['Casual', 'Friendly']]
    ),
  },

  sorry: {
    ja: makePair(
      'Sorry',
      ['Moushiwake arimasen', '申し訳ありません', 'moh-shee-wah-keh ah-ree-mah-SEN', 'Deep formal apology', ['Formal']],
      ['Sumimasen', 'すみません', 'soo-mee-mah-SEN', 'Polite everyday "Excuse me / Sorry"', ['Friendly']],
      ['Gomen ne', 'ごめんね', 'goh-men NEH', 'Soft casual "Sorry!" — friends & family', ['Casual']]
    ),
    ko: makePair(
      'Sorry',
      ['Joesonghamnida', '죄송합니다', 'jweh-song-hahm-NEE-dah', 'Formal sincere apology', ['Formal']],
      ['Mianhaeyo', '미안해요', 'mee-ahn-HEH-yoh', 'Polite everyday apology', ['Friendly']],
      ['Mianhae', '미안해', 'mee-ahn-HEH', 'Casual apology to close friends', ['Casual']]
    ),
    ar: makePair(
      'Sorry',
      ['Ana asif jiddan', 'أنا آسف جداً', 'ah-nah AH-seef JID-dahn', 'Formal sincere apology', ['Formal']],
      ['Asif / Ma’lesh', 'آسف / معلش', 'AH-seef / mah-LESH', 'Casual everyday "Sorry / My bad"', ['Casual']]
    ),
    ta: makePair(
      'Sorry',
      ['Mannikkavum', 'மன்னிக்கவும்', 'mahn-nee-kah-VOOM', 'Formal polite "Please forgive me"', ['Formal']],
      ['Mannichidunga', 'மன்னிச்சிடுங்க', 'mahn-nee-chee-DOON-gah', 'Warm everyday apology', ['Casual', 'Friendly']]
    ),
    he: makePair(
      'Sorry',
      ['Ani mitsta’er', 'אני מצטער', 'ah-NEE meets-tah-AIR', 'Sincere heartfelt "I am sorry"', ['Formal']],
      ['Slicha', 'סליחה', 'slee-KHAH', 'Everyday "Sorry / Excuse me"', ['Casual', 'Friendly']]
    ),
    fr: makePair(
      'Sorry',
      ['Je suis vraiment désolé', 'Je suis vraiment désolé', 'zhuh swee vray-mahn day-zoh-LAY', 'Sincere formal apology', ['Formal']],
      ['Pardon / Désolé', 'Pardon / Désolé', 'par-DOHN / day-zoh-LAY', 'Everyday quick apology', ['Casual']]
    ),
    es: makePair(
      'Sorry',
      ['Lo siento mucho', 'Lo siento mucho', 'loh SYEN-toh MOO-choh', 'Heartfelt sincere apology', ['Formal']],
      ['Perdón', 'Perdón', 'pair-DOHN', 'Quick casual "Sorry"', ['Casual']]
    ),
    af: makePair(
      'Sorry',
      ['Ek is baie jammer', 'Ek is baie jammer', 'ek is BAH-yah YAH-mer', 'Sincere formal apology', ['Formal']],
      ['Jammer', 'Jammer', 'YAH-mer', 'Quick casual "Sorry"', ['Casual']]
    ),
  },

  please: {
    ja: makePair('Please', ['Onegaishimasu', 'お願いします', 'oh-neh-gye-shee-MAHSS', 'Polite respectful request', ['Formal']], ['Onegai', 'お願い', 'oh-neh-GYE', 'Sweet casual request with friends', ['Casual']]),
    ko: makePair('Please', ['Butakhamnida', '부탁합니다', 'boo-tahk-hahm-NEE-dah', 'Formal respectful request', ['Formal']], ['Jebal / Juseyo', '주세요', 'joo-SEH-yoh', 'Everyday polite "Please give/do"', ['Friendly', 'Casual']]),
    ar: makePair('Please', ['Min fadlik', 'من فضلك', 'meen FAHD-leek', 'Polite standard "Please"', ['Formal']], ['Law samaht', 'لو سمحت', 'low sah-MAHT', 'Warm everyday "If you allow"', ['Friendly', 'Casual']]),
    ta: makePair('Please', ['Dayavu seidhu', 'தயவு செய்து', 'dah-yah-voo SAY-doo', 'Polite formal "Please"', ['Formal']], ['Konjam', 'கொஞ்சம்', 'KOHN-jahm', 'Soft casual "Just a little / please"', ['Casual']]),
    he: makePair('Please', ['Bevakasha', 'בבקשה', 'beh-vah-kah-SHAH', 'Polite & everyday "Please"', ['Formal', 'Friendly']], ['B’vakasha', 'בבקשה', 'vah-kah-SHAH', 'Quick casual spoken form', ['Casual']]),
    fr: makePair('Please', ["S'il vous plaît", "S'il vous plaît", 'seel voo PLEH', 'Formal polite request', ['Formal']], ["S'il te plaît", "S'il te plaît", 'seel tuh PLEH', 'Casual request with friends', ['Casual']]),
    es: makePair('Please', ['Por favor', 'Por favor', 'por fah-VOR', 'Universal polite "Please"', ['Formal', 'Friendly']], ['Porfa', 'Porfa', 'POR-fah', 'Cute casual shorthand', ['Casual']]),
    af: makePair('Please', ['Asseblief', 'Asseblief', 'ah-seh-BLEEF', 'Polite standard "Please"', ['Formal', 'Friendly']], ['Seef / Asseblief', 'Asseblief', 'ah-seh-BLEEF', 'Everyday friendly request', ['Casual']]),
  },

  'good morning': {
    ja: makePair('Good morning', ['Ohayou gozaimasu', 'おはようございます', 'oh-hah-yoh goh-zye-MAHSS', 'Polite morning greeting', ['Formal']], ['Ohayou', 'おはよう', 'oh-hah-YOH', 'Cozy casual morning with family & friends', ['Casual', 'Friendly']]),
    ko: makePair('Good morning', ['Joeun achimimnida', '좋은 아침입니다', 'joh-eun ah-cheem-eem-NEE-dah', 'Polite formal morning greeting', ['Formal']], ['Joeun achim', '좋은 아침', 'joh-eun AH-cheem', 'Warm casual "Good morning!"', ['Casual', 'Friendly']]),
    ar: makePair('Good morning', ['Sabah al-khayr', 'صباح الخير', 'sah-BAH ahl-KHAIR', 'Classic "Morning of goodness"', ['Formal', 'Friendly']], ['Sabah an-noor', 'صباح النور', 'sah-BAH ahn-NOOR', 'Warm reply "Morning of light"', ['Friendly', 'Old / Poetic']]),
    ta: makePair('Good morning', ['Kaalai vanakkam', 'காலை வணக்கம்', 'KAH-lye vah-nahk-KAHM', 'Respectful traditional morning greeting', ['Formal']], ['Iniya kaalai', 'இனிய காலை', 'ee-nee-yah KAH-lye', 'Warm poetic "Sweet morning"', ['Friendly', 'Old / Poetic']]),
    he: makePair('Good morning', ['Boker tov', 'בוקר טוב', 'BOH-kair TOHV', 'Universal warm "Good morning"', ['Formal', 'Friendly']], ['Boker or', 'בוקר אור', 'BOH-kair OHR', 'Poetic warm "Morning of light"', ['Old / Poetic', 'Friendly']]),
    fr: makePair('Good morning', ['Bonjour', 'Bonjour', 'bohn-ZHOOR', 'Polite standard morning greeting', ['Formal']], ['Bon matin', 'Bon matin', 'bohn mah-TAN', 'Cozy friendly morning greeting', ['Casual', 'Friendly']]),
    es: makePair('Good morning', ['Buenos días', 'Buenos días', 'BWEH-nohs DEE-ahs', 'Polite universal morning greeting', ['Formal', 'Friendly']], ['Buen día', 'Buen día', 'bwen DEE-ah', 'Warm casual morning', ['Casual']]),
    af: makePair('Good morning', ['Goeiemôre', 'Goeiemôre', 'KHOO-yeh-MOH-reh', 'Polite warm "Good morning"', ['Formal', 'Friendly']], ['Môre', 'Môre', 'MOH-reh', 'Casual friendly "Morning!"', ['Casual']]),
  },

  'good night': {
    ja: makePair('Good night', ['Oyasuminasai', 'おやすみなさい', 'oh-yah-soo-mee-nah-SYE', 'Polite warm "Rest well"', ['Formal']], ['Oyasumi', 'おやすみ', 'oh-yah-SOO-mee', 'Cozy casual "Night!" — family & close friends', ['Casual', 'Friendly']]),
    ko: makePair('Good night', ['Annyeonghi jumuseyo', '안녕히 주무세요', 'ahn-nyung-hee joo-moo-SEH-yoh', 'Respectful "Sleep peacefully" — elders', ['Formal']], ['Jal ja', '잘 자', 'jahl JAH', 'Sweet casual "Sleep well" — loved ones', ['Casual', 'Romantic']]),
    ar: makePair('Good night', ['Tusbih ala khayr', 'تصبح على خير', 'TOOS-beeh ah-lah KHAIR', 'Classic "May you wake to goodness"', ['Formal', 'Friendly']], ['Layla sa’ida', 'ليلة سعيدة', 'LY-lah sah-EE-dah', 'Warm gentle "Happy night"', ['Casual', 'Friendly']]),
    ta: makePair('Good night', ['Iravu vanakkam', 'இரவு வணக்கம்', 'ee-rah-voo vah-nahk-KAHM', 'Polite formal "Good night"', ['Formal']], ['Nalla thoongunga', 'நல்லா தூங்குங்க', 'NAHL-lah TOON-goon-gah', 'Warm caring "Sleep well"', ['Casual', 'Friendly']]),
    he: makePair('Good night', ['Layla tov', 'לילה טוב', 'LY-lah TOHV', 'Universal warm "Good night"', ['Formal', 'Friendly']], ['Chalomot paz', 'חלומות פז', 'khah-loh-MOHT PAHZ', 'Sweet "Golden dreams"', ['Old / Poetic', 'Casual']]),
    fr: makePair('Good night', ['Bonne nuit', 'Bonne nuit', 'bohn NWEE', 'Warm "Good night"', ['Formal', 'Friendly']], ['Fais de beaux rêves', 'Fais de beaux rêves', 'feh duh boh REV', 'Cozy "Sweet dreams"', ['Casual', 'Romantic']]),
    es: makePair('Good night', ['Buenas noches', 'Buenas noches', 'BWEH-nahs NOH-ches', 'Polite universal "Good night"', ['Formal', 'Friendly']], ['Dulces sueños', 'Dulces sueños', 'DOOL-ses SWEH-nyohs', 'Sweet casual "Sweet dreams"', ['Casual', 'Romantic']]),
    af: makePair('Good night', ['Goeienag', 'Goeienag', 'KHOO-yeh-nahkh', 'Polite warm "Good night"', ['Formal']], ['Lekker slaap', 'Lekker slaap', 'LEK-ker slahp', 'Cozy South African "Sleep nicely!"', ['Casual', 'Friendly']]),
  },

  'how are you': {
    ja: makePair('How are you?', ['Ogenki desu ka', 'お元気ですか', 'oh-GEN-kee dess kah', 'Polite "Are you well?"', ['Formal']], ['Genki?', '元気？', 'GEN-kee', 'Casual "Doing good?" — friends', ['Casual', 'Friendly']]),
    ko: makePair('How are you?', ['Jal jinaesyeosseoyo?', '잘 지내셨어요?', 'jahl jee-neh-shuh-SUH-yoh', 'Polite warm "Have you been well?"', ['Formal']], ['Jal jinae?', '잘 지내?', 'jahl jee-NEH', 'Casual check-in with friends', ['Casual']]),
    ar: makePair('How are you?', ['Kayfa haluk?', 'كيف حالك؟', 'KAY-fah HAH-look', 'Standard formal "How is your state?"', ['Formal']], ['Kifak / Kifik?', 'كيفك؟', 'KEE-fahk / KEE-feek', 'Warm everyday conversational check-in', ['Casual', 'Friendly']]),
    ta: makePair('How are you?', ['Neengal eppadi irukkireergal?', 'நீங்கள் எப்படி இருக்கிறீர்கள்?', 'NEEN-gahl ep-pah-dee ee-roo-kee-REER-gahl', 'Respectful formal', ['Formal']], ['Eppadi irukka?', 'எப்படி இருக்க?', 'ep-pah-dee ee-ROOK-kah', 'Casual warm check-in with friends', ['Casual']]),
    he: makePair('How are you?', ['Ma shlomcha / shlomech?', 'מה שלומך?', 'mah shlohm-KHAH / shloh-MEKH', 'Polite "How is your peace?"', ['Formal', 'Friendly']], ['Ma kore?', 'מה קורה?', 'mah koh-REH', 'Casual "What’s happening?"', ['Casual']]),
    fr: makePair('How are you?', ['Comment allez-vous ?', 'Comment allez-vous ?', 'koh-mahn tah-lay VOO', 'Formal polite', ['Formal']], ['Ça va ?', 'Ça va ?', 'sah VAH', 'Everyday casual "How’s it going?"', ['Casual', 'Friendly']]),
    es: makePair('How are you?', ['¿Cómo está usted?', '¿Cómo está usted?', 'KOH-moh ehs-TAH oos-TED', 'Respectful formal', ['Formal']], ['¿Cómo estás?', '¿Cómo estás?', 'KOH-moh ehs-TAHS', 'Warm everyday friendly', ['Casual', 'Friendly']]),
    af: makePair('How are you?', ['Hoe gaan dit met u?', 'Hoe gaan dit met u?', 'hoo khahn dit met ee', 'Respectful formal', ['Formal']], ['Hoe gaan dit?', 'Hoe gaan dit?', 'hoo KHAHN dit', 'Warm everyday "How’s it going?"', ['Casual', 'Friendly']]),
  },

  'i miss you': {
    ja: makePair('I miss you', ['Aitai desu', '会いたいです', 'aye-TYE dess', 'Polite heartfelt "I want to see you"', ['Formal', 'Romantic']], ['Aitai', '会いたい', 'aye-TYE', 'Tender casual "I miss you" — partner or close friend', ['Casual', 'Romantic']]),
    ko: makePair('I miss you', ['Bogo sipeoyo', '보고 싶어요', 'boh-goh shee-POH-yoh', 'Polite tender "I want to see you"', ['Friendly', 'Romantic']], ['Bogo sipeo', '보고 싶어', 'boh-goh shee-POH', 'Intimate casual "I miss you"', ['Casual', 'Romantic']]),
    ar: makePair('I miss you', ['Ashtaqu ilayk', 'أشتاق إليك', 'ahsh-TAH-koo ee-LAYK', 'Poetic formal longing', ['Formal', 'Old / Poetic']], ['Wahachtini', 'وحشتيني', 'wah-hahsh-TEE-nee', 'Warm everyday "I miss you so much"', ['Casual', 'Romantic']]),
    ta: makePair('I miss you', ['Unnai romba thedugiren', 'உன்னை ரொம்ப தேடுகிறேன்', 'oon-nye rohm-bah teh-doo-gee-REN', 'Poetic "My heart searches for you"', ['Old / Poetic', 'Romantic']], ['Unnai romba miss panren', 'உன்னை ரொம்ப மிஸ் பண்றேன்', 'oon-nye rohm-bah miss pahn-REN', 'Casual everyday spoken Tamil', ['Casual', 'Friendly']]),
    he: makePair('I miss you', ['Ani mitga’agea elayich', 'אני מתגעגע אלייך', 'ah-NEE meet-gah-ah-GAY-ah eh-LAH-yeekh', 'Heartfelt "I long for you"', ['Formal', 'Romantic']], ['Mitga’agea!', 'מתגעגע!', 'meet-gah-ah-GAY-ah', 'Warm casual "Miss you!"', ['Casual', 'Friendly']]),
    fr: makePair('I miss you', ['Vous me manquez', 'Vous me manquez', 'voo muh mahn-KAY', 'Formal heartfelt', ['Formal']], ['Tu me manques', 'Tu me manques', 'too muh MAHNK', 'Tender romantic / close friend', ['Casual', 'Romantic']]),
    es: makePair('I miss you', ['Te extraño mucho', 'Te extraño mucho', 'teh ehks-TRAH-nyoh MOO-choh', 'Heartfelt warm longing', ['Formal', 'Romantic']], ['Te echo de menos', 'Te echo de menos', 'teh EH-choh deh MEH-nohs', 'Warm everyday Spanish', ['Casual', 'Friendly']]),
    af: makePair('I miss you', ['Ek mis jou baie', 'Ek mis jou baie', 'ek miss yoh BAH-yah', 'Heartfelt "I miss you a lot"', ['Romantic', 'Friendly']], ['Ek verlang na jou', 'Ek verlang na jou', 'ek fer-LAHNG nah yoh', 'Poetic deep longing for someone', ['Old / Poetic', 'Romantic']]),
  },

  welcome: {
    ja: makePair('Welcome', ['Youkoso', 'ようこそ', 'YOH-koh-soh', 'Warm gracious welcome to a place', ['Formal', 'Friendly']], ['Irasshai', 'いらっしゃい', 'ee-rahsh-SHYE', 'Cozy welcoming "Come on in!"', ['Casual', 'Friendly']]),
    ko: makePair('Welcome', ['Hwanyeonghamnida', '환영합니다', 'hwahn-yung-hahm-NEE-dah', 'Formal gracious welcome', ['Formal']], ['Eoseo wa', '어서 와', 'oh-soh WAH', 'Warm casual "Come right in!"', ['Casual', 'Friendly']]),
    ar: makePair('Welcome', ['Ahlan wa sahlan', 'أهلاً وسهلاً', 'AH-lahn wah SAH-lahn', 'Classic warm "You have arrived among family"', ['Formal', 'Friendly']], ['Hala', 'هلا', 'HAH-lah', 'Short warm casual welcome', ['Casual']]),
    ta: makePair('Welcome', ['Nalvaravu', 'நல்வரவு', 'nahl-vah-rah-VOO', 'Formal auspicious welcome', ['Formal']], ['Vaanga vaanga', 'வாங்க வாங்க', 'VAHN-gah VAHN-gah', 'Cozy warm "Come in, come in!"', ['Friendly', 'Casual']]),
    he: makePair('Welcome', ['Baruch haba', 'ברוך הבא', 'bah-ROOKH hah-BAH', 'Classic "Blessed is the one who arrives"', ['Formal', 'Old / Poetic']], ['Bruchim haba’im', 'ברוכים הבאים', 'broo-KHEEM hah-bah-EEM', 'Warm welcome to guests', ['Friendly']]),
    fr: makePair('Welcome', ['Soyez le bienvenu', 'Soyez le bienvenu', 'swah-yay luh byen-vuh-NOO', 'Gracious formal welcome', ['Formal']], ['Bienvenue', 'Bienvenue', 'byen-vuh-NOO', 'Warm everyday welcome', ['Friendly', 'Casual']]),
    es: makePair('Welcome', ['Sea bienvenido', 'Sea bienvenido', 'SEH-ah byen-beh-NEE-doh', 'Polite formal welcome', ['Formal']], ['Bienvenido', 'Bienvenido', 'byen-beh-NEE-doh', 'Warm everyday welcome', ['Friendly', 'Casual']]),
    af: makePair('Welcome', ['Hartlik welkom', 'Hartlik welkom', 'HAHRT-lik VEL-kohm', 'Warm formal "Heartily welcome"', ['Formal', 'Friendly']], ['Welkom', 'Welkom', 'VEL-kohm', 'Everyday warm welcome', ['Casual']]),
  },

  yes: {
    ja: makePair('Yes', ['Hai', 'はい', 'hye', 'Polite respectful yes', ['Formal']], ['Un', 'うん', 'oon', 'Casual friendly "yeah"', ['Casual']]),
    ko: makePair('Yes', ['Ne / Ye', '네', 'neh', 'Polite respectful yes', ['Formal']], ['Eung', '응', 'eung', 'Casual "yeah" with close friends', ['Casual']]),
    ar: makePair('Yes', ['Na’am', 'نعم', 'nah-AHM', 'Standard formal yes', ['Formal']], ['Aywa', 'أيوه', 'AY-wah', 'Everyday conversational "yeah"', ['Casual']]),
    ta: makePair('Yes', ['Aamam', 'ஆமாம்', 'AH-mahm', 'Polite standard yes', ['Formal']], ['Aama', 'ஆமா', 'AH-mah', 'Casual spoken yes', ['Casual']]),
    he: makePair('Yes', ['Ken', 'כן', 'ken', 'Standard universal yes', ['Formal', 'Friendly']], ['Betach', 'בטח', 'BEH-tahkh', 'Warm casual "Sure / Of course!"', ['Casual']]),
    fr: makePair('Yes', ['Oui', 'Oui', 'wee', 'Standard polite yes', ['Formal']], ['Ouais', 'Ouais', 'weh', 'Casual "yeah"', ['Casual']]),
    es: makePair('Yes', ['Sí', 'Sí', 'see', 'Universal yes', ['Formal', 'Friendly']], ['Claro', 'Claro', 'KLAH-roh', 'Warm casual "Sure!"', ['Casual']]),
    af: makePair('Yes', ['Ja, sekerlik', 'Ja, sekerlik', 'yah SEH-ker-lik', 'Polite "Yes, certainly"', ['Formal']], ['Ja', 'Ja', 'yah', 'Everyday yes', ['Casual']]),
  },

  no: {
    ja: makePair('No', ['Iie', 'いいえ', 'EE-eh', 'Polite gentle no', ['Formal']], ['Uun', 'ううん', 'oo-oon', 'Casual soft "nope"', ['Casual']]),
    ko: makePair('No', ['Aniyo', '아니요', 'ah-nee-YOH', 'Polite respectful no', ['Formal']], ['Ani', '아니', 'ah-NEE', 'Casual no with friends', ['Casual']]),
    ar: makePair('No', ['La', 'لا', 'lah', 'Standard universal no', ['Formal']], ['La shukran', 'لا شكراً', 'lah SHOOK-rahn', 'Polite "No, thank you"', ['Friendly']]),
    ta: makePair('No', ['Illai', 'இல்லை', 'eel-LYE', 'Standard polite no', ['Formal']], ['Illa', 'இல்ல', 'EEL-lah', 'Casual spoken no', ['Casual']]),
    he: makePair('No', ['Lo', 'לא', 'loh', 'Standard universal no', ['Formal']], ['Lo toda', 'לא תודה', 'loh toh-DAH', 'Polite "No, thank you"', ['Friendly']]),
    fr: makePair('No', ['Non, merci', 'Non, merci', 'nohn mair-SEE', 'Polite "No, thank you"', ['Formal']], ['Non', 'Non', 'nohn', 'Everyday no', ['Casual']]),
    es: makePair('No', ['No, gracias', 'No, gracias', 'noh GRAH-syahs', 'Polite "No, thank you"', ['Formal']], ['No', 'No', 'noh', 'Everyday no', ['Casual']]),
    af: makePair('No', ['Nee dankie', 'Nee dankie', 'neh DAHN-kee', 'Polite "No, thank you"', ['Formal']], ['Nee', 'Nee', 'neh', 'Everyday no', ['Casual']]),
  },

  'excuse me': {
    ja: makePair('Excuse me', ['Shitsurei shimasu', '失礼します', 'shee-tsoo-ray shee-MAHSS', 'Formal polite when entering or interrupting', ['Formal']], ['Sumimasen', 'すみません', 'soo-mee-mah-SEN', 'Everyday polite "Excuse me"', ['Friendly', 'Casual']]),
    ko: makePair('Excuse me', ['Sillyehamnida', '실례합니다', 'sheel-lyeh-hahm-NEE-dah', 'Polite formal "Excuse me"', ['Formal']], ['Jeogiyo', '저기요', 'joh-gee-YOH', 'Everyday "Excuse me" to get attention', ['Casual', 'Friendly']]),
    ar: makePair('Excuse me', ['Afwan', 'عفواً', 'AHF-wahn', 'Polite formal "Pardon me"', ['Formal']], ['Law samaht', 'لو سمحت', 'low sah-MAHT', 'Everyday friendly "Excuse me"', ['Casual', 'Friendly']]),
    ta: makePair('Excuse me', ['Mannikkavum', 'மன்னிக்கவும்', 'mahn-nee-kah-VOOM', 'Polite formal pardon', ['Formal']], ['Konjam vazhi', 'கொஞ்சம் வழி', 'KOHN-jahm vah-ZHEE', 'Everyday "Excuse me / little space"', ['Casual']]),
    he: makePair('Excuse me', ['Slicha', 'סליחה', 'slee-KHAH', 'Universal polite "Excuse me"', ['Formal', 'Friendly']], ['Rega, slicha', 'רגע, סליחה', 'REH-gah slee-KHAH', 'Casual "One moment, excuse me"', ['Casual']]),
    fr: makePair('Excuse me', ['Excusez-moi', 'Excusez-moi', 'eks-koo-zay MWAH', 'Polite formal', ['Formal']], ['Pardon', 'Pardon', 'par-DOHN', 'Quick casual', ['Casual']]),
    es: makePair('Excuse me', ['Disculpe', 'Disculpe', 'dees-KOOL-peh', 'Polite formal', ['Formal']], ['Perdona', 'Perdona', 'pair-DOH-nah', 'Casual friendly', ['Casual']]),
    af: makePair('Excuse me', ['Verskoon my', 'Verskoon my', 'fer-SKOHN may', 'Polite standard "Excuse me"', ['Formal']], ['Ekskuus', 'Ekskuus', 'eks-KEES', 'Everyday quick "Excuse me"', ['Casual']]),
  },

  congratulations: {
    ja: makePair('Congratulations', ['Omedetou gozaimasu', 'おめでとうございます', 'oh-meh-deh-toh goh-zye-MAHSS', 'Polite formal celebration', ['Formal']], ['Omedetou!', 'おめでとう！', 'oh-meh-deh-TOH', 'Joyful casual congrats to friends', ['Casual', 'Friendly']]),
    ko: makePair('Congratulations', ['Chukhahamnida', '축하합니다', 'chook-hah-hahm-NEE-dah', 'Formal joyful congratulations', ['Formal']], ['Chukhahae!', '축하해!', 'chook-hah-HEH', 'Warm casual congrats to friends', ['Casual', 'Friendly']]),
    ar: makePair('Congratulations', ['Alf mabrook', 'ألف مبروك', 'ahlf mahb-ROOK', 'Joyful "A thousand blessings!"', ['Formal', 'Friendly']], ['Mabrook!', 'مبروك!', 'mahb-ROOK', 'Warm everyday congrats', ['Casual']]),
    ta: makePair('Congratulations', ['Vaazhthukkal', 'வாழ்த்துக்கள்', 'VAHZH-too-kahl', 'Heartfelt classic congratulations', ['Formal', 'Friendly']], ['Super pa!', 'சூப்பர்!', 'SOO-per', 'Playful casual celebration', ['Casual']]),
    he: makePair('Congratulations', ['Mazal tov', 'מזל טוב', 'mah-ZAHL TOHV', 'Classic joyful "Good fortune!"', ['Formal', 'Friendly']], ['Kol hakavod!', 'כל הכבוד!', 'kohl hah-kah-VOHD', 'Warm "Well done!"', ['Casual', 'Friendly']]),
    fr: makePair('Congratulations', ['Toutes mes félicitations', 'Toutes mes félicitations', 'toot may fay-lee-see-tah-SYOHN', 'Formal warm congrats', ['Formal']], ['Bravo !', 'Bravo !', 'brah-VOH', 'Cheerful casual congrats', ['Casual', 'Friendly']]),
    es: makePair('Congratulations', ['Muchas felicidades', 'Muchas felicidades', 'MOO-chahs feh-lee-see-DAH-des', 'Warm formal celebration', ['Formal']], ['¡Enhorabuena!', '¡Enhorabuena!', 'en-oh-rah-BWEH-nah', 'Joyful friendly congrats', ['Friendly', 'Casual']]),
    af: makePair('Congratulations', ['Baie geluk', 'Baie geluk', 'BAH-yah kheh-LEEK', 'Warm sincere congratulations', ['Formal', 'Friendly']], ['Geluk!', 'Geluk!', 'kheh-LEEK', 'Cheerful casual congrats', ['Casual']]),
  },

  'good luck': {
    ja: makePair('Good luck', ['Ganbatte kudasai', '頑張ってください', 'gahn-baht-teh koo-dah-SYE', 'Polite encouraging "Do your best!"', ['Formal']], ['Ganbatte!', '頑張って！', 'gahn-baht-TEH', 'Warm cheerful encouragement to friends', ['Casual', 'Friendly']]),
    ko: makePair('Good luck', ['Haenguneul bireoyo', '행운을 빌어요', 'heng-oon-eul bee-roh-YOH', 'Polite "I wish you good luck"', ['Formal']], ['Hwaiting!', '화이팅!', 'HWYE-ting', 'Cheerful everyday "You got this!"', ['Casual', 'Friendly']]),
    ar: makePair('Good luck', ['Bittawfiq', 'بالتوفيق', 'beet-tow-FEEK', 'Warm respectful "With success & guidance"', ['Formal', 'Friendly']], ['Hazz sa’id', 'حظ سعيد', 'hahz sah-EED', 'Friendly everyday "Good luck"', ['Casual']]),
    ta: makePair('Good luck', ['Vetri pera vaazhthukkal', 'வெற்றி பெற வாழ்த்துக்கள்', 'VET-tree peh-rah VAHZH-too-kahl', 'Formal blessing for success', ['Formal']], ['Nalla nadakkum', 'நல்லா நடக்கும்', 'NAHL-lah nah-dahk-KOOM', 'Warm comforting "It will go well!"', ['Casual', 'Friendly']]),
    he: makePair('Good luck', ['Behatzlacha', 'בהצלחה', 'beh-hahts-lah-KHAH', 'Universal warm "With success!"', ['Formal', 'Friendly']], ['Hatzlacha!', 'הצלחה!', 'hahts-lah-KHAH', 'Quick cheerful "Good luck!"', ['Casual']]),
    fr: makePair('Good luck', ['Je vous souhaite bonne chance', 'Je vous souhaite bonne chance', 'zhuh voo soo-et bohn SHAHNS', 'Formal warm wishes', ['Formal']], ['Bonne chance !', 'Bonne chance !', 'bohn SHAHNS', 'Everyday friendly "Good luck!"', ['Casual', 'Friendly']]),
    es: makePair('Good luck', ['Le deseo mucha suerte', 'Le deseo mucha suerte', 'leh deh-SEH-oh MOO-chah SWAIR-teh', 'Formal warm wishes', ['Formal']], ['¡Buena suerte!', '¡Buena suerte!', 'BWEH-nah SWAIR-teh', 'Everyday friendly "Good luck!"', ['Casual', 'Friendly']]),
    af: makePair('Good luck', ['Alle voorspoed', 'Alle voorspoed', 'AH-leh FOR-spoot', 'Warm formal "All prosperity & luck"', ['Formal']], ['Sterkte!', 'Sterkte!', 'STAIRK-teh', 'Classic South African "Strength & good luck!"', ['Casual', 'Friendly']]),
  },

  'see you soon': {
    ja: makePair('See you soon', ['Mata oai shimashou', 'またお会いしましょう', 'mah-tah oh-aye shee-mah-SHOH', 'Polite formal "Let us meet again"', ['Formal']], ['Mata sugu ne', 'またすぐね', 'mah-tah SOO-goo neh', 'Warm casual "See you real soon!"', ['Casual', 'Friendly']]),
    ko: makePair('See you soon', ['Got dasi boeyo', '곧 다시 봬요', 'goht dah-shee BWEH-yoh', 'Polite "See you again soon"', ['Formal']], ['Itta bwa', '이따 봐', 'ee-tah BWAH', 'Casual "See you in a bit!"', ['Casual']]),
    ar: makePair('See you soon', ['Ila al-liqa’ qariban', 'إلى اللقاء قريباً', 'ee-lah ahl-lee-KAH kah-REE-bahn', 'Formal "Until we meet soon"', ['Formal']], ['Ashoofak qarib', 'أشوفك قريب', 'ah-SHOO-fahk kah-REEB', 'Friendly casual "See you soon"', ['Casual', 'Friendly']]),
    ta: makePair('See you soon', ['Viraivil sandhippom', 'விரைவில் சந்திப்போம்', 'vee-rye-veel sahn-dee-POHM', 'Formal "We shall meet soon"', ['Formal']], ['Seekiram paarkalam', 'சீக்கிரம் பார்க்கலாம்', 'SEE-kee-rahm pahr-kah-LAHM', 'Warm casual "Let’s catch up soon!"', ['Casual', 'Friendly']]),
    he: makePair('See you soon', ['Nitra’eh bekarov', 'נתראה בקרוב', 'neet-rah-EH beh-kah-ROHV', 'Warm "We will see each other soon"', ['Formal', 'Friendly']], ['Nitra’eh!', 'נתראה!', 'neet-rah-EH', 'Casual "See ya!"', ['Casual']]),
    fr: makePair('See you soon', ['À très bientôt', 'À très bientôt', 'ah treh byen-TOH', 'Warm polite "See you very soon"', ['Formal', 'Friendly']], ['À plus !', 'À plus !', 'ah PLOOS', 'Casual "See ya!"', ['Casual']]),
    es: makePair('See you soon', ['Hasta pronto', 'Hasta pronto', 'AHS-tah PROHN-toh', 'Warm universal "See you soon"', ['Formal', 'Friendly']], ['Nos vemos pronto', 'Nos vemos pronto', 'nohs BEH-mohs PROHN-toh', 'Friendly casual', ['Casual']]),
    af: makePair('See you soon', ['Sien jou binnekort', 'Sien jou binnekort', 'seen yoh BIN-eh-kort', 'Warm standard "See you soon"', ['Formal', 'Friendly']], ['Sien jou gou', 'Sien jou gou', 'seen yoh khoh', 'Cozy casual "See you soon!"', ['Casual']]),
  },

  'take care': {
    ja: makePair('Take care', ['Okarada o odaiji ni', 'お体をお大事に', 'oh-kah-rah-dah oh oh-dye-jee nee', 'Formal caring "Please take good care of your health"', ['Formal']], ['Ki o tsukete ne', '気をつけてね', 'kee oh tsoo-keh-teh NEH', 'Warm casual "Take care / be safe!"', ['Casual', 'Friendly']]),
    ko: makePair('Take care', ['Geongang jal chaenggiseyo', '건강 잘 챙기세요', 'gun-gahng jahl cheng-gee-SEH-yoh', 'Polite caring "Look after your health"', ['Formal']], ['Jal chaenggyeo', '잘 챙겨', 'jahl CHENG-gyuh', 'Warm casual care for friends', ['Casual', 'Friendly']]),
    ar: makePair('Take care', ['Intabih li-nafsik', 'انتبه لنفسك', 'een-tah-BEEH lee-NAHF-seek', 'Sincere formal "Take care of yourself"', ['Formal']], ['Khalli balak min nafsak', 'خلي بالك من نفسك', 'KHAH-lee BAH-lahk meen NAHF-sahk', 'Warm everyday caring farewell', ['Casual', 'Friendly']]),
    ta: makePair('Take care', ['Gavanamaaga irungal', 'கவனமாக இருங்கள்', 'gah-vah-nah-MAH-gah ee-roon-GAHL', 'Respectful caring "Stay safe and careful"', ['Formal']], ['Paathukko', 'பாத்துக்கோ', 'PAH-too-koh', 'Tender casual "Take care of yourself"', ['Casual', 'Friendly']]),
    he: makePair('Take care', ['Tishmor al atzmecha', 'תשמור על עצמך', 'teesh-MOR ahl ahts-meh-KHAH', 'Warm caring "Guard yourself well"', ['Formal', 'Friendly']], ['Tishmeru al atzmechem', 'תשמרו על עצמכם', 'teesh-meh-ROO ahl ahts-meh-KHEM', 'Warm plural "Take care, everyone"', ['Friendly']]),
    fr: makePair('Take care', ['Prenez bien soin de vous', 'Prenez bien soin de vous', 'pruh-nay byen swan duh VOO', 'Warm formal care', ['Formal']], ['Prends soin de toi', 'Prends soin de toi', 'prahn swan duh TWAH', 'Tender casual care', ['Casual', 'Friendly']]),
    es: makePair('Take care', ['Cuídese mucho', 'Cuídese mucho', 'KWEE-deh-seh MOO-choh', 'Respectful formal care', ['Formal']], ['Cuídate mucho', 'Cuídate mucho', 'KWEE-dah-teh MOO-choh', 'Warm everyday care', ['Casual', 'Friendly']]),
    af: makePair('Take care', ['Pas uself mooi op', 'Pas uself mooi op', 'pahs ee-SELF moy ohp', 'Polite formal care', ['Formal']], ['Pas jouself op', 'Pas jouself op', 'pahs yoh-SELF ohp', 'Warm everyday "Take care of yourself"', ['Casual', 'Friendly']]),
  },

  'you are beautiful': {
    ja: makePair('You are beautiful', ['Anata wa utsukushii desu', 'あなたは美しいです', 'ah-nah-tah wah oo-tsoo-koo-SHEE dess', 'Poetic, deep formal beauty', ['Formal', 'Old / Poetic']], ['Kirei da ne', 'きれいだね', 'kee-RAY dah neh', 'Sweet casual "You’re so pretty"', ['Casual', 'Romantic']]),
    ko: makePair('You are beautiful', ['Areumdawoyo', '아름다워요', 'ah-reum-dah-WOH-yoh', 'Poetic, graceful beauty', ['Formal', 'Old / Poetic']], ['Yeppeo', '예뻐', 'yeh-POH', 'Sweet casual "You’re pretty!"', ['Casual', 'Romantic']]),
    ar: makePair('You are beautiful', ['Anti jameela jiddan', 'أنتِ جميلة جداً', 'AHN-tee jah-MEE-lah JID-dahn', 'Classic poetic "You are very beautiful"', ['Formal', 'Romantic']], ['Helwa awi', 'حلوة أوي', 'HEL-wah AH-wee', 'Warm sweet everyday compliment', ['Casual', 'Friendly']]),
    ta: makePair('You are beautiful', ['Neengal migavum azhagaaga irukkireergal', 'நீங்கள் மிகவும் அழகாக இருக்கிறீர்கள்', 'NEEN-gahl mee-gah-voom ah-zhah-GAH-gah ee-roo-kee-REER-gahl', 'Gracious formal compliment', ['Formal']], ['Romba azhaga irukka', 'ரொம்ப அழகா இருக்க', 'ROHM-bah ah-zhah-GAH ee-ROOK-kah', 'Sweet casual "You look so lovely"', ['Casual', 'Romantic']]),
    he: makePair('You are beautiful', ['At yafa me’od', 'את יפה מאוד', 'aht yah-FAH meh-OHD', 'Heartfelt "You are very beautiful"', ['Formal', 'Romantic']], ['At mahamemet', 'את מהממת', 'aht mah-hah-MEH-met', 'Warm casual "You’re stunning!"', ['Casual', 'Friendly']]),
    fr: makePair('You are beautiful', ['Vous êtes magnifique', 'Vous êtes magnifique', 'voo zet mah-nyee-FEEK', 'Gracious formal', ['Formal']], ['Tu es magnifique', 'Tu es magnifique', 'too eh mah-nyee-FEEK', 'Warm romantic compliment', ['Casual', 'Romantic']]),
    es: makePair('You are beautiful', ['Eres hermosa', 'Eres hermosa', 'EH-res air-MOH-sah', 'Deep poetic beauty', ['Romantic', 'Old / Poetic']], ['Qué linda eres', 'Qué linda eres', 'keh LEEN-dah EH-res', 'Sweet warm compliment', ['Casual', 'Friendly']]),
    af: makePair('You are beautiful', ['Jy is pragtig', 'Jy is pragtig', 'yay is PRAHKH-tikh', 'Warm heartfelt "You are gorgeous"', ['Romantic', 'Friendly']], ['Jy lyk mooi', 'Jy lyk mooi', 'yay layk moy', 'Sweet casual "You look lovely"', ['Casual']]),
  },

  'happy birthday': {
    ja: makePair('Happy birthday', ['Otanjoubi omedetou gozaimasu', 'お誕生日おめでとうございます', 'oh-tahn-joh-bee oh-meh-deh-toh goh-zye-MAHSS', 'Polite birthday wish', ['Formal']], ['Tanjoubi omedetou!', '誕生日おめでとう！', 'tahn-joh-bee oh-meh-deh-TOH', 'Cheerful casual birthday wish', ['Casual', 'Friendly']]),
    ko: makePair('Happy birthday', ['Saengil chukhahamnida', '생일 축하합니다', 'seng-eel chook-hah-hahm-NEE-dah', 'Polite formal birthday wish', ['Formal']], ['Saengil chukhahae!', '생일 축하해!', 'seng-eel chook-hah-HEH', 'Warm casual wish for friends', ['Casual', 'Friendly']]),
    ar: makePair('Happy birthday', ['Eid milad sa’id', 'عيد ميلاد سعيد', 'eed mee-LAHD sah-EED', 'Classic warm "Happy birthday"', ['Formal', 'Friendly']], ['Kul sana wa anta tayyib', 'كل سنة وأنت طيب', 'kool SAH-nah wah AHN-tah TIE-yeeb', 'Heartfelt "May every year find you well"', ['Friendly', 'Old / Poetic']]),
    ta: makePair('Happy birthday', ['Iniya pirandhanaal vaazhthukkal', 'இனிய பிறந்தநாள் வாழ்த்துக்கள்', 'ee-nee-yah pee-rahn-dah-nahl VAHZH-too-kahl', 'Classic heartfelt birthday blessing', ['Formal', 'Friendly']], ['Pirandhanaal vaazhthukkal!', 'பிறந்தநாள் வாழ்த்துக்கள்!', 'pee-rahn-dah-nahl VAHZH-too-kahl', 'Warm everyday wish', ['Casual']]),
    he: makePair('Happy birthday', ['Yom huledet sameach', 'יום הולדת שמח', 'yohm hoo-LEH-det sah-MAY-akh', 'Universal joyful "Happy birthday!"', ['Formal', 'Friendly']], ['Mazal tov!', 'מזל טוב!', 'mah-ZAHL TOHV', 'Short cheerful celebration', ['Casual']]),
    fr: makePair('Happy birthday', ['Joyeux anniversaire', 'Joyeux anniversaire', 'zhwah-yuh ah-nee-vair-SAIR', 'Classic warm birthday wish', ['Formal', 'Friendly']], ['Bon anniversaire !', 'Bon anniversaire !', 'bohn ah-nee-vair-SAIR', 'Everyday cheerful wish', ['Casual']]),
    es: makePair('Happy birthday', ['Feliz cumpleaños', 'Feliz cumpleaños', 'feh-LEES koom-pleh-AH-nyohs', 'Universal joyful birthday wish', ['Formal', 'Friendly']], ['¡Feliz cumple!', '¡Feliz cumple!', 'feh-LEES KOOM-pleh', 'Warm casual shorthand', ['Casual']]),
    af: makePair('Happy birthday', ['Veels geluk met jou verjaarsdag', 'Veels geluk met jou verjaarsdag', 'feels kheh-LEEK met yoh fer-YAHRS-dahkh', 'Classic warm South African wish', ['Formal', 'Friendly']], ['Gelukkige verjaarsdag!', 'Gelukkige verjaarsdag!', 'kheh-LEEK-ee-kheh fer-YAHRS-dahkh', 'Cheerful everyday wish', ['Casual']]),
  },

  'i am happy': {
    ja: makePair('I am happy', ['Totemo ureshii desu', 'とても嬉しいです', 'toh-teh-moh oo-reh-SHEE dess', 'Polite warm "I am very happy"', ['Formal']], ['Ureshii!', '嬉しい！', 'oo-reh-SHEE', 'Bright casual "I’m so glad!"', ['Casual', 'Friendly']]),
    ko: makePair('I am happy', ['Haengbokhaeyo', '행복해요', 'heng-bohk-HEH-yoh', 'Polite warm "I feel happy"', ['Formal', 'Friendly']], ['Gippeo!', '기뻐!', 'gee-POH', 'Casual joyful "I’m glad!"', ['Casual']]),
    ar: makePair('I am happy', ['Ana sa’id jiddan', 'أنا سعيد جداً', 'ah-nah sah-EED JID-dahn', 'Standard formal "I am very happy"', ['Formal']], ['Ana mabsoot', 'أنا مبسوط', 'ah-nah mahb-SOOT', 'Warm everyday "I’m happy!"', ['Casual', 'Friendly']]),
    ta: makePair('I am happy', ['Naan magizhchiyaga irukkiren', 'நான் மகிழ்ச்சியாக இருக்கிறேன்', 'nahn mah-geezh-chee-YAH-gah ee-roo-kee-REN', 'Formal joyful expression', ['Formal']], ['Romba sandhosham!', 'ரொம்ப சந்தோஷம்!', 'ROHM-bah sahn-DOH-shahm', 'Warm everyday "So happy!"', ['Casual', 'Friendly']]),
    he: makePair('I am happy', ['Ani sameach me’od', 'אני שמח מאוד', 'ah-NEE sah-MAY-akh meh-OHD', 'Heartfelt "I am very happy"', ['Formal', 'Friendly']], ['Ani me’ushar!', 'אני מאושר!', 'ah-NEE meh-oo-SHAHR', 'Deep joyful "I’m overjoyed!"', ['Casual', 'Old / Poetic']]),
    fr: makePair('I am happy', ['Je suis très heureux', 'Je suis très heureux', 'zhuh swee treh uh-RUH', 'Polite sincere happiness', ['Formal']], ['Je suis trop content !', 'Je suis trop content !', 'zhuh swee troh kohn-TAHN', 'Warm casual "I’m so happy!"', ['Casual']]),
    es: makePair('I am happy', ['Estoy muy feliz', 'Estoy muy feliz', 'ehs-TOY mwee feh-LEES', 'Heartfelt deep happiness', ['Formal', 'Friendly']], ['Estoy contento', 'Estoy contento', 'ehs-TOY kohn-TEN-toh', 'Warm casual gladness', ['Casual']]),
    af: makePair('I am happy', ['Ek is baie gelukkig', 'Ek is baie gelukkig', 'ek is BAH-yah kheh-LEEK-ikh', 'Heartfelt deep happiness', ['Formal', 'Friendly']], ['Ek is so bly!', 'Ek is so bly!', 'ek is soh blay', 'Bright casual "I’m so glad!"', ['Casual']]),
  },

  peace: {
    ja: makePair('Peace', ['Heiwa', '平和', 'HAY-wah', 'Harmony & peace in the world', ['Formal']], ['Yasuragi', '安らぎ', 'yah-soo-RAH-gee', 'Gentle inner peace & calm', ['Old / Poetic']]),
    ko: makePair('Peace', ['Pyeonghwa', '평화', 'pyung-HWAH', 'Peace & harmony', ['Formal']], ['Pyeongan', '평안', 'pyung-AHN', 'Deep gentle inner peace', ['Old / Poetic']]),
    ar: makePair('Peace', ['Salam', 'سلام', 'sah-LAHM', 'Universal peace & serenity', ['Formal', 'Old / Poetic']], ['Sakina', 'سكينة', 'sah-KEE-nah', 'Deep tranquil stillness of heart', ['Old / Poetic']]),
    ta: makePair('Peace', ['Amaidhi', 'அமைதி', 'ah-mye-DEE', 'Quiet peace & stillness', ['Formal', 'Friendly']], ['Shanthi', 'சாந்தி', 'SHAHN-tee', 'Deep spiritual peace', ['Old / Poetic']]),
    he: makePair('Peace', ['Shalom', 'שלום', 'shah-LOHM', 'Peace, wholeness & blessing', ['Formal', 'Old / Poetic']], ['Shalva', 'שלווה', 'shahl-VAH', 'Quiet serenity & calm', ['Old / Poetic']]),
    fr: makePair('Peace', ['La paix', 'La paix', 'lah PEH', 'Classic peace', ['Formal']], ['Sérénité', 'Sérénité', 'say-ray-nee-TAY', 'Poetic calm serenity', ['Old / Poetic']]),
    es: makePair('Peace', ['Paz', 'Paz', 'pahz', 'Universal peace', ['Formal']], ['Calma', 'Calma', 'KAHL-mah', 'Gentle everyday calm', ['Casual']]),
    af: makePair('Peace', ['Vrede', 'Vrede', 'FREH-deh', 'Classic peace & harmony', ['Formal', 'Old / Poetic']], ['Rus', 'Rus', 'roos', 'Cozy everyday rest & calm', ['Casual']]),
  },

  hope: {
    ja: makePair('Hope', ['Kibou', '希望', 'kee-BOH', 'Bright hope & aspiration', ['Formal']], ['Nozomi', '望み', 'noh-ZOH-mee', 'Poetic heartfelt wish & hope', ['Old / Poetic']]),
    ko: makePair('Hope', ['Huimang', '희망', 'hee-MAHNG', 'Bright hope & future light', ['Formal']], ['Somang', '소망', 'soh-MAHNG', 'Heartfelt personal wish & hope', ['Old / Poetic']]),
    ar: makePair('Hope', ['Amal', 'أمل', 'ah-MAHL', 'Hope, bright expectation', ['Formal', 'Old / Poetic']], ['Raja’', 'رجاء', 'rah-JAH', 'Deep trusting hope', ['Old / Poetic']]),
    ta: makePair('Hope', ['Nambikkai', 'நம்பிக்கை', 'nahm-bee-KYE', 'Hope, trust & faith', ['Formal', 'Friendly']], ['Aasai', 'ஆசை', 'AH-sye', 'Warm heartfelt wish', ['Casual']]),
    he: makePair('Hope', ['Tikvah', 'תקווה', 'teek-VAH', 'Classic enduring hope', ['Formal', 'Old / Poetic']], ['Emet ve-tikvah', 'תקווה ואור', 'teek-VAH veh-OHR', 'Poetic "Hope and light"', ['Old / Poetic']]),
    fr: makePair('Hope', ['Espoir', 'Espoir', 'ehs-PWAHR', 'Classic hope', ['Formal']], ['Espérance', 'Espérance', 'ehs-pay-RAHNS', 'Poetic enduring hope', ['Old / Poetic']]),
    es: makePair('Hope', ['Esperanza', 'Esperanza', 'ehs-peh-RAHN-sah', 'Warm universal hope', ['Formal', 'Old / Poetic']], ['Ilusión', 'Ilusión', 'ee-loo-SYOHN', 'Bright excited hope', ['Casual']]),
    af: makePair('Hope', ['Hoop', 'Hoop', 'hohp', 'Classic enduring hope', ['Formal']], ['Ligte hoop', 'Hoop', 'hohp', 'Gentle everyday hope', ['Friendly']]),
  },

  star: {
    ja: makePair('Star', ['Hoshi', '星', 'HOH-shee', 'Everyday star in the sky', ['Friendly', 'Casual']], ['Hoshikuzu', '星屑', 'hoh-shee-KOO-zoo', 'Poetic "stardust"', ['Old / Poetic']]),
    ko: makePair('Star', ['Byeol', '별', 'byuhl', 'Everyday star', ['Friendly', 'Casual']], ['Byeolbit', '별빛', 'BYUHL-beet', 'Poetic "starlight"', ['Old / Poetic']]),
    ar: makePair('Star', ['Najma', 'نجمة', 'NAHJ-mah', 'Star in the night sky', ['Friendly', 'Casual']], ['Kawkab', 'كوكب', 'KOW-kahb', 'Poetic shining celestial star', ['Old / Poetic']]),
    ta: makePair('Star', ['Natchathiram', 'நட்சத்திரம்', 'naht-chah-tee-RAHM', 'Classic star', ['Formal']], ['Vinmeen', 'விண்மீன்', 'veen-MEEN', 'Poetic "sky-fish / shining star"', ['Old / Poetic']]),
    he: makePair('Star', ['Kochav', 'כוכב', 'koh-KHAV', 'Classic star', ['Formal', 'Old / Poetic']], ['Or kochav', 'אור כוכב', 'ohr koh-KHAV', 'Poetic "starlight"', ['Old / Poetic']]),
    fr: makePair('Star', ['Étoile', 'Étoile', 'ay-TWAHL', 'Star', ['Formal', 'Friendly']], ['Astre', 'Astre', 'AHSTR', 'Poetic celestial star', ['Old / Poetic']]),
    es: makePair('Star', ['Estrella', 'Estrella', 'ehs-TREH-yah', 'Star', ['Formal', 'Friendly']], ['Lucero', 'Lucero', 'loo-SEH-roh', 'Poetic bright morning/evening star', ['Old / Poetic']]),
    af: makePair('Star', ['Ster', 'Ster', 'stair', 'Everyday star', ['Friendly']], ['Sterlig', 'Sterlig', 'STAIR-likh', 'Poetic starlight', ['Old / Poetic']]),
  },
}

export function normalizePhraseKey(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[?!.,'’]+$/g, '')
    .replace(/\s+/g, ' ')
}

export function lookupPhrasebook(
  phrase: string,
  langCode: string
): PhrasebookTranslation | null {
  const key = normalizePhraseKey(phrase)
  const entry = PHRASEBOOK[key]
  if (!entry) return null
  return entry[langCode as NuanceLanguageCode] ?? null
}

export function lookupNuances(
  phrase: string,
  langCode: NuanceLanguageCode
): NuanceRow[] | null {
  const key = normalizePhraseKey(phrase)
  const extended = EXTENDED_NUANCES[key]?.[langCode]
  if (extended && extended.length) return extended
  const fallback = PHRASEBOOK[key]?.[langCode]?.nuances
  if (fallback && fallback.length) return fallback
  return null
}
