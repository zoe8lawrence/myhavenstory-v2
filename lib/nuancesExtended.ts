import type { NuanceLanguageCode, NuanceRow, NuanceTag } from '@/lib/translatePhrasebook'

type RowSpec = [
  version: string,
  script: string,
  pronunciation: string,
  whenToUse: string,
  tags: NuanceTag[],
  mostCommon?: boolean,
]

function rows(...specs: RowSpec[]): NuanceRow[] {
  return specs.map(([version, script, pronunciation, whenToUse, tags, mostCommon]) => ({
    version,
    script,
    pronunciation,
    whenToUse,
    tags,
    mostCommon,
  }))
}

export const EXTENDED_NUANCES: Record<string, Record<NuanceLanguageCode, NuanceRow[]>> = {
  'i love you': {
    en: rows(
      ['I love you dearly', 'I love you dearly', 'aye luv yoo DEER-lee', 'Formal, heartfelt, deep devotion', ['Formal', 'Romantic']],
      ['I love you', 'I love you', 'aye LUV yoo', 'Warm, everyday love — couples, family, close friends', ['Casual', 'Romantic'], true],
      ['I adore you', 'I adore you', 'aye ah-DOR yoo', 'Deep, tender, poetic affection', ['Old / Poetic', 'Romantic']]
    ),
    ja: rows(
      ['Aishiteru', '愛してる', 'aye-SHEE-teh-roo', 'Deep, serious, romantic, formal — wedding / lifetime', ['Formal', 'Romantic']],
      ['Daisuki', '大好き', 'dye-SKI', 'Sweet, casual, everyday — MOST COMMON for couples, friends, family', ['Casual', 'Friendly'], true],
      ['Suki', '好き', 'SOO-kee', 'I like you — crush, first confession', ['Casual', 'Romantic']]
    ),
    ko: rows(
      ['Saranghamnida', '사랑합니다', 'sah-rahng-hahm-NEE-dah', 'Formal, solemn, deeply respectful love', ['Formal', 'Romantic']],
      ['Saranghae', '사랑해', 'sah-rahng-HYEH', 'Casual, sweet, everyday romantic love — MOST COMMON', ['Casual', 'Romantic'], true],
      ['Joahae', '좋아해', 'joh-ah-HEH', 'I like you — warm crush or sweet fondness', ['Casual', 'Friendly']]
    ),
    fr: rows(
      ['Je vous aime', 'Je vous aime', 'zhuh voo ZEM', 'Formal, deep or poetic love', ['Formal', 'Romantic']],
      ["Je t'aime", "Je t'aime", 'zhuh TEM', 'Casual, sweet romantic love — MOST COMMON', ['Casual', 'Romantic'], true]
    ),
    es: rows(
      ['Le quiero', 'Le quiero', 'leh KYEH-roh', 'Formal respectful affection', ['Formal']],
      ['Te quiero', 'Te quiero', 'teh KYEH-roh', 'Casual, warm everyday love — MOST COMMON', ['Casual', 'Friendly'], true],
      ['Te amo', 'Te amo', 'teh AH-moh', 'Deep, serious romantic love', ['Romantic', 'Old / Poetic']]
    ),
    af: rows(
      ['Ek is lief vir u', 'Ek is lief vir u', 'ek is LEEF fer ee', 'Formal respectful love (to elders)', ['Formal']],
      ['Ek is lief vir jou', 'Ek is lief vir jou', 'ek is LEEF fer yoh', 'Casual, sweet everyday love — MOST COMMON', ['Casual', 'Romantic'], true],
      ['Ek het jou lief', 'Ek het jou lief', 'ek het yoh LEEF', 'Deep, poetic lifelong love', ['Old / Poetic', 'Romantic']]
    ),
    zu: rows(
      ['Ngiyakuthanda', 'Ngiyakuthanda', 'ngee-yah-koo-TAHN-dah', 'Casual, sweet everyday love — MOST COMMON', ['Casual', 'Romantic'], true],
      ['Ngiyakuthanda kakhulu', 'Ngiyakuthanda kakhulu', 'ngee-yah-koo-TAHN-dah kah-KHOO-loo', 'Deep, heartfelt "I love you very much"', ['Romantic', 'Formal']]
    ),
    xh: rows(
      ['Ndiyakuthanda', 'Ndiyakuthanda', 'ndee-yah-koo-TAHN-dah', 'Casual, sweet everyday love — MOST COMMON', ['Casual', 'Romantic'], true],
      ['Ndiyakuthanda kakhulu', 'Ndiyakuthanda kakhulu', 'ndee-yah-koo-TAHN-dah kah-KHOO-loo', 'Deep "I love you so much"', ['Romantic', 'Formal']]
    ),
    st: rows(
      ['Ke a o rata', 'Ke a o rata', 'keh ah oh RAH-tah', 'Casual, sweet everyday love — MOST COMMON', ['Casual', 'Romantic'], true],
      ['Ke o rata haholo', 'Ke o rata haholo', 'keh oh RAH-tah hah-HOH-loh', 'Deep heartfelt "I love you very much"', ['Romantic', 'Formal']]
    ),
    pt: rows(
      ['Eu amo você', 'Eu amo você', 'eh-oo AH-moh voh-SEH', 'Casual, warm everyday Brazilian love — MOST COMMON', ['Casual', 'Romantic'], true],
      ['Eu te amo', 'Eu te amo', 'eh-oo chee AH-moh', 'Deep, intimate romantic love', ['Romantic', 'Formal']]
    ),
    de: rows(
      ['Ich liebe Sie', 'Ich liebe Sie', 'ikh LEE-beh zee', 'Formal respectful declaration of love', ['Formal']],
      ['Ich liebe dich', 'Ich liebe dich', 'ikh LEE-beh dikh', 'Casual, sweet romantic love — MOST COMMON', ['Casual', 'Romantic'], true],
      ['Ich hab dich lieb', 'Ich hab dich lieb', 'ikh hahb dikh leep', 'Warm cozy fondness for family & close friends', ['Friendly', 'Casual']]
    ),
    ta: rows(
      ['Naan unnai kaadhalikiren', 'நான் உன்னை காதலிக்கிறேன்', 'nahn OON-nye kah-dah-lee-kee-ren', 'Formal, deep, sincere romantic love', ['Formal', 'Romantic']],
      ['Naan unnai love panren', 'நான் உன்னை லவ் பண்றேன்', 'nahn OON-nye luv pahn-REN', 'Casual modern spoken Tamil — MOST COMMON', ['Casual', 'Romantic'], true]
    ),
    ar: rows(
      ['Ana uhibbuk', 'أنا أحبك', 'ah-nah oo-HEE-book', 'Formal Arabic (Male to Male / general)', ['Formal', 'Romantic']],
      ['Ana uhibbuki', 'أنا أحبكِ', 'ah-nah oo-HEE-boo-kee', 'Formal Arabic (Male to Female)', ['Formal', 'Romantic']],
      ['Bahebbak', 'بحبك', 'bah-HEB-bahk', 'Casual everyday / Egyptian Arabic — MOST COMMON', ['Casual', 'Romantic'], true]
    ),
    'zh-CN': rows(
      ['Wo ai ni', '我爱你', 'woh EYE nee', 'Casual, sweet romantic love — MOST COMMON', ['Casual', 'Romantic'], true],
      ['Wo hen ai ni', '我很爱你', 'woh hen EYE nee', 'Deep heartfelt "I love you very much"', ['Romantic', 'Formal']]
    ),
    hi: rows(
      ['Main aapse pyaar karta hoon', 'मैं आपसे प्यार करता हूँ', 'main AHP-say pyahr KAR-tah hoon', 'Formal respectful love', ['Formal', 'Romantic']],
      ['Main tumse pyaar karta hoon', 'मैं तुमसे प्यार करता हूँ', 'main TOOM-say pyahr KAR-tah hoon', 'Casual warm romantic love — MOST COMMON', ['Casual', 'Romantic'], true]
    ),
    ru: rows(
      ['Ya vas lyublyu', 'Я вас люблю', 'yah vahs lyoo-BLYOO', 'Formal respectful love', ['Formal', 'Romantic']],
      ['Ya tebya lyublyu', 'Я тебя люблю', 'yah teh-BYAH lyoo-BLYOO', 'Casual, sweet romantic love — MOST COMMON', ['Casual', 'Romantic'], true]
    ),
    it: rows(
      ['Le voglio bene', 'Le voglio bene', 'leh VOH-lyoh BEH-neh', 'Formal, friendly deep care', ['Formal', 'Friendly']],
      ['Ti voglio bene', 'Ti voglio bene', 'tee VOH-lyoh BEH-neh', 'Casual warm love for family, friends, sweethearts — MOST COMMON', ['Casual', 'Friendly'], true],
      ['Ti amo', 'Ti amo', 'tee AH-moh', 'Deep, passionate romantic love', ['Romantic', 'Old / Poetic']]
    ),
    nl: rows(
      ['Ik hou van u', 'Ik hou van u', 'ik how fahn ee', 'Formal respectful love', ['Formal']],
      ['Ik hou van je', 'Ik hou van je', 'ik how fahn yuh', 'Casual, sweet everyday love — MOST COMMON', ['Casual', 'Romantic'], true]
    ),
    sw: rows(
      ['Nakupenda', 'Nakupenda', 'nah-koo-PEN-dah', 'Casual, sweet everyday love — MOST COMMON', ['Casual', 'Romantic'], true],
      ['Nakupenda sana', 'Nakupenda sana', 'nah-koo-PEN-dah SAH-nah', 'Deep heartfelt "I love you so much"', ['Romantic', 'Formal']]
    ),
    sn: rows(
      ['Ndinokuda', 'Ndinokuda', 'ndee-noh-KOO-dah', 'Casual, sweet everyday love — MOST COMMON', ['Casual', 'Romantic'], true],
      ['Ndinokuda chaizvo', 'Ndinokuda chaizvo', 'ndee-noh-KOO-dah chye-EEZ-voh', 'Deep heartfelt "I love you very much"', ['Romantic', 'Formal']]
    ),
    he: rows(
      ['Ani ohev otach', 'אני אוהב אותך', 'ani oh-HEV oh-TAHKH', 'Male to Female — sincere love', ['Romantic'], true],
      ['Ani ohevet otcha', 'אני אוהבת אותך', 'ani oh-HEH-vet oht-KHAH', 'Female to Male — sincere love', ['Romantic']],
      ['Ani ohev otcha', 'אני אוהב אותך', 'ani oh-HEV oht-KHAH', 'Male to Male — sincere love', ['Romantic']]
    ),
  },

  'thank you': {
    en: rows(
      ['Thank you very much', 'Thank you very much', 'thank yoo VEH-ree much', 'Formal polite appreciation', ['Formal']],
      ['Thanks so much', 'Thanks so much', 'thanks soh much', 'Warm casual everyday thanks', ['Casual', 'Friendly'], true]
    ),
    af: rows(
      ['Baie dankie', 'Baie dankie', 'BAH-yah DAHN-kee', 'Polite warm "Thank you very much"', ['Formal', 'Friendly']],
      ['Dankie', 'Dankie', 'DAHN-kee', 'Casual everyday thanks', ['Casual'], true]
    ),
    zu: rows(
      ['Ngiyabonga kakhulu', 'Ngiyabonga kakhulu', 'ngee-yah-BOHN-gah kah-KHOO-loo', 'Formal deep gratitude', ['Formal']],
      ['Ngiyabonga', 'Ngiyabonga', 'ngee-yah-BOHN-gah', 'Warm everyday thanks', ['Casual', 'Friendly'], true]
    ),
    xh: rows(
      ['Enkosi kakhulu', 'Enkosi kakhulu', 'en-KOH-see kah-KHOO-loo', 'Formal deep gratitude', ['Formal']],
      ['Enkosi', 'Enkosi', 'en-KOH-see', 'Warm everyday thanks', ['Casual', 'Friendly'], true]
    ),
    st: rows(
      ['Ke a leboha haholo', 'Ke a leboha haholo', 'keh ah leh-BOH-hah hah-HOH-loh', 'Formal respectful thanks', ['Formal']],
      ['Ke a leboha', 'Ke a leboha', 'keh ah leh-BOH-hah', 'Everyday warm thanks', ['Casual', 'Friendly'], true]
    ),
    fr: rows(
      ['Je vous remercie', 'Je vous remercie', 'zhuh voo ruh-mair-SEE', 'Formal professional gratitude', ['Formal']],
      ['Merci beaucoup', 'Merci beaucoup', 'mair-SEE boh-KOO', 'Warm everyday thanks', ['Casual', 'Friendly'], true]
    ),
    es: rows(
      ['Le agradezco mucho', 'Le agradezco mucho', 'leh ah-grah-DEHS-koh MOO-choh', 'Formal sincere gratitude', ['Formal']],
      ['Muchas gracias', 'Muchas gracias', 'MOO-chahs GRAH-syahs', 'Warm everyday thanks', ['Casual', 'Friendly'], true]
    ),
    pt: rows(
      ['Muito obrigado / obrigada', 'Muito obrigado', 'MWEE-toh oh-bree-GAH-doh', 'Polite formal thanks', ['Formal']],
      ['Obrigado / Valeu', 'Obrigado / Valeu', 'oh-bree-GAH-doh / vah-LEH-oo', 'Warm casual everyday thanks', ['Casual', 'Friendly'], true]
    ),
    de: rows(
      ['Vielen Dank', 'Vielen Dank', 'FEE-len dahnk', 'Polite formal thanks', ['Formal']],
      ['Danke schön', 'Danke schön', 'DAHN-keh shurn', 'Warm casual thanks', ['Casual', 'Friendly'], true]
    ),
    ta: rows(
      ['Mikka nandri', 'மிக்க நன்றி', 'MEEK-kah NAHN-dree', 'Formal heartfelt thanks', ['Formal']],
      ['Nandri', 'நன்றி', 'NAHN-dree', 'Warm everyday thanks', ['Casual', 'Friendly'], true]
    ),
    ar: rows(
      ['Shukran jazeelan', 'شكراً جزيلاً', 'SHOOK-rahn jah-ZEE-lahn', 'Formal "Thank you very much"', ['Formal']],
      ['Shukran', 'شكراً', 'SHOOK-rahn', 'Everyday warm thanks', ['Casual', 'Friendly'], true]
    ),
    ko: rows(
      ['Gamsahamnida', '감사합니다', 'gahm-sah-hahm-NEE-dah', 'Formal respectful thanks', ['Formal']],
      ['Gomawo', '고마워', 'goh-MAH-woh', 'Casual warm thanks with friends', ['Casual', 'Friendly'], true]
    ),
    ja: rows(
      ['Arigatou gozaimasu', 'ありがとうございます', 'ah-ree-GAH-toh goh-zye-MAHSS', 'Polite formal thanks', ['Formal']],
      ['Arigatou', 'ありがとう', 'ah-ree-GAH-toh', 'Warm casual thanks', ['Casual', 'Friendly'], true]
    ),
    'zh-CN': rows(
      ['Feichang ganxie', '非常感谢', 'fay-chahng gahn-SYEH', 'Formal deep appreciation', ['Formal']],
      ['Xie xie', '谢谢', 'syeh syeh', 'Warm everyday thanks', ['Casual', 'Friendly'], true]
    ),
    hi: rows(
      ['Dhanyavaad', 'धन्यवाद', 'dahn-yah-VAHD', 'Formal respectful thanks', ['Formal']],
      ['Shukriya', 'शुक्रिया', 'shook-REE-yah', 'Warm everyday thanks', ['Casual', 'Friendly'], true]
    ),
    ru: rows(
      ['Blagodaryu vas', 'Благодарю вас', 'blah-goh-dah-RYOO vahs', 'Formal gracious thanks', ['Formal']],
      ['Spasibo', 'Спасибо', 'spah-SEE-boh', 'Warm everyday thanks', ['Casual', 'Friendly'], true]
    ),
    it: rows(
      ['La ringrazio molto', 'La ringrazio molto', 'lah reen-GRAH-tsyoh MOHL-toh', 'Formal polite gratitude', ['Formal']],
      ['Grazie mille', 'Grazie mille', 'GRAH-tsyeh MEEL-leh', 'Warm casual "A thousand thanks"', ['Casual', 'Friendly'], true]
    ),
    nl: rows(
      ['Hartelijk dank', 'Hartelijk dank', 'HAHR-teh-lik dahnk', 'Formal warm gratitude', ['Formal']],
      ['Dank je wel', 'Dank je wel', 'dahnk yuh vel', 'Everyday friendly thanks', ['Casual', 'Friendly'], true]
    ),
    sw: rows(
      ['Asante sana', 'Asante sana', 'ah-SAHN-teh SAH-nah', 'Formal warm "Thank you very much"', ['Formal']],
      ['Asante', 'Asante', 'ah-SAHN-teh', 'Everyday friendly thanks', ['Casual', 'Friendly'], true]
    ),
    sn: rows(
      ['Mazvita zvikuru', 'Mazvita zvikuru', 'mahz-VEE-tah zvee-KOO-roo', 'Formal deep thanks', ['Formal']],
      ['Maita basa', 'Maita basa', 'mye-TAH BAH-sah', 'Warm everyday "Thank you"', ['Casual', 'Friendly'], true]
    ),
    he: rows(
      ['Toda raba', 'תודה רבה', 'toh-DAH rah-BAH', 'Polite warm "Thank you very much"', ['Formal']],
      ['Toda', 'תודה', 'toh-DAH', 'Everyday casual thanks', ['Casual', 'Friendly'], true]
    ),
  },

  hello: {
    en: rows(
      ['Good day / Greetings', 'Good day', 'good day', 'Polite formal greeting', ['Formal']],
      ['Hello / Hey there', 'Hello', 'heh-LOH', 'Warm everyday greeting', ['Casual', 'Friendly'], true]
    ),
    af: rows(
      ['Goeiedag', 'Goeiedag', 'KHOO-yeh-dahkh', 'Formal polite greeting', ['Formal']],
      ['Hallo', 'Hallo', 'hah-LOH', 'Warm everyday hello', ['Casual', 'Friendly'], true]
    ),
    zu: rows(
      ['Sanibonani', 'Sanibonani', 'sah-nee-boh-NAH-nee', 'Respectful greeting to a group or elders', ['Formal']],
      ['Sawubona', 'Sawubona', 'sah-woo-BOH-nah', 'Warm "I see you / Hello" to one person', ['Casual', 'Friendly'], true]
    ),
    xh: rows(
      ['Molweni', 'Molweni', 'mohl-WEH-nee', 'Respectful greeting to a group or elders', ['Formal']],
      ['Molo', 'Molo', 'MOH-loh', 'Warm everyday hello to one person', ['Casual', 'Friendly'], true]
    ),
    st: rows(
      ['Dumelang', 'Dumelang', 'doo-meh-LAHNG', 'Respectful greeting to a group or elders', ['Formal']],
      ['Dumela', 'Dumela', 'doo-MEH-lah', 'Warm everyday hello to one person', ['Casual', 'Friendly'], true]
    ),
    fr: rows(
      ['Bonjour', 'Bonjour', 'bohn-ZHOOR', 'Polite standard daytime greeting', ['Formal']],
      ['Salut', 'Salut', 'sah-LOO', 'Casual friendly "Hi"', ['Casual', 'Friendly'], true]
    ),
    es: rows(
      ['Buenos días', 'Buenos días', 'BWEH-nohs DEE-ahs', 'Polite formal greeting', ['Formal']],
      ['Hola', 'Hola', 'OH-lah', 'Warm casual hello', ['Casual', 'Friendly'], true]
    ),
    pt: rows(
      ['Olá / Bom dia', 'Olá', 'oh-LAH', 'Polite universal greeting', ['Formal']],
      ['Oi!', 'Oi!', 'oy', 'Warm casual Brazilian "Hi!"', ['Casual', 'Friendly'], true]
    ),
    de: rows(
      ['Guten Tag', 'Guten Tag', 'GOO-ten tahk', 'Formal polite greeting', ['Formal']],
      ['Hallo', 'Hallo', 'HAH-loh', 'Warm everyday hello', ['Casual', 'Friendly'], true]
    ),
    ta: rows(
      ['Vanakkam', 'வணக்கம்', 'vah-nahk-KAHM', 'Respectful traditional greeting', ['Formal'], true],
      ['Eppadi irukkeenga', 'எப்படி இருக்கீங்க', 'ep-pah-dee ee-roo-KEEN-gah', 'Warm friendly greeting', ['Casual', 'Friendly']]
    ),
    ar: rows(
      ['As-salamu alaykum', 'السلام عليكم', 'ahs-sah-LAH-moo ah-LAY-koom', 'Formal respectful "Peace be upon you"', ['Formal']],
      ['Marhaba', 'مرحبا', 'MAR-hah-bah', 'Warm everyday hello', ['Casual', 'Friendly'], true]
    ),
    ko: rows(
      ['Annyeonghaseyo', '안녕하세요', 'ahn-nyung-hah-SEH-yoh', 'Polite standard greeting', ['Formal'], true],
      ['Annyeong', '안녕', 'ahn-NYUNG', 'Casual "Hi" with close friends', ['Casual', 'Friendly']]
    ),
    ja: rows(
      ['Konnichiwa', 'こんにちは', 'kohn-nee-chee-WAH', 'Polite standard daytime hello', ['Formal', 'Friendly'], true],
      ['Yaa', 'やあ', 'yah', 'Casual "Hey" among close friends', ['Casual']]
    ),
    'zh-CN': rows(
      ['Nin hao', '您好', 'neen how', 'Respectful formal greeting to elders', ['Formal']],
      ['Ni hao', '你好', 'nee how', 'Warm everyday hello', ['Casual', 'Friendly'], true]
    ),
    hi: rows(
      ['Namaskar', 'नमस्कार', 'nah-mahs-KAHR', 'Formal respectful greeting', ['Formal']],
      ['Namaste', 'नमस्ते', 'nah-mahs-TEH', 'Warm universal greeting', ['Casual', 'Friendly'], true]
    ),
    ru: rows(
      ['Zdravstvuyte', 'Здравствуйте', 'ZDRAHST-vwee-tyeh', 'Formal polite greeting', ['Formal']],
      ['Privet', 'Привет', 'pree-VYET', 'Casual friendly "Hi!"', ['Casual', 'Friendly'], true]
    ),
    it: rows(
      ['Buongiorno', 'Buongiorno', 'bwohn-JOR-noh', 'Polite formal greeting', ['Formal']],
      ['Ciao', 'Ciao', 'chow', 'Warm casual "Hi!"', ['Casual', 'Friendly'], true]
    ),
    nl: rows(
      ['Goedendag', 'Goedendag', 'KHOO-den-dahkh', 'Formal polite greeting', ['Formal']],
      ['Hoi / Hallo', 'Hoi / Hallo', 'hoy / hah-LOH', 'Warm casual hello', ['Casual', 'Friendly'], true]
    ),
    sw: rows(
      ['Shikamoo', 'Shikamoo', 'shee-kah-MOH', 'Deeply respectful greeting to elders', ['Formal']],
      ['Habari / Jambo', 'Habari / Jambo', 'hah-BAH-ree / JAHM-boh', 'Warm everyday hello', ['Casual', 'Friendly'], true]
    ),
    sn: rows(
      ['Mhoroi', 'Mhoroi', 'mhoh-ROY', 'Respectful greeting to elders or group', ['Formal']],
      ['Mhoro', 'Mhoro', 'MHOH-roh', 'Warm casual hello to a friend', ['Casual', 'Friendly'], true]
    ),
    he: rows(
      ['Shalom', 'שלום', 'shah-LOHM', 'Classic respectful "Peace / Hello"', ['Formal', 'Old / Poetic']],
      ['Hey / Ma nishma', 'היי / מה נשמע', 'hay / mah neesh-MAH', 'Warm casual everyday hello', ['Casual', 'Friendly'], true]
    ),
  },

  goodbye: {
    en: rows(
      ['Farewell', 'Farewell', 'fair-WEL', 'Formal or poetic parting', ['Formal', 'Old / Poetic']],
      ['See you soon / Bye', 'See you soon', 'see yoo soon', 'Warm everyday goodbye', ['Casual', 'Friendly'], true]
    ),
    af: rows(
      ['Totsiens', 'Totsiens', 'toht-SEENS', 'Polite formal goodbye', ['Formal']],
      ['Sien jou later', 'Sien jou later', 'seen yoh LAH-ter', 'Warm casual goodbye', ['Casual', 'Friendly'], true]
    ),
    zu: rows(
      ['Hamba kahle', 'Hamba kahle', 'HAHM-bah KAH-shleh', 'Warm "Go well" (to someone leaving)', ['Formal', 'Friendly'], true],
      ['Sala kahle', 'Sala kahle', 'SAH-lah KAH-shleh', 'Warm "Stay well" (to someone staying)', ['Casual', 'Friendly']]
    ),
    xh: rows(
      ['Hamba kakuhle', 'Hamba kakuhle', 'HAHM-bah kah-KOO-shleh', 'Warm "Go well" (to someone leaving)', ['Formal', 'Friendly'], true],
      ['Sala kakuhle', 'Sala kakuhle', 'SAH-lah kah-KOO-shleh', 'Warm "Stay well" (to someone staying)', ['Casual', 'Friendly']]
    ),
    st: rows(
      ['Tsamaya hantle', 'Tsamaya hantle', 'tsah-MAH-yah HAHN-tleh', 'Warm "Go well"', ['Formal', 'Friendly'], true],
      ['Sala hantle', 'Sala hantle', 'SAH-lah HAHN-tleh', 'Warm "Stay well"', ['Casual', 'Friendly']]
    ),
    fr: rows(
      ['Au revoir', 'Au revoir', 'oh ruh-VWAHR', 'Polite formal goodbye', ['Formal']],
      ['À bientôt', 'À bientôt', 'ah byen-TOH', 'Warm casual "See you soon"', ['Casual', 'Friendly'], true]
    ),
    es: rows(
      ['Adiós', 'Adiós', 'ah-DYOHS', 'Classic formal goodbye', ['Formal']],
      ['Hasta luego', 'Hasta luego', 'AHS-tah LWEH-goh', 'Warm casual "See you later"', ['Casual', 'Friendly'], true]
    ),
    pt: rows(
      ['Adeus', 'Adeus', 'ah-DEH-oos', 'Formal or long farewell', ['Formal']],
      ['Tchau / Até logo', 'Tchau', 'chow', 'Warm casual goodbye', ['Casual', 'Friendly'], true]
    ),
    de: rows(
      ['Auf Wiedersehen', 'Auf Wiedersehen', 'owf VEE-der-zay-en', 'Formal polite goodbye', ['Formal']],
      ['Tschüss', 'Tschüss', 'choos', 'Friendly casual "Bye!"', ['Casual', 'Friendly'], true]
    ),
    ta: rows(
      ['Poittu varugiren', 'போயிட்டு வருகிறேன்', 'poy-too vah-roo-gee-REN', 'Polite "I will go and return"', ['Formal']],
      ['Poittu varen', 'போயிட்டு வரேன்', 'poy-too vah-REN', 'Warm casual goodbye', ['Casual', 'Friendly'], true]
    ),
    ar: rows(
      ['Ma’a as-salama', 'مع السلامة', 'mah-ah ahs-sah-LAH-mah', 'Respectful "Go with peace"', ['Formal'], true],
      ['Ashoofak qarib', 'أشوفك قريب', 'ah-SHOO-fahk kah-REEB', 'Casual "See you soon!"', ['Casual', 'Friendly']]
    ),
    ko: rows(
      ['Annyeonghi gyeseyo', '안녕히 계세요', 'ahn-nyung-hee gyeh-SEH-yoh', 'Formal goodbye when leaving', ['Formal']],
      ['Jal ga', '잘 가', 'jahl GAH', 'Casual "Go well / Bye"', ['Casual', 'Friendly'], true]
    ),
    ja: rows(
      ['Sayounara', 'さようなら', 'sah-yoh-NAH-rah', 'Formal or long farewell', ['Formal']],
      ['Mata ne', 'またね', 'mah-tah NEH', 'Warm casual "See you later!"', ['Casual', 'Friendly'], true]
    ),
    'zh-CN': rows(
      ['Zaijian', '再见', 'zye-JYEN', 'Polite standard "See you again"', ['Formal', 'Friendly'], true],
      ['Bai bai', '拜拜', 'bye-bye', 'Light casual "Bye!"', ['Casual']]
    ),
    hi: rows(
      ['Alvida', 'अलविदा', 'ahl-vee-DAH', 'Formal or poetic farewell', ['Formal', 'Old / Poetic']],
      ['Phir milenge', 'फिर मिलेंगे', 'feer mee-LEN-gay', 'Warm casual "See you again"', ['Casual', 'Friendly'], true]
    ),
    ru: rows(
      ['Do svidaniya', 'До свидания', 'doh svee-DAH-nee-yah', 'Polite formal goodbye', ['Formal']],
      ['Poka', 'Пока', 'pah-KAH', 'Warm casual "Bye!"', ['Casual', 'Friendly'], true]
    ),
    it: rows(
      ['Arrivederci', 'Arrivederci', 'ah-ree-veh-DAIR-chee', 'Polite formal goodbye', ['Formal']],
      ['Ciao / A presto', 'Ciao', 'chow', 'Warm casual goodbye', ['Casual', 'Friendly'], true]
    ),
    nl: rows(
      ['Tot ziens', 'Tot ziens', 'toht seens', 'Polite formal goodbye', ['Formal']],
      ['Doei', 'Doei', 'doo-ee', 'Warm casual "Bye!"', ['Casual', 'Friendly'], true]
    ),
    sw: rows(
      ['Kwaheri ya kuonana', 'Kwaheri ya kuonana', 'kwah-HEH-ree yah koo-oh-NAH-nah', 'Warm "Goodbye until we meet again"', ['Formal']],
      ['Kwaheri', 'Kwaheri', 'kwah-HEH-ree', 'Everyday goodbye', ['Casual', 'Friendly'], true]
    ),
    sn: rows(
      ['Fambai zvakanaka', 'Fambai zvakanaka', 'fahm-BYE zvah-kah-NAH-kah', 'Respectful "Travel well"', ['Formal']],
      ['Chisarai zvakanaka', 'Chisarai zvakanaka', 'chee-sah-RYE zvah-kah-NAH-kah', 'Warm "Stay well"', ['Casual', 'Friendly'], true]
    ),
    he: rows(
      ['Lehitraot', 'להתראות', 'leh-heet-rah-OHT', 'Polite "Until we see each other again"', ['Formal', 'Friendly'], true],
      ['Yalla bye', 'יאללה ביי', 'YAH-lah bye', 'Casual everyday Israeli goodbye', ['Casual']]
    ),
  },

  friend: {
    en: rows(
      ['Companion / Confidant', 'Companion', 'kuhm-PAN-yun', 'Formal or literary friend', ['Formal', 'Old / Poetic']],
      ['Friend / Bestie', 'Friend', 'frend', 'Warm everyday friend', ['Casual', 'Friendly'], true]
    ),
    af: rows(
      ['Vriend / Vriendin', 'Vriend', 'freent', 'Standard warm friend', ['Formal', 'Friendly']],
      ['Chommie / Pel', 'Chommie', 'CHOH-mee', 'Warm South African casual bestie', ['Casual', 'Friendly'], true]
    ),
    zu: rows(
      ['Umngane', 'Umngane', 'oom-NGAH-neh', 'Standard warm friend', ['Formal', 'Friendly'], true],
      ['Chomi', 'Chomi', 'CHOH-mee', 'Warm casual pal', ['Casual', 'Friendly']]
    ),
    xh: rows(
      ['Umhlobo', 'Umhlobo', 'oom-HLOH-boh', 'Standard warm friend', ['Formal', 'Friendly'], true],
      ['Tshomi', 'Tshomi', 'CHOH-mee', 'Warm casual best friend', ['Casual', 'Friendly']]
    ),
    st: rows(
      ['Motswalle', 'Motswalle', 'moh-TSWAH-leh', 'Warm standard friend', ['Formal', 'Friendly'], true],
      ['Motswalle wa ka', 'Motswalle wa ka', 'moh-TSWAH-leh wah kah', 'Tender "My dear friend"', ['Casual', 'Friendly']]
    ),
    fr: rows(
      ['Ami / Amie', 'Ami', 'ah-MEE', 'Classic sincere friend', ['Formal', 'Friendly'], true],
      ['Copain / Copine', 'Copain', 'koh-PAN', 'Casual buddy', ['Casual']]
    ),
    es: rows(
      ['Amigo / Amiga', 'Amigo', 'ah-MEE-goh', 'Warm universal friend', ['Formal', 'Friendly'], true],
      ['Compa / Pana', 'Compa', 'KOHM-pah', 'Casual pal', ['Casual']]
    ),
    pt: rows(
      ['Amigo / Amiga', 'Amigo', 'ah-MEE-goh', 'Warm standard friend', ['Formal', 'Friendly'], true],
      ['Parceiro / Mana', 'Parceiro', 'par-SAY-roh', 'Casual close pal', ['Casual']]
    ),
    de: rows(
      ['Freund / Freundin', 'Freund', 'froynt', 'Classic true friend', ['Formal', 'Friendly'], true],
      ['Kumpel', 'Kumpel', 'KOOM-pel', 'Casual buddy', ['Casual']]
    ),
    ta: rows(
      ['Nanban / Thozhi', 'நண்பன்', 'NAHN-bahn', 'Classic warm friend', ['Formal', 'Friendly'], true],
      ['Machi', 'மச்சி', 'MAH-chee', 'Playful casual buddy', ['Casual']]
    ),
    ar: rows(
      ['Sadiq', 'صديق', 'sah-DEEK', 'Formal "true friend"', ['Formal', 'Friendly']],
      ['Sahib / Habibi', 'صاحب', 'SAH-heeb', 'Warm casual close friend', ['Casual', 'Friendly'], true]
    ),
    ko: rows(
      ['Chingu', '친구', 'CHEEN-goo', 'Everyday friend', ['Casual', 'Friendly'], true],
      ['Jeolchin', '절친', 'JUHL-cheen', 'Deepest best friend', ['Friendly']]
    ),
    ja: rows(
      ['Yuujin', '友人', 'YOO-jeen', 'Formal word for friend', ['Formal']],
      ['Tomodachi', '友達', 'toh-moh-DAH-chee', 'Warm everyday friend', ['Casual', 'Friendly'], true],
      ['Shinyuu', '親友', 'SHEEN-yoo', 'Kindred best friend', ['Old / Poetic', 'Friendly']]
    ),
    'zh-CN': rows(
      ['Pengyou', '朋友', 'pung-yoh', 'Warm universal friend', ['Formal', 'Friendly'], true],
      ['Hao pengyou', '好朋友', 'how pung-yoh', 'Close dear friend', ['Casual', 'Friendly']]
    ),
    hi: rows(
      ['Mitra', 'मित्र', 'MEE-trah', 'Formal poetic friend', ['Formal', 'Old / Poetic']],
      ['Dost', 'दोस्त', 'dohst', 'Warm everyday friend', ['Casual', 'Friendly'], true]
    ),
    ru: rows(
      ['Drug / Podruga', 'Друг', 'drook', 'Deep true friend', ['Formal', 'Friendly'], true],
      ['Priyatel', 'Приятель', 'pree-YAH-tyel', 'Casual pal / buddy', ['Casual']]
    ),
    it: rows(
      ['Amico / Amica', 'Amico', 'ah-MEE-koh', 'Warm true friend', ['Formal', 'Friendly'], true],
      ['Fra / Tesoro', 'Amico mio', 'ah-MEE-koh MEE-oh', 'Affectionate close friend', ['Casual', 'Friendly']]
    ),
    nl: rows(
      ['Vriend / Vriendin', 'Vriend', 'freent', 'Warm standard friend', ['Formal', 'Friendly'], true],
      ['Maat / Maatje', 'Maatje', 'MAH-tyuh', 'Casual cozy buddy', ['Casual']]
    ),
    sw: rows(
      ['Rafiki', 'Rafiki', 'rah-FEE-kee', 'Warm universal friend', ['Formal', 'Friendly'], true],
      ['Rafiki yangu', 'Rafiki yangu', 'rah-FEE-kee YAHN-goo', 'Dear "My friend"', ['Casual', 'Friendly']]
    ),
    sn: rows(
      ['Shamwari', 'Shamwari', 'shahm-WAH-ree', 'Warm standard friend', ['Formal', 'Friendly'], true],
      ['Sahwira', 'Sahwira', 'sah-HWEE-rah', 'Deep lifelong trusted friend', ['Old / Poetic', 'Friendly']]
    ),
    he: rows(
      ['Chaver / Chavera', 'חבר', 'khah-VAIR', 'Warm universal friend', ['Formal', 'Friendly'], true],
      ['Achi', 'אחי', 'ah-KHEE', 'Casual buddy', ['Casual']]
    ),
  },

  sorry: {
    en: rows(
      ['I sincerely apologize', 'I sincerely apologize', 'aye sin-SEER-lee ah-PAH-loh-jize', 'Formal heartfelt apology', ['Formal']],
      ["I'm sorry", "I'm sorry", 'ime SOH-ree', 'Warm everyday apology', ['Casual', 'Friendly'], true]
    ),
    af: rows(
      ['Ek is baie jammer', 'Ek is baie jammer', 'ek is BAH-yah YAH-mer', 'Sincere formal apology', ['Formal']],
      ['Jammer', 'Jammer', 'YAH-mer', 'Quick everyday apology', ['Casual'], true]
    ),
    zu: rows(
      ['Ngiyaxolisa kakhulu', 'Ngiyaxolisa kakhulu', 'ngee-yah-kloh-LEE-sah kah-KHOO-loo', 'Deep sincere apology', ['Formal']],
      ['Uxolo', 'Uxolo', 'oo-KLOH-loh', 'Everyday polite "Sorry / Pardon"', ['Casual', 'Friendly'], true]
    ),
    xh: rows(
      ['Ndiyaxolisa kakhulu', 'Ndiyaxolisa kakhulu', 'ndee-yah-kloh-LEE-sah kah-KHOO-loo', 'Deep sincere apology', ['Formal']],
      ['Uxolo', 'Uxolo', 'oo-KLOH-loh', 'Everyday polite "Sorry"', ['Casual', 'Friendly'], true]
    ),
    st: rows(
      ['Ke kopa tshwarelo', 'Ke kopa tshwarelo', 'keh KOH-pah tshwah-REH-loh', 'Sincere "I ask forgiveness"', ['Formal']],
      ['Tshwarelo', 'Tshwarelo', 'tshwah-REH-loh', 'Everyday "Sorry"', ['Casual', 'Friendly'], true]
    ),
    fr: rows(
      ['Je suis vraiment désolé', 'Je suis vraiment désolé', 'zhuh swee vray-mahn day-zoh-LAY', 'Deep formal apology', ['Formal']],
      ['Pardon / Désolé', 'Désolé', 'day-zoh-LAY', 'Everyday apology', ['Casual'], true]
    ),
    es: rows(
      ['Lo siento mucho', 'Lo siento mucho', 'loh SYEN-toh MOO-choh', 'Heartfelt sincere apology', ['Formal']],
      ['Perdón', 'Perdón', 'pair-DOHN', 'Quick everyday sorry', ['Casual'], true]
    ),
    pt: rows(
      ['Peço desculpas', 'Peço desculpas', 'PEH-soh des-KOOL-pahs', 'Formal sincere apology', ['Formal']],
      ['Desculpa', 'Desculpa', 'des-KOOL-pah', 'Casual warm sorry', ['Casual'], true]
    ),
    de: rows(
      ['Es tut mir sehr leid', 'Es tut mir sehr leid', 'es toot meer zair lyt', 'Deep sincere apology', ['Formal']],
      ['Tut mir leid', 'Tut mir leid', 'toot meer lyt', 'Everyday sorry', ['Casual'], true]
    ),
    ta: rows(
      ['Mannikkavum', 'மன்னிக்கவும்', 'mahn-nee-kah-VOOM', 'Formal polite apology', ['Formal']],
      ['Mannichidunga', 'மன்னிச்சிடுங்க', 'mahn-nee-chee-DOON-gah', 'Warm everyday sorry', ['Casual'], true]
    ),
    ar: rows(
      ['Ana asif jiddan', 'أنا آسف جداً', 'ah-nah AH-seef JID-dahn', 'Formal deep apology', ['Formal']],
      ['Asif / Ma’lesh', 'آسف', 'AH-seef', 'Casual everyday sorry', ['Casual'], true]
    ),
    ko: rows(
      ['Joesonghamnida', '죄송합니다', 'jweh-song-hahm-NEE-dah', 'Formal respectful apology', ['Formal']],
      ['Mianhae', '미안해', 'mee-ahn-HEH', 'Casual apology to friends', ['Casual'], true]
    ),
    ja: rows(
      ['Moushiwake arimasen', '申し訳ありません', 'moh-shee-wah-keh ah-ree-mah-SEN', 'Formal deep apology', ['Formal']],
      ['Gomen ne', 'ごめんね', 'goh-men NEH', 'Soft casual sorry to friends', ['Casual'], true]
    ),
    'zh-CN': rows(
      ['Feichang baoqian', '非常抱歉', 'fay-chahng bow-CHYEN', 'Formal sincere apology', ['Formal']],
      ['Duibuqi', '对不起', 'dway-boo-CHEE', 'Everyday sincere sorry', ['Casual', 'Friendly'], true]
    ),
    hi: rows(
      ['Kshama kijiye', 'क्षमा कीजिए', 'kshah-MAH kee-jee-YAY', 'Formal respectful apology', ['Formal']],
      ['Maaf kijiye', 'माफ़ कीजिए', 'mahf kee-jee-YAY', 'Warm everyday sorry', ['Casual', 'Friendly'], true]
    ),
    ru: rows(
      ['Prinosho izvineniya', 'Приношу извинения', 'pree-noh-SHOO eez-vee-NYEH-nee-yah', 'Formal apology', ['Formal']],
      ['Prosti / Izvini', 'Прости', 'prah-STEE', 'Warm casual sorry', ['Casual'], true]
    ),
    it: rows(
      ['Mi scusi molto', 'Mi scusi molto', 'mee SKOO-zee MOHL-toh', 'Formal polite apology', ['Formal']],
      ['Scusa / Mi dispiace', 'Mi dispiace', 'mee dees-PYAH-cheh', 'Warm everyday sorry', ['Casual'], true]
    ),
    nl: rows(
      ['Mijn oprechte excuses', 'Mijn excuses', 'mayn eks-KEE-zes', 'Formal apology', ['Formal']],
      ['Het spijt me', 'Het spijt me', 'het spayt muh', 'Warm everyday sorry', ['Casual'], true]
    ),
    sw: rows(
      ['Naomba msamaha', 'Naomba msamaha', 'nah-OHM-bah msah-MAH-hah', 'Sincere "I ask forgiveness"', ['Formal']],
      ['Samahani / Pole', 'Samahani', 'sah-mah-HAH-nee', 'Everyday polite sorry', ['Casual', 'Friendly'], true]
    ),
    sn: rows(
      ['Ndine urombo zvikuru', 'Ndine urombo zvikuru', 'ndee-neh oo-ROHM-boh zvee-KOO-roo', 'Deep sincere apology', ['Formal']],
      ['Pamusoroi', 'Pamusoroi', 'pah-moo-soh-ROY', 'Polite everyday "Sorry / Excuse me"', ['Casual', 'Friendly'], true]
    ),
    he: rows(
      ['Ani mitsta’er', 'אני מצטער', 'ah-NEE meets-tah-AIR', 'Formal sincere apology', ['Formal']],
      ['Slicha', 'סליחה', 'slee-KHAH', 'Everyday sorry', ['Casual', 'Friendly'], true]
    ),
  },

  'good morning': {
    en: rows(
      ['A very good morning', 'Good morning', 'good MOR-ning', 'Polite warm greeting', ['Formal']],
      ['Morning!', 'Morning!', 'MOR-ning', 'Cozy casual greeting', ['Casual', 'Friendly'], true]
    ),
    af: rows(
      ['Goeiemôre', 'Goeiemôre', 'KHOO-yeh-MOH-reh', 'Polite warm morning greeting', ['Formal', 'Friendly']],
      ['Môre!', 'Môre!', 'MOH-reh', 'Cozy casual morning', ['Casual'], true]
    ),
    zu: rows(
      ['Sawubona ekuseni', 'Sawubona ekuseni', 'sah-woo-BOH-nah eh-koo-SEH-nee', 'Polite morning greeting', ['Formal']],
      ['Uvuke kanjani?', 'Uvuke kanjani?', 'oo-VOO-keh kahn-JAH-nee', 'Warm "How did you wake?"', ['Casual', 'Friendly'], true]
    ),
    xh: rows(
      ['Molo kusasa', 'Molo kusasa', 'MOH-loh koo-SAH-sah', 'Polite morning greeting', ['Formal']],
      ['Uvuke njani?', 'Uvuke njani?', 'oo-VOO-keh NJAH-nee', 'Warm "How did you wake?"', ['Casual', 'Friendly'], true]
    ),
    st: rows(
      ['Dumela hoseng', 'Dumela hoseng', 'doo-MEH-lah hoh-SENG', 'Polite morning greeting', ['Formal']],
      ['O tsohile jwang?', 'O tsohile jwang?', 'oh tsoh-HEE-leh jwahng', 'Warm "How did you wake?"', ['Casual', 'Friendly'], true]
    ),
    fr: rows(
      ['Bonjour', 'Bonjour', 'bohn-ZHOOR', 'Standard polite morning greeting', ['Formal'], true],
      ['Bon matin', 'Bon matin', 'bohn mah-TAN', 'Cozy casual morning', ['Casual', 'Friendly']]
    ),
    es: rows(
      ['Muy buenos días', 'Muy buenos días', 'mwee BWEH-nohs DEE-ahs', 'Polite warm morning greeting', ['Formal']],
      ['Buenos días', 'Buenos días', 'BWEH-nohs DEE-ahs', 'Warm everyday morning', ['Casual', 'Friendly'], true]
    ),
    pt: rows(
      ['Muito bom dia', 'Muito bom dia', 'MWEE-toh bohn DEE-ah', 'Polite warm morning', ['Formal']],
      ['Bom dia!', 'Bom dia!', 'bohn DEE-ah', 'Warm everyday morning', ['Casual', 'Friendly'], true]
    ),
    de: rows(
      ['Guten Morgen', 'Guten Morgen', 'GOO-ten MOR-gen', 'Polite standard morning greeting', ['Formal']],
      ['Morgen!', 'Morgen!', 'MOR-gen', 'Cozy casual morning', ['Casual', 'Friendly'], true]
    ),
    ta: rows(
      ['Kaalai vanakkam', 'காலை வணக்கம்', 'KAH-lye vah-nahk-KAHM', 'Respectful traditional morning', ['Formal'], true],
      ['Iniya kaalai', 'இனிய காலை', 'ee-nee-yah KAH-lye', 'Sweet poetic morning', ['Old / Poetic', 'Friendly']]
    ),
    ar: rows(
      ['Sabah al-khayr', 'صباح الخير', 'sah-BAH ahl-KHAIR', 'Classic warm "Morning of goodness"', ['Formal', 'Friendly'], true],
      ['Sabah an-noor', 'صباح النور', 'sah-BAH ahn-NOOR', 'Poetic warm "Morning of light"', ['Old / Poetic', 'Friendly']]
    ),
    ko: rows(
      ['Joeun achimimnida', '좋은 아침입니다', 'joh-eun ah-cheem-eem-NEE-dah', 'Polite formal morning', ['Formal']],
      ['Joeun achim', '좋은 아침', 'joh-eun AH-cheem', 'Warm casual morning', ['Casual', 'Friendly'], true]
    ),
    ja: rows(
      ['Ohayou gozaimasu', 'おはようございます', 'oh-hah-yoh goh-zye-MAHSS', 'Polite formal morning', ['Formal']],
      ['Ohayou', 'おはよう', 'oh-hah-YOH', 'Cozy casual morning', ['Casual', 'Friendly'], true]
    ),
    'zh-CN': rows(
      ['Zaoshang hao', '早上好', 'zow-shahng HOW', 'Polite warm morning', ['Formal']],
      ['Zao an', '早安', 'zow ahn', 'Gentle cozy "Morning peace"', ['Casual', 'Friendly'], true]
    ),
    hi: rows(
      ['Suprabhat', 'सुप्रभात', 'soo-prah-BHAHT', 'Formal poetic "Auspicious dawn"', ['Formal', 'Old / Poetic']],
      ['Shubh prabhat', 'शुभ प्रभात', 'shoobh prah-BHAHT', 'Warm everyday morning', ['Friendly'], true]
    ),
    ru: rows(
      ['Dobroye utro', 'Доброе утро', 'DOH-broh-yeh OO-troh', 'Warm universal morning', ['Formal', 'Friendly'], true],
      ['S dobrym utrom', 'С добрым утром', 's DOH-brym OO-trohm', 'Cozy affectionate morning', ['Casual', 'Friendly']]
    ),
    it: rows(
      ['Buongiorno', 'Buongiorno', 'bwohn-JOR-noh', 'Polite universal morning', ['Formal', 'Friendly'], true],
      ['Buondì', 'Buondì', 'bwohn-DEE', 'Light cheerful casual morning', ['Casual']]
    ),
    nl: rows(
      ['Goedemorgen', 'Goedemorgen', 'KHOO-deh-mor-khen', 'Polite warm morning', ['Formal', 'Friendly'], true],
      ['Goeiemorgen', 'Goeiemorgen', 'KHOO-yeh-mor-khen', 'Cozy casual morning', ['Casual']]
    ),
    sw: rows(
      ['Habari za asubuhi', 'Habari za asubuhi', 'hah-BAH-ree zah ah-soo-BOO-hee', 'Polite "News of the morning"', ['Formal'], true],
      ['Asubuhi njema', 'Asubuhi njema', 'ah-soo-BOO-hee NJAY-mah', 'Warm "Good morning"', ['Friendly', 'Casual']]
    ),
    sn: rows(
      ['Mangwanani akanaka', 'Mangwanani akanaka', 'mahn-gwah-NAH-nee ah-kah-NAH-kah', 'Warm polite "Good morning"', ['Formal']],
      ['Mangwanani!', 'Mangwanani!', 'mahn-gwah-NAH-nee', 'Everyday friendly morning', ['Casual', 'Friendly'], true]
    ),
    he: rows(
      ['Boker tov', 'בוקר טוב', 'BOH-kair TOHV', 'Universal warm morning', ['Formal', 'Friendly'], true],
      ['Boker or', 'בוקר אור', 'BOH-kair OHR', 'Poetic "Morning of light"', ['Old / Poetic', 'Friendly']]
    ),
  },

  'i miss you': {
    en: rows(
      ['I deeply miss you', 'I deeply miss you', 'aye DEEP-lee miss yoo', 'Heartfelt deep longing', ['Formal', 'Romantic']],
      ['I miss you', 'I miss you', 'aye MISS yoo', 'Warm everyday affection', ['Casual', 'Romantic'], true]
    ),
    af: rows(
      ['Ek verlang na jou', 'Ek verlang na jou', 'ek fer-LAHNG nah yoh', 'Deep poetic longing', ['Old / Poetic', 'Romantic']],
      ['Ek mis jou', 'Ek mis jou', 'ek miss yoh', 'Warm everyday "I miss you"', ['Casual', 'Friendly'], true]
    ),
    zu: rows(
      ['Ngiyakukhumbula kakhulu', 'Ngiyakukhumbula kakhulu', 'ngee-yah-koo-khoom-BOO-lah kah-KHOO-loo', 'Deep longing "I miss you so much"', ['Romantic', 'Formal']],
      ['Ngiyakukhumbula', 'Ngiyakukhumbula', 'ngee-yah-koo-khoom-BOO-lah', 'Warm "I remember / miss you"', ['Casual', 'Friendly'], true]
    ),
    xh: rows(
      ['Ndiyakukhumbula kakhulu', 'Ndiyakukhumbula kakhulu', 'ndee-yah-koo-khoom-BOO-lah kah-KHOO-loo', 'Deep heartfelt longing', ['Romantic', 'Formal']],
      ['Ndiyakukhumbula', 'Ndiyakukhumbula', 'ndee-yah-koo-khoom-BOO-lah', 'Warm everyday "I miss you"', ['Casual', 'Friendly'], true]
    ),
    st: rows(
      ['Ke o hlolohetswe haholo', 'Ke o hlolohetswe haholo', 'keh oh hloh-loh-HET-sweh hah-HOH-loh', 'Deep heartfelt longing', ['Romantic', 'Formal']],
      ['Ke a o hlolohelwa', 'Ke a o hlolohelwa', 'keh ah oh hloh-loh-HEL-wah', 'Warm everyday "I miss you"', ['Casual', 'Friendly'], true]
    ),
    fr: rows(
      ['Vous me manquez', 'Vous me manquez', 'voo muh mahn-KAY', 'Formal heartfelt', ['Formal']],
      ['Tu me manques', 'Tu me manques', 'too muh MAHNK', 'Tender romantic / close friend', ['Casual', 'Romantic'], true]
    ),
    es: rows(
      ['Te extraño mucho', 'Te extraño mucho', 'teh ehks-TRAH-nyoh MOO-choh', 'Deep heartfelt longing', ['Romantic', 'Formal']],
      ['Te extraño', 'Te extraño', 'teh ehks-TRAH-nyoh', 'Warm everyday "I miss you"', ['Casual', 'Friendly'], true]
    ),
    pt: rows(
      ['Sinto muito a sua falta', 'Sinto muito a sua falta', 'SEEN-toh MWEE-toh ah SOO-ah FAHL-tah', 'Formal tender longing', ['Formal']],
      ['Estou com saudades', 'Estou com saudades', 'esh-TOH kohn sow-DAH-jes', 'Warm deeply poetic Portuguese longing', ['Casual', 'Old / Poetic'], true]
    ),
    de: rows(
      ['Ich vermisse Sie', 'Ich vermisse Sie', 'ikh fair-MISS-eh zee', 'Formal longing', ['Formal']],
      ['Ich vermisse dich', 'Ich vermisse dich', 'ikh fair-MISS-eh dikh', 'Warm casual / romantic', ['Casual', 'Romantic'], true]
    ),
    ta: rows(
      ['Unnai romba thedugiren', 'உன்னை ரொம்ப தேடுகிறேன்', 'oon-nye rohm-bah teh-doo-gee-REN', 'Poetic deep longing', ['Old / Poetic', 'Romantic']],
      ['Unnai romba miss panren', 'உன்னை ரொம்ப மிஸ் பண்றேன்', 'oon-nye rohm-bah miss pahn-REN', 'Casual spoken Tamil', ['Casual', 'Friendly'], true]
    ),
    ar: rows(
      ['Ashtaqu ilayk', 'أشتاق إليك', 'ahsh-TAH-koo ee-LAYK', 'Formal poetic longing', ['Formal', 'Old / Poetic']],
      ['Wahachtini', 'وحشتيني', 'wah-hahsh-TEE-nee', 'Warm everyday "I miss you"', ['Casual', 'Romantic'], true]
    ),
    ko: rows(
      ['Bogo sipeoyo', '보고 싶어요', 'boh-goh shee-POH-yoh', 'Polite tender "I miss you"', ['Friendly', 'Romantic']],
      ['Bogo sipeo', '보고 싶어', 'boh-goh shee-POH', 'Sweet casual "I miss you"', ['Casual', 'Romantic'], true]
    ),
    ja: rows(
      ['Aitai desu', '会いたいです', 'aye-TYE dess', 'Polite heartfelt "I want to see you"', ['Formal', 'Romantic']],
      ['Aitai', '会いたい', 'aye-TYE', 'Tender casual "I miss you"', ['Casual', 'Romantic'], true]
    ),
    'zh-CN': rows(
      ['Wo hen xiang ni', '我很想你', 'woh hen syahng nee', 'Deep heartfelt "I miss you so much"', ['Romantic', 'Formal']],
      ['Wo xiang ni', '我想你', 'woh syahng nee', 'Sweet casual "I miss you"', ['Casual', 'Romantic'], true]
    ),
    hi: rows(
      ['Mujhe aapki yaad aati hai', 'मुझे आपकी याद आती है', 'MOO-jeh AHP-kee yahd AH-tee hai', 'Formal respectful longing', ['Formal']],
      ['Mujhe tumhari yaad aati hai', 'मुझे तुम्हारी याद आती है', 'MOO-jeh toom-HAH-ree yahd AH-tee hai', 'Warm romantic / close', ['Casual', 'Romantic'], true]
    ),
    ru: rows(
      ['Ya skuchayu po vam', 'Я скучаю по вам', 'yah skoo-CHAH-yoo poh vahm', 'Formal longing', ['Formal']],
      ['Ya skuchayu po tebe', 'Я скучаю по тебе', 'yah skoo-CHAH-yoo poh teh-BYEH', 'Warm romantic / close', ['Casual', 'Romantic'], true]
    ),
    it: rows(
      ['Mi manca molto', 'Mi manca molto', 'mee MAHN-kah MOHL-toh', 'Formal warm longing', ['Formal']],
      ['Mi manchi', 'Mi manchi', 'mee MAHN-kee', 'Sweet everyday / romantic', ['Casual', 'Romantic'], true]
    ),
    nl: rows(
      ['Ik mis u', 'Ik mis u', 'ik miss ee', 'Formal respectful longing', ['Formal']],
      ['Ik mis je', 'Ik mis je', 'ik miss yuh', 'Warm everyday "I miss you"', ['Casual', 'Romantic'], true]
    ),
    sw: rows(
      ['Ninakukumbuka sana', 'Ninakukumbuka sana', 'nee-nah-koo-koom-BOO-kah SAH-nah', 'Deep heartfelt longing', ['Formal', 'Romantic']],
      ['Nimekumiss', 'Nimekumiss', 'nee-meh-koo-MISS', 'Warm everyday Swahili', ['Casual', 'Friendly'], true]
    ),
    sn: rows(
      ['Ndinokusuwa zvikuru', 'Ndinokusuwa zvikuru', 'ndee-noh-koo-SOO-wah zvee-KOO-roo', 'Deep heartfelt longing', ['Formal', 'Romantic']],
      ['Ndinokusuwa', 'Ndinokusuwa', 'ndee-noh-koo-SOO-wah', 'Warm everyday "I miss you"', ['Casual', 'Friendly'], true]
    ),
    he: rows(
      ['Ani mitga’agea elayich', 'אני מתגעגע אלייך', 'ah-NEE meet-gah-ah-GAY-ah eh-LAH-yeekh', 'Heartfelt "I long for you"', ['Formal', 'Romantic']],
      ['Mitga’agea!', 'מתגעגע!', 'meet-gah-ah-GAY-ah', 'Warm casual "Miss you!"', ['Casual', 'Friendly'], true]
    ),
  },

  'you are beautiful': {
    en: rows(
      ['You are truly radiant', 'You are radiant', 'yoo ahr RAY-dee-ent', 'Poetic elevated compliment', ['Old / Poetic', 'Romantic']],
      ['You are beautiful', 'You are beautiful', 'yoo ahr BYOO-tee-ful', 'Warm heartfelt compliment', ['Casual', 'Romantic'], true]
    ),
    af: rows(
      ['Jy is pragtig', 'Jy is pragtig', 'yay is PRAHKH-tikh', 'Heartfelt "You are gorgeous"', ['Romantic', 'Friendly'], true],
      ['Jy lyk mooi', 'Jy lyk mooi', 'yay layk moy', 'Sweet casual compliment', ['Casual']]
    ),
    zu: rows(
      ['Umuhle kakhulu', 'Umuhle kakhulu', 'oo-MOO-shleh kah-KHOO-loo', 'Deep heartfelt "You are very beautiful"', ['Formal', 'Romantic']],
      ['Umuhle', 'Umuhle', 'oo-MOO-shleh', 'Warm everyday compliment', ['Casual', 'Friendly'], true]
    ),
    xh: rows(
      ['Umhle kakhulu', 'Umhle kakhulu', 'OOM-shleh kah-KHOO-loo', 'Deep heartfelt compliment', ['Formal', 'Romantic']],
      ['Umhle', 'Umhle', 'OOM-shleh', 'Warm everyday "You are beautiful"', ['Casual', 'Friendly'], true]
    ),
    st: rows(
      ['O motle haholo', 'O motle haholo', 'oh MOH-tleh hah-HOH-loh', 'Deep warm compliment', ['Formal', 'Romantic']],
      ['O motle', 'O motle', 'oh MOH-tleh', 'Sweet everyday compliment', ['Casual', 'Friendly'], true]
    ),
    fr: rows(
      ['Vous êtes magnifique', 'Vous êtes magnifique', 'voo zet mah-nyee-FEEK', 'Gracious formal compliment', ['Formal']],
      ['Tu es magnifique', 'Tu es magnifique', 'too eh mah-nyee-FEEK', 'Warm romantic compliment', ['Casual', 'Romantic'], true]
    ),
    es: rows(
      ['Eres hermosa', 'Eres hermosa', 'EH-res air-MOH-sah', 'Deep poetic beauty', ['Romantic', 'Old / Poetic']],
      ['Qué linda eres', 'Qué linda eres', 'keh LEEN-dah EH-res', 'Sweet warm everyday compliment', ['Casual', 'Friendly'], true]
    ),
    pt: rows(
      ['Você é maravilhosa', 'Você é maravilhosa', 'voh-SEH eh mah-rah-vee-LYOH-zah', 'Elevated romantic compliment', ['Formal', 'Romantic']],
      ['Você é linda', 'Você é linda', 'voh-SEH eh LEEN-dah', 'Sweet everyday compliment', ['Casual', 'Romantic'], true]
    ),
    de: rows(
      ['Sie sind wunderschön', 'Sie sind wunderschön', 'zee zint VOON-der-shurn', 'Formal gracious compliment', ['Formal']],
      ['Du bist wunderschön', 'Du bist wunderschön', 'doo bist VOON-der-shurn', 'Warm romantic compliment', ['Casual', 'Romantic'], true]
    ),
    ta: rows(
      ['Neengal migavum azhagaaga irukkireergal', 'நீங்கள் மிகவும் அழகாக இருக்கிறீர்கள்', 'NEEN-gahl mee-gah-voom ah-zhah-GAH-gah ee-roo-kee-REER-gahl', 'Formal gracious compliment', ['Formal']],
      ['Romba azhaga irukka', 'ரொம்ப அழகா இருக்க', 'ROHM-bah ah-zhah-GAH ee-ROOK-kah', 'Sweet casual compliment', ['Casual', 'Romantic'], true]
    ),
    ar: rows(
      ['Anti jameela jiddan', 'أنتِ جميلة جداً', 'AHN-tee jah-MEE-lah JID-dahn', 'Classic poetic compliment', ['Formal', 'Romantic']],
      ['Helwa awi', 'حلوة أوي', 'HEL-wah AH-wee', 'Warm sweet everyday compliment', ['Casual', 'Friendly'], true]
    ),
    ko: rows(
      ['Areumdawoyo', '아름다워요', 'ah-reum-dah-WOH-yoh', 'Graceful poetic beauty', ['Formal', 'Old / Poetic']],
      ['Yeppeo', '예뻐', 'yeh-POH', 'Sweet casual "You’re pretty!"', ['Casual', 'Romantic'], true]
    ),
    ja: rows(
      ['Anata wa utsukushii desu', 'あなたは美しいです', 'ah-nah-tah wah oo-tsoo-koo-SHEE dess', 'Deep poetic formal beauty', ['Formal', 'Old / Poetic']],
      ['Kirei da ne', 'きれいだね', 'kee-RAY dah neh', 'Sweet casual compliment', ['Casual', 'Romantic'], true]
    ),
    'zh-CN': rows(
      ['Ni hen meili', '你很美丽', 'nee hen MAY-lee', 'Graceful sincere beauty', ['Formal', 'Romantic']],
      ['Ni hao piaoliang', '你好漂亮', 'nee how PYOW-lyahng', 'Sweet casual compliment', ['Casual', 'Friendly'], true]
    ),
    hi: rows(
      ['Aap bahut sundar hain', 'आप बहुत सुंदर हैं', 'ahp bah-HOOT SOON-dar hain', 'Formal respectful compliment', ['Formal']],
      ['Tum bahut khoobsurat ho', 'तुम बहुत खूबसूरत हो', 'toom bah-HOOT khoob-SOO-raht hoh', 'Warm poetic compliment', ['Casual', 'Romantic'], true]
    ),
    ru: rows(
      ['Vy prekrasny', 'Вы прекрасны', 'vy preh-KRAHS-ny', 'Formal poetic compliment', ['Formal', 'Old / Poetic']],
      ['Ty ochen krasivaya', 'Ты очень красивая', 'ty OH-chen krah-SEE-vah-yah', 'Warm romantic compliment', ['Casual', 'Romantic'], true]
    ),
    it: rows(
      ['Lei è bellissima', 'Lei è bellissima', 'lay eh bel-LEE-see-mah', 'Formal gracious compliment', ['Formal']],
      ['Sei bellissima', 'Sei bellissima', 'say bel-LEE-see-mah', 'Warm romantic compliment', ['Casual', 'Romantic'], true]
    ),
    nl: rows(
      ['U bent prachtig', 'U bent prachtig', 'ee bent PRAHKH-tikh', 'Formal gracious compliment', ['Formal']],
      ['Je bent prachtig', 'Je bent prachtig', 'yuh bent PRAHKH-tikh', 'Warm sweet compliment', ['Casual', 'Romantic'], true]
    ),
    sw: rows(
      ['Wewe ni mrembo sana', 'Wewe ni mrembo sana', 'WEH-weh nee m-REM-boh SAH-nah', 'Heartfelt "You are very beautiful"', ['Formal', 'Romantic']],
      ['Wewe ni mrembo', 'Wewe ni mrembo', 'WEH-weh nee m-REM-boh', 'Sweet everyday compliment', ['Casual', 'Friendly'], true]
    ),
    sn: rows(
      ['Wakanaka zvikuru', 'Wakanaka zvikuru', 'wah-kah-NAH-kah zvee-KOO-roo', 'Heartfelt "You are very beautiful"', ['Formal', 'Romantic']],
      ['Wakanaka', 'Wakanaka', 'wah-kah-NAH-kah', 'Warm everyday compliment', ['Casual', 'Friendly'], true]
    ),
    he: rows(
      ['At yafa me’od', 'את יפה מאוד', 'aht yah-FAH meh-OHD', 'Heartfelt sincere beauty', ['Formal', 'Romantic']],
      ['At mahamemet', 'את מהממת', 'aht mah-hah-MEH-met', 'Warm casual "You’re stunning!"', ['Casual', 'Friendly'], true]
    ),
  },

  'good luck': {
    en: rows(
      ['Wishing you every success', 'Wishing you success', 'WISH-ing yoo suk-SESS', 'Formal gracious wish', ['Formal']],
      ['Good luck!', 'Good luck!', 'good luk', 'Warm everyday encouragement', ['Casual', 'Friendly'], true]
    ),
    af: rows(
      ['Alle voorspoed', 'Alle voorspoed', 'AH-leh FOR-spoot', 'Warm formal "All prosperity"', ['Formal']],
      ['Sterkte!', 'Sterkte!', 'STAIRK-teh', 'Classic South African "Strength & luck!"', ['Casual', 'Friendly'], true]
    ),
    zu: rows(
      ['Ngikufisela inhlanhla', 'Ngikufisela inhlanhla', 'ngee-koo-fee-SEH-lah een-HLAHN-hlah', 'Formal warm blessing of luck', ['Formal']],
      ['Inhlanhla enhle!', 'Inhlanhla enhle!', 'een-HLAHN-hlah EN-shleh', 'Cheerful everyday "Good luck!"', ['Casual', 'Friendly'], true]
    ),
    xh: rows(
      ['Ndikunqwenelela ithamsanqa', 'Ndikunqwenelela ithamsanqa', 'ndee-koo-nqweh-neh-LEH-lah ee-tahm-SAHN-qah', 'Formal sincere blessing', ['Formal']],
      ['Ithamsanqa elihle!', 'Ithamsanqa elihle!', 'ee-tahm-SAHN-qah eh-LEE-shleh', 'Warm everyday "Good luck!"', ['Casual', 'Friendly'], true]
    ),
    st: rows(
      ['Ke o lakaletsa mahlohonolo', 'Ke o lakaletsa mahlohonolo', 'keh oh lah-kah-LET-sah mah-hloh-hoh-NOH-loh', 'Formal heartfelt blessing', ['Formal']],
      ['Mahlohonolo!', 'Mahlohonolo!', 'mah-hloh-hoh-NOH-loh', 'Warm everyday "Good luck!"', ['Casual', 'Friendly'], true]
    ),
    fr: rows(
      ['Je vous souhaite bonne chance', 'Je vous souhaite bonne chance', 'zhuh voo soo-et bohn SHAHNS', 'Formal gracious wishes', ['Formal']],
      ['Bonne chance !', 'Bonne chance !', 'bohn SHAHNS', 'Everyday friendly "Good luck!"', ['Casual', 'Friendly'], true]
    ),
    es: rows(
      ['Le deseo mucha suerte', 'Le deseo mucha suerte', 'leh deh-SEH-oh MOO-chah SWAIR-teh', 'Formal gracious wishes', ['Formal']],
      ['¡Buena suerte!', '¡Buena suerte!', 'BWEH-nah SWAIR-teh', 'Warm everyday "Good luck!"', ['Casual', 'Friendly'], true]
    ),
    pt: rows(
      ['Desejo-lhe muita sorte', 'Desejo-lhe muita sorte', 'deh-ZEH-zhoh-lyeh MWEE-tah SOR-teh', 'Formal warm wishes', ['Formal']],
      ['Boa sorte!', 'Boa sorte!', 'BOH-ah SOR-teh', 'Warm everyday "Good luck!"', ['Casual', 'Friendly'], true]
    ),
    de: rows(
      ['Ich wünsche Ihnen viel Erfolg', 'Viel Erfolg', 'feel air-FOHLK', 'Formal "Much success"', ['Formal']],
      ['Viel Glück!', 'Viel Glück!', 'feel glook', 'Warm everyday "Good luck!"', ['Casual', 'Friendly'], true]
    ),
    ta: rows(
      ['Vetri pera vaazhthukkal', 'வெற்றி பெற வாழ்த்துக்கள்', 'VET-tree peh-rah VAHZH-too-kahl', 'Formal blessing for success', ['Formal']],
      ['Nalla nadakkum', 'நல்லா நடக்கும்', 'NAHL-lah nah-dahk-KOOM', 'Warm comforting "It will go well!"', ['Casual', 'Friendly'], true]
    ),
    ar: rows(
      ['Bittawfiq', 'بالتوفيق', 'beet-tow-FEEK', 'Warm respectful "With success"', ['Formal', 'Friendly'], true],
      ['Hazz sa’id', 'حظ سعيد', 'hahz sah-EED', 'Everyday "Good luck"', ['Casual']]
    ),
    ko: rows(
      ['Haenguneul bireoyo', '행운을 빌어요', 'heng-oon-eul bee-roh-YOH', 'Polite "I wish you good luck"', ['Formal']],
      ['Hwaiting!', '화이팅!', 'HWYE-ting', 'Cheerful everyday "You got this!"', ['Casual', 'Friendly'], true]
    ),
    ja: rows(
      ['Ganbatte kudasai', '頑張ってください', 'gahn-baht-teh koo-dah-SYE', 'Polite encouraging "Do your best"', ['Formal']],
      ['Ganbatte!', '頑張って！', 'gahn-baht-TEH', 'Warm cheerful encouragement', ['Casual', 'Friendly'], true]
    ),
    'zh-CN': rows(
      ['Zhu ni haoyun', '祝你好运', 'joo nee how-YOON', 'Warm polite "Wish you good luck"', ['Formal']],
      ['Jia you!', '加油！', 'jyah YOH', 'Cheerful everyday "You got this!"', ['Casual', 'Friendly'], true]
    ),
    hi: rows(
      ['Shubhkaamnayein', 'शुभकामनाएँ', 'shoobh-kahm-NAH-yen', 'Formal auspicious good wishes', ['Formal']],
      ['All the best / Shubh ho', 'शुभ हो', 'shoobh hoh', 'Warm everyday encouragement', ['Casual', 'Friendly'], true]
    ),
    ru: rows(
      ['Zhelayu vam udachi', 'Желаю вам удачи', 'zheh-LAH-yoo vahm oo-DAH-chee', 'Formal warm wishes', ['Formal']],
      ['Udachi!', 'Удачи!', 'oo-DAH-chee', 'Cheerful everyday "Good luck!"', ['Casual', 'Friendly'], true]
    ),
    it: rows(
      ['Le auguro buona fortuna', 'Buona fortuna', 'BWOH-nah for-TOO-nah', 'Formal warm wishes', ['Formal']],
      ['In bocca al lupo!', 'In bocca al lupo!', 'een BOHK-kah ahl LOO-poh', 'Classic warm Italian "Good luck!"', ['Casual', 'Friendly'], true]
    ),
    nl: rows(
      ['Veel succes gewenst', 'Veel succes', 'fayl sook-SES', 'Formal polite encouragement', ['Formal']],
      ['Succes!', 'Succes!', 'sook-SES', 'Warm everyday "Good luck!"', ['Casual', 'Friendly'], true]
    ),
    sw: rows(
      ['Nakutakia kila la heri', 'Nakutakia kila la heri', 'nah-koo-tah-KEE-ah KEE-lah lah HEH-ree', 'Formal warm "Wishing you all good"', ['Formal']],
      ['Kila la heri!', 'Kila la heri!', 'KEE-lah lah HEH-ree', 'Warm everyday "All the best!"', ['Casual', 'Friendly'], true]
    ),
    sn: rows(
      ['Rombo rakanaka zvikuru', 'Rombo rakanaka', 'ROHM-boh rah-kah-NAH-kah', 'Warm formal "Good fortune"', ['Formal']],
      ['Mhanza yakanaka!', 'Mhanza yakanaka!', 'MHAHN-zah yah-kah-NAH-kah', 'Cheerful everyday "Good luck!"', ['Casual', 'Friendly'], true]
    ),
    he: rows(
      ['Behatzlacha', 'בהצלחה', 'beh-hahts-lah-KHAH', 'Universal warm "With success!"', ['Formal', 'Friendly'], true],
      ['Hatzlacha!', 'הצלחה!', 'hahts-lah-KHAH', 'Quick cheerful "Good luck!"', ['Casual']]
    ),
  },
}
