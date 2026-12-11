export type Region = 'Europe' | 'Asia' | 'Americas' | 'Middle East';

export interface GreetingEntry {
  id: string;
  word: string;
  nativeScript: string;
  phonetic: string;
  language: string;
  speechLang: string;
  region: Region;
  meaningNote: string;
  samplePhrase: string;
  sampleTranslation: string;
}

export const GREETINGS: GreetingEntry[] = [
  {
    id: 'en',
    word: 'Hello',
    nativeScript: 'Hello',
    phonetic: 'huh-LOH',
    language: 'English',
    speechLang: 'en-US',
    region: 'Americas',
    meaningNote: 'Popularized in the 19th century as a warm call to begin a conversation.',
    samplePhrase: 'Hello, it is wonderful to meet you today.',
    sampleTranslation: 'Standard warm greeting',
  },
  {
    id: 'es',
    word: 'Hola',
    nativeScript: 'Hola',
    phonetic: 'OH-lah',
    language: 'Spanish',
    speechLang: 'es-ES',
    region: 'Americas',
    meaningNote: 'Used effortlessly across casual and formal introductions worldwide.',
    samplePhrase: 'Hola, qué alegría verte por aquí.',
    sampleTranslation: 'Hello, what a joy to see you here.',
  },
  {
    id: 'fr',
    word: 'Bonjour',
    nativeScript: 'Bonjour',
    phonetic: 'bohn-ZHOOR',
    language: 'French',
    speechLang: 'fr-FR',
    region: 'Europe',
    meaningNote: 'Literally "good day", reflecting polite attentiveness from the first word.',
    samplePhrase: 'Bonjour, passez une belle journée.',
    sampleTranslation: 'Hello, have a lovely day.',
  },
  {
    id: 'ar',
    word: 'Salam',
    nativeScript: 'مرحبا / سلام',
    phonetic: 'sah-LAHM',
    language: 'Arabic',
    speechLang: 'ar-SA',
    region: 'Middle East',
    meaningNote: 'Rooted in the word for peace, wishing tranquility upon arrival.',
    samplePhrase: 'مرحباً بك، أهلاً وسهلاً.',
    sampleTranslation: 'Hello and warm welcome to you.',
  },
  {
    id: 'ja',
    word: 'Konnichiwa',
    nativeScript: 'こんにちは',
    phonetic: 'kohn-nee-chee-WAH',
    language: 'Japanese',
    speechLang: 'ja-JP',
    region: 'Asia',
    meaningNote: 'Originates from asking how the day is unfolding for the other person.',
    samplePhrase: 'こんにちは、いいお天気ですね。',
    sampleTranslation: 'Hello, lovely weather today.',
  },
  {
    id: 'it',
    word: 'Ciao',
    nativeScript: 'Ciao',
    phonetic: 'CHOW',
    language: 'Italian',
    speechLang: 'it-IT',
    region: 'Europe',
    meaningNote: 'A Venetian greeting turned global shorthand for warmth and friendliness.',
    samplePhrase: 'Ciao, come stai oggi?',
    sampleTranslation: 'Hello, how are you today?',
  },
  {
    id: 'ur',
    word: 'Assalam-o-Alaikum',
    nativeScript: 'السلام علیکم',
    phonetic: 'ah-sah-lahm-oh-ah-LAY-kum',
    language: 'Urdu',
    speechLang: 'ur-PK',
    region: 'Asia',
    meaningNote: 'A gracious greeting offering peace and goodwill to everyone present.',
    samplePhrase: 'السلام علیکم، خوش آمدید۔',
    sampleTranslation: 'Peace be upon you, welcome.',
  },
  {
    id: 'de',
    word: 'Hallo',
    nativeScript: 'Hallo',
    phonetic: 'HAH-loh',
    language: 'German',
    speechLang: 'de-DE',
    region: 'Europe',
    meaningNote: 'Direct, bright, and welcoming across regions from Berlin to Vienna.',
    samplePhrase: 'Hallo, schön dass du da bist.',
    sampleTranslation: 'Hello, nice that you are here.',
  },
  {
    id: 'ko',
    word: 'Annyeong',
    nativeScript: '안녕하세요',
    phonetic: 'ahn-nyuhng-ha-seh-YOH',
    language: 'Korean',
    speechLang: 'ko-KR',
    region: 'Asia',
    meaningNote: 'Literally asks whether the person is in peace and good health.',
    samplePhrase: '안녕하세요, 반갑습니다.',
    sampleTranslation: 'Hello, pleased to meet you.',
  },
  {
    id: 'pt',
    word: 'Olá',
    nativeScript: 'Olá',
    phonetic: 'oh-LAH',
    language: 'Portuguese',
    speechLang: 'pt-BR',
    region: 'Americas',
    meaningNote: 'Spoken with cheerful cadence from Lisbon streets to Rio shores.',
    samplePhrase: 'Olá, seja muito bem-vindo.',
    sampleTranslation: 'Hello, you are very welcome.',
  },
  {
    id: 'hi',
    word: 'Namaste',
    nativeScript: 'नमस्ते',
    phonetic: 'nah-mah-STAY',
    language: 'Hindi',
    speechLang: 'hi-IN',
    region: 'Asia',
    meaningNote: 'A respectful greeting acknowledging the presence of the person before you.',
    samplePhrase: 'नमस्ते, आपका स्वागत है।',
    sampleTranslation: 'Hello, you are warmly welcome.',
  },
  {
    id: 'tr',
    word: 'Merhaba',
    nativeScript: 'Merhaba',
    phonetic: 'mehr-hah-BAH',
    language: 'Turkish',
    speechLang: 'tr-TR',
    region: 'Middle East',
    meaningNote: 'Expresses openness and hospitality, inviting the guest to feel at ease.',
    samplePhrase: 'Merhaba, hoş geldiniz.',
    sampleTranslation: 'Hello, welcome.',
  },
];

export interface WorldCity {
  id: string;
  city: string;
  country: string;
  timeZone: string;
  localHello: string;
  language: string;
}

export const WORLD_CITIES: WorldCity[] = [
  {
    id: 'nyc',
    city: 'New York',
    country: 'United States',
    timeZone: 'America/New_York',
    localHello: 'Hello',
    language: 'English',
  },
  {
    id: 'ldn',
    city: 'London',
    country: 'United Kingdom',
    timeZone: 'Europe/London',
    localHello: 'Hello',
    language: 'English',
  },
  {
    id: 'dxb',
    city: 'Dubai',
    country: 'United Arab Emirates',
    timeZone: 'Asia/Dubai',
    localHello: 'Salam',
    language: 'Arabic',
  },
  {
    id: 'tyo',
    city: 'Tokyo',
    country: 'Japan',
    timeZone: 'Asia/Tokyo',
    localHello: 'Konnichiwa',
    language: 'Japanese',
  },
];
