export type AncientWordEntry = {
  language: 'Scottish' | 'Old English / Germanic' | 'Hebrew' | 'Aramaic' | 'Old Greek'
  oldWord: string
  pronunciation: string
  meaning: string
}

export const ANCIENT_WORDS: Record<string, AncientWordEntry[]> = {
  brave: [
    { language: 'Scottish', oldWord: 'dour / braw', pronunciation: '/braw/', meaning: 'bold, fine, courageous' },
    { language: 'Old English / Germanic', oldWord: 'beald', pronunciation: '/bay-ald/', meaning: 'bold, brave' },
    { language: 'Hebrew', oldWord: 'amitz', pronunciation: '/ah-MEETS/', meaning: 'courageous, strong-hearted' },
    { language: 'Aramaic', oldWord: 'chayil', pronunciation: '/KHAH-yeel/', meaning: 'valiant, mighty' },
    { language: 'Old Greek', oldWord: 'andreios', pronunciation: '/ahn-DRAY-oss/', meaning: 'courageous, steadfast' },
  ],
  weird: [
    { language: 'Scottish', oldWord: 'weyrd', pronunciation: '/weird/', meaning: 'Old Scottish: Fate; destiny; luck.' },
    { language: 'Old English / Germanic', oldWord: 'wyrd', pronunciation: '/weerd/', meaning: 'destiny, that which becomes' },
    { language: 'Hebrew', oldWord: 'muzar', pronunciation: '/moo-ZAHR/', meaning: 'strange, set apart' },
    { language: 'Aramaic', oldWord: 'nukraya', pronunciation: '/nook-RAH-yah/', meaning: 'unfamiliar, wondrously strange' },
    { language: 'Old Greek', oldWord: 'atopos', pronunciation: '/AH-toh-poss/', meaning: 'out of place, unusual' },
  ],
  love: [
    { language: 'Scottish', oldWord: 'luve', pronunciation: '/loov/', meaning: 'deep affection, devotion' },
    { language: 'Old English / Germanic', oldWord: 'lufu', pronunciation: '/LOO-foo/', meaning: 'love, dearness' },
    { language: 'Hebrew', oldWord: 'ahava', pronunciation: '/ah-hah-VAH/', meaning: 'love' },
    { language: 'Aramaic', oldWord: 'Chavra', pronunciation: '/KHAV-rah/', meaning: 'love, dear one, beloved friend' },
    { language: 'Old Greek', oldWord: 'agape', pronunciation: '/ah-GAH-pay/', meaning: 'unconditional love' },
  ],
  hope: [
    { language: 'Scottish', oldWord: 'howp', pronunciation: '/howp/', meaning: 'trustful expectation' },
    { language: 'Old English / Germanic', oldWord: 'hopa', pronunciation: '/HOH-pah/', meaning: 'hope, confidence' },
    { language: 'Hebrew', oldWord: 'tikvah', pronunciation: '/teek-VAH/', meaning: 'hope, cord of expectation' },
    { language: 'Aramaic', oldWord: 'sabra', pronunciation: '/SAHB-rah/', meaning: 'hope, patient trust' },
    { language: 'Old Greek', oldWord: 'elpis', pronunciation: '/EL-piss/', meaning: 'hope, joyful expectation' },
  ],
  star: [
    { language: 'Scottish', oldWord: 'starn', pronunciation: '/stahrn/', meaning: 'shining star' },
    { language: 'Old English / Germanic', oldWord: 'steorra', pronunciation: '/STAY-or-ah/', meaning: 'star' },
    { language: 'Hebrew', oldWord: 'kochav', pronunciation: '/koh-KHAV/', meaning: 'star' },
    { language: 'Aramaic', oldWord: 'kokhva', pronunciation: '/kokh-VAH/', meaning: 'star in the heavens' },
    { language: 'Old Greek', oldWord: 'aster', pronunciation: '/AHS-tair/', meaning: 'star' },
  ],
  moon: [
    { language: 'Scottish', oldWord: 'mune', pronunciation: '/myoon/', meaning: 'moon' },
    { language: 'Old English / Germanic', oldWord: 'mona', pronunciation: '/MOH-nah/', meaning: 'moon, measurer of time' },
    { language: 'Hebrew', oldWord: 'yareach', pronunciation: '/yah-RAY-akh/', meaning: 'moon' },
    { language: 'Aramaic', oldWord: 'sahra', pronunciation: '/SAH-rah/', meaning: 'crescent moon' },
    { language: 'Old Greek', oldWord: 'selene', pronunciation: '/seh-LAY-nay/', meaning: 'moon, bright glow' },
  ],
  light: [
    { language: 'Scottish', oldWord: 'licht', pronunciation: '/likht/', meaning: 'light, brightness' },
    { language: 'Old English / Germanic', oldWord: 'leoht', pronunciation: '/LAY-okht/', meaning: 'light, luminous' },
    { language: 'Hebrew', oldWord: 'or', pronunciation: '/ohr/', meaning: 'light, radiance' },
    { language: 'Aramaic', oldWord: 'nehira', pronunciation: '/neh-HEE-rah/', meaning: 'shining light' },
    { language: 'Old Greek', oldWord: 'phos', pronunciation: '/foss/', meaning: 'light' },
  ],
  dark: [
    { language: 'Scottish', oldWord: 'mirk', pronunciation: '/murk/', meaning: 'darkness, gloom' },
    { language: 'Old English / Germanic', oldWord: 'deorc', pronunciation: '/DAY-ork/', meaning: 'dark, hidden' },
    { language: 'Hebrew', oldWord: 'choshech', pronunciation: '/khoh-SHEKH/', meaning: 'darkness, shadow' },
    { language: 'Aramaic', oldWord: 'chashoka', pronunciation: '/khah-SHOH-kah/', meaning: 'deep darkness' },
    { language: 'Old Greek', oldWord: 'skotos', pronunciation: '/SKOH-toss/', meaning: 'darkness, shade' },
  ],
  friend: [
    { language: 'Scottish', oldWord: 'fere', pronunciation: '/feer/', meaning: 'companion, comrade' },
    { language: 'Old English / Germanic', oldWord: 'freond', pronunciation: '/FRAY-ond/', meaning: 'friend, one who loves' },
    { language: 'Hebrew', oldWord: 'chaver', pronunciation: '/khah-VAIR/', meaning: 'friend, companion' },
    { language: 'Aramaic', oldWord: 'chavra', pronunciation: '/KHAV-rah/', meaning: 'friend, close companion' },
    { language: 'Old Greek', oldWord: 'philos', pronunciation: '/FEE-loss/', meaning: 'beloved friend' },
  ],
  home: [
    { language: 'Scottish', oldWord: 'hame', pronunciation: '/haym/', meaning: 'home, hearth' },
    { language: 'Old English / Germanic', oldWord: 'ham', pronunciation: '/hahm/', meaning: 'dwelling, home' },
    { language: 'Hebrew', oldWord: 'bayit', pronunciation: '/BAH-yeet/', meaning: 'house, home' },
    { language: 'Aramaic', oldWord: 'bayta', pronunciation: '/BAY-tah/', meaning: 'home, household' },
    { language: 'Old Greek', oldWord: 'oikos', pronunciation: '/OY-koss/', meaning: 'home, family dwelling' },
  ],
  heart: [
    { language: 'Scottish', oldWord: 'hert', pronunciation: '/hairt/', meaning: 'heart, spirit' },
    { language: 'Old English / Germanic', oldWord: 'heorte', pronunciation: '/HAY-or-teh/', meaning: 'heart, inner self' },
    { language: 'Hebrew', oldWord: 'lev', pronunciation: '/lehv/', meaning: 'heart, mind, core' },
    { language: 'Aramaic', oldWord: 'libba', pronunciation: '/LEEB-bah/', meaning: 'heart, courage' },
    { language: 'Old Greek', oldWord: 'kardia', pronunciation: '/kar-DEE-ah/', meaning: 'heart, center of feeling' },
  ],
  dream: [
    { language: 'Scottish', oldWord: 'dreme', pronunciation: '/dreem/', meaning: 'dream, vision' },
    { language: 'Old English / Germanic', oldWord: 'swefn', pronunciation: '/SWEV-en/', meaning: 'sleep vision, dream' },
    { language: 'Hebrew', oldWord: 'chalom', pronunciation: '/khah-LOHM/', meaning: 'dream' },
    { language: 'Aramaic', oldWord: 'chelma', pronunciation: '/KHEL-mah/', meaning: 'night dream, vision' },
    { language: 'Old Greek', oldWord: 'oneiros', pronunciation: '/oh-NAY-ross/', meaning: 'dream' },
  ],
  soul: [
    { language: 'Scottish', oldWord: 'saul', pronunciation: '/sawl/', meaning: 'soul, inner life' },
    { language: 'Old English / Germanic', oldWord: 'sawol', pronunciation: '/SAH-wol/', meaning: 'soul, immortal spirit' },
    { language: 'Hebrew', oldWord: 'nefesh', pronunciation: '/NEH-fesh/', meaning: 'living soul, breath' },
    { language: 'Aramaic', oldWord: 'nafsha', pronunciation: '/NAHF-shah/', meaning: 'soul, living self' },
    { language: 'Old Greek', oldWord: 'psyche', pronunciation: '/SY-kee/', meaning: 'soul, breath of life' },
  ],
  peace: [
    { language: 'Scottish', oldWord: 'pece', pronunciation: '/pees/', meaning: 'calm, stillness' },
    { language: 'Old English / Germanic', oldWord: 'frith', pronunciation: '/frith/', meaning: 'peace, sanctuary' },
    { language: 'Hebrew', oldWord: 'shalom', pronunciation: '/shah-LOHM/', meaning: 'peace, wholeness' },
    { language: 'Aramaic', oldWord: 'shlama', pronunciation: '/shlah-MAH/', meaning: 'peace, harmony' },
    { language: 'Old Greek', oldWord: 'eirene', pronunciation: '/ay-RAY-nay/', meaning: 'peace, quiet rest' },
  ],
  joy: [
    { language: 'Scottish', oldWord: 'blythe', pronunciation: '/blythe/', meaning: 'gladness, cheerful joy' },
    { language: 'Old English / Germanic', oldWord: 'wynn', pronunciation: '/win/', meaning: 'joy, delight' },
    { language: 'Hebrew', oldWord: 'simcha', pronunciation: '/seem-KHAH/', meaning: 'gladness, joy' },
    { language: 'Aramaic', oldWord: 'chedva', pronunciation: '/khed-VAH/', meaning: 'rejoicing, joy' },
    { language: 'Old Greek', oldWord: 'chara', pronunciation: '/khah-RAH/', meaning: 'joy, gladness' },
  ],
  strong: [
    { language: 'Scottish', oldWord: 'stark', pronunciation: '/stahrk/', meaning: 'strong, sturdy' },
    { language: 'Old English / Germanic', oldWord: 'strang', pronunciation: '/strahng/', meaning: 'strong, mighty' },
    { language: 'Hebrew', oldWord: 'chazak', pronunciation: '/khah-ZAHK/', meaning: 'strong, firm' },
    { language: 'Aramaic', oldWord: 'taqqif', pronunciation: '/tah-KEEF/', meaning: 'mighty, steadfast' },
    { language: 'Old Greek', oldWord: 'ischyros', pronunciation: '/iss-khee-ROSS/', meaning: 'strong, powerful' },
  ],
  fate: [
    { language: 'Scottish', oldWord: 'weird', pronunciation: '/weird/', meaning: 'destiny, appointed lot' },
    { language: 'Old English / Germanic', oldWord: 'wyrd', pronunciation: '/weerd/', meaning: 'fate, woven destiny' },
    { language: 'Hebrew', oldWord: 'goral', pronunciation: '/goh-RAHL/', meaning: 'lot, destiny' },
    { language: 'Aramaic', oldWord: 'gad', pronunciation: '/gahd/', meaning: 'fortune, destiny' },
    { language: 'Old Greek', oldWord: 'moira', pronunciation: '/MOY-rah/', meaning: 'fate, portion in life' },
  ],
  song: [
    { language: 'Scottish', oldWord: 'sang', pronunciation: '/sahng/', meaning: 'song, ballad' },
    { language: 'Old English / Germanic', oldWord: 'sang', pronunciation: '/sahng/', meaning: 'song, chant' },
    { language: 'Hebrew', oldWord: 'shir', pronunciation: '/sheer/', meaning: 'song, lyric poem' },
    { language: 'Aramaic', oldWord: 'zmara', pronunciation: '/zmah-RAH/', meaning: 'melody, song' },
    { language: 'Old Greek', oldWord: 'ode', pronunciation: '/oh-DAY/', meaning: 'song, lyrical hymn' },
  ],
  story: [
    { language: 'Scottish', oldWord: 'storie / yarn', pronunciation: '/STOH-ree/', meaning: 'tale, spoken story' },
    { language: 'Old English / Germanic', oldWord: 'talu', pronunciation: '/TAH-loo/', meaning: 'tale, narrative' },
    { language: 'Hebrew', oldWord: 'sippur', pronunciation: '/see-POOR/', meaning: 'story, recounting' },
    { language: 'Aramaic', oldWord: 'tash’ita', pronunciation: '/tahsh-EE-tah/', meaning: 'narrative, chronicle' },
    { language: 'Old Greek', oldWord: 'mythos', pronunciation: '/MEE-thoss/', meaning: 'story, spoken tale' },
  ],
  cloud: [
    { language: 'Scottish', oldWord: 'clud', pronunciation: '/klood/', meaning: 'cloud, mist' },
    { language: 'Old English / Germanic', oldWord: 'wolcen', pronunciation: '/WOHL-ken/', meaning: 'cloud, sky' },
    { language: 'Hebrew', oldWord: 'anan', pronunciation: '/ah-NAHN/', meaning: 'cloud' },
    { language: 'Aramaic', oldWord: 'anana', pronunciation: '/ah-NAH-nah/', meaning: 'drifting cloud' },
    { language: 'Old Greek', oldWord: 'nephele', pronunciation: '/neh-FEH-lay/', meaning: 'cloud, mist' },
  ],
  water: [
    { language: 'Scottish', oldWord: 'watter', pronunciation: '/WAH-tur/', meaning: 'water, river' },
    { language: 'Old English / Germanic', oldWord: 'waeter', pronunciation: '/WAH-ter/', meaning: 'water' },
    { language: 'Hebrew', oldWord: 'mayim', pronunciation: '/MAH-yeem/', meaning: 'waters, flowing life' },
    { language: 'Aramaic', oldWord: 'mayya', pronunciation: '/MAH-yah/', meaning: 'water' },
    { language: 'Old Greek', oldWord: 'hydor', pronunciation: '/HEE-dor/', meaning: 'water' },
  ],
  fire: [
    { language: 'Scottish', oldWord: 'lowe', pronunciation: '/low/', meaning: 'flame, glowing fire' },
    { language: 'Old English / Germanic', oldWord: 'fyr', pronunciation: '/feer/', meaning: 'fire, hearth flame' },
    { language: 'Hebrew', oldWord: 'esh', pronunciation: '/esh/', meaning: 'fire, flame' },
    { language: 'Aramaic', oldWord: 'nura', pronunciation: '/NOO-rah/', meaning: 'fire, radiant light' },
    { language: 'Old Greek', oldWord: 'pyr', pronunciation: '/peer/', meaning: 'fire' },
  ],
  wind: [
    { language: 'Scottish', oldWord: 'wund', pronunciation: '/wund/', meaning: 'wind, breeze' },
    { language: 'Old English / Germanic', oldWord: 'wind', pronunciation: '/wind/', meaning: 'wind, moving air' },
    { language: 'Hebrew', oldWord: 'ruach', pronunciation: '/ROO-akh/', meaning: 'wind, breath, spirit' },
    { language: 'Aramaic', oldWord: 'rucha', pronunciation: '/ROO-khah/', meaning: 'wind, spirit' },
    { language: 'Old Greek', oldWord: 'anemos', pronunciation: '/AH-neh-moss/', meaning: 'wind, breeze' },
  ],
  night: [
    { language: 'Scottish', oldWord: 'nicht', pronunciation: '/nikht/', meaning: 'night' },
    { language: 'Old English / Germanic', oldWord: 'niht', pronunciation: '/neekht/', meaning: 'nighttime' },
    { language: 'Hebrew', oldWord: 'layla', pronunciation: '/LY-lah/', meaning: 'night' },
    { language: 'Aramaic', oldWord: 'lelya', pronunciation: '/LEL-yah/', meaning: 'night' },
    { language: 'Old Greek', oldWord: 'nyx', pronunciation: '/niks/', meaning: 'night' },
  ],
  day: [
    { language: 'Scottish', oldWord: 'daw', pronunciation: '/daw/', meaning: 'day, dawn' },
    { language: 'Old English / Germanic', oldWord: 'daeg', pronunciation: '/day/', meaning: 'day, daylight' },
    { language: 'Hebrew', oldWord: 'yom', pronunciation: '/yohm/', meaning: 'day' },
    { language: 'Aramaic', oldWord: 'yoma', pronunciation: '/YOH-mah/', meaning: 'day, daylight' },
    { language: 'Old Greek', oldWord: 'hemera', pronunciation: '/heh-MEH-rah/', meaning: 'day' },
  ],
  king: [
    { language: 'Scottish', oldWord: 'kyng', pronunciation: '/king/', meaning: 'king, sovereign' },
    { language: 'Old English / Germanic', oldWord: 'cyning', pronunciation: '/KOO-ning/', meaning: 'king, leader of kin' },
    { language: 'Hebrew', oldWord: 'melech', pronunciation: '/MEH-lekh/', meaning: 'king, ruler' },
    { language: 'Aramaic', oldWord: 'malka', pronunciation: '/MAHL-kah/', meaning: 'king' },
    { language: 'Old Greek', oldWord: 'basileus', pronunciation: '/bah-see-LAY-oos/', meaning: 'king, sovereign' },
  ],
  queen: [
    { language: 'Scottish', oldWord: 'quene', pronunciation: '/kween/', meaning: 'queen, noble woman' },
    { language: 'Old English / Germanic', oldWord: 'cwen', pronunciation: '/kwen/', meaning: 'queen, royal wife' },
    { language: 'Hebrew', oldWord: 'malkah', pronunciation: '/mahl-KAH/', meaning: 'queen' },
    { language: 'Aramaic', oldWord: 'malketa', pronunciation: '/mahl-KEH-tah/', meaning: 'queen' },
    { language: 'Old Greek', oldWord: 'basilissa', pronunciation: '/bah-see-LEE-sah/', meaning: 'queen' },
  ],
  child: [
    { language: 'Scottish', oldWord: 'bairn', pronunciation: '/bairn/', meaning: 'child, little one' },
    { language: 'Old English / Germanic', oldWord: 'cild', pronunciation: '/cheeld/', meaning: 'child' },
    { language: 'Hebrew', oldWord: 'yeled', pronunciation: '/YEH-led/', meaning: 'child' },
    { language: 'Aramaic', oldWord: 'talya', pronunciation: '/TAHL-yah/', meaning: 'young child, youth' },
    { language: 'Old Greek', oldWord: 'pais', pronunciation: '/pice/', meaning: 'child' },
  ],
  mother: [
    { language: 'Scottish', oldWord: 'mither', pronunciation: '/MIH-ther/', meaning: 'mother' },
    { language: 'Old English / Germanic', oldWord: 'modor', pronunciation: '/MOH-dor/', meaning: 'mother' },
    { language: 'Hebrew', oldWord: 'em', pronunciation: '/ehm/', meaning: 'mother' },
    { language: 'Aramaic', oldWord: 'imma', pronunciation: '/EE-mah/', meaning: 'mother' },
    { language: 'Old Greek', oldWord: 'meter', pronunciation: '/MAY-tair/', meaning: 'mother' },
  ],
  father: [
    { language: 'Scottish', oldWord: 'faither', pronunciation: '/FAY-ther/', meaning: 'father' },
    { language: 'Old English / Germanic', oldWord: 'faeder', pronunciation: '/FAH-der/', meaning: 'father' },
    { language: 'Hebrew', oldWord: 'av', pronunciation: '/ahv/', meaning: 'father' },
    { language: 'Aramaic', oldWord: 'abba', pronunciation: '/AH-bah/', meaning: 'father, dear dad' },
    { language: 'Old Greek', oldWord: 'pater', pronunciation: '/pah-TAIR/', meaning: 'father' },
  ],
}

export function lookupAncientWord(rawWord: string): { key: string; entries: AncientWordEntry[] } | null {
  const cleaned = rawWord.trim().toLowerCase()
  if (!cleaned) return null
  if (ANCIENT_WORDS[cleaned]) {
    return { key: cleaned, entries: ANCIENT_WORDS[cleaned] }
  }
  if (cleaned.endsWith('s') && ANCIENT_WORDS[cleaned.slice(0, -1)]) {
    const singular = cleaned.slice(0, -1)
    return { key: singular, entries: ANCIENT_WORDS[singular] }
  }
  return null
}
