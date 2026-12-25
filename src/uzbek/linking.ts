// -u (-yu after a vowel) that links two words like "and" is joined to the first
// word in Cyrillic and takes a hyphen in Latin: сену мен and sen-u men, каттаю кичик
// and katta-yu kichik. The particle after a verb takes a hyphen in both: дедим-у and
// dedim-u.

const VOWELS = 'аоэеиуўёюя';
const CONSONANTS = 'бвгджзйклмнпрстфхцчшқғҳ';
const SPACE = '[ \\u00a0]+'; // not a line break: no rule reads across one

/** An alternation of lowercase words that may start with a capital. */
function anyOf(words: readonly string[]): string {
  return words
    .map((word) => `[${word[0]}${word[0].toUpperCase()}]${word.slice(1)}`)
    .join('|');
}

// Words that end in у by themselves. Few do, so any other word that ends in a
// consonant + у, or in a vowel + ю, has the linking -u: туну кун, олиму фозил.
const WORDS_IN_U = anyOf([
  // Uzbek words
  'ажабтову',
  'апшу',
  'беуйқу',
  'бозу',
  'бону',
  'буббу',
  'бурғу',
  'буғу',
  'гирдолу',
  'ғайриматбу',
  'ғайримашру',
  'ғулу',
  'ёғду',
  'ёрғу',
  'ёҳу',
  'жоду',
  'инжу',
  'кадбону',
  'какку',
  'кукку',
  'кулгу',
  'кўзгу',
  'қайғу',
  'қоронғу',
  'қутқу',
  'қушуйқу',
  'қуёнуйқу',
  'қўнолғу',
  'мавзу',
  'мажму',
  'мамлу',
  'мангу',
  'масму',
  'матбу',
  'машру',
  'номашру',
  'олу',
  'орзу',
  'оғу',
  'парқу',
  'ружу',
  'руку',
  'сезгу',
  'серуйқу',
  'табу',
  'тазарру',
  'тарозу',
  'татаббу',
  'тату',
  'туйғу',
  'тулу',
  'уйқу',
  'улгу',
  'урғу',
  'усру',
  'уху',
  'уҳу',
  'ушбу',
  'фуру',
  'чалауйқу',
  'чолғу',
  'эзгу',
  'ўлгу',
  'ўрду',
  // Arabic phrases; those with Аллоҳу are in the pattern below
  'абу',
  'алҳамду',
  'анҳу',
  'ассалому',
  'бетаҳамму',
  'салому',
  'субҳанаҳу',
  'субҳонаҳу',
  'умму',
  // Loanwords and names
  'баку',
  'боку',
  'вануату',
  'гансу',
  'гонолулу',
  'гуру',
  'зулу',
  'какаду',
  'катманду',
  'кенгуру',
  'перу',
  'рагу',
  'тувалу',
  'урду',
  'ушу',
  'ҳинду',
  'чорсу',
  'қутадғу',
]);

// The words of more than one syllable whose й merges with the у into ю:
// карнаю сурнай is karnay-u surnay, but каттаю кичик is katta-yu kichik
const WORDS_IN_Y = anyOf([
  'буғдо',
  'карна',
  'қула',
  'мавзоле',
  'мангла',
  'музе',
  'саро',
  'сурна',
  'трамва',
  'чиро',
  'юбиле',
]);

const WORD_START = '(?<![\\p{L}\\p{M}-])';

// The case of the letters matters: ГПУ and СамГУ don't end in the linking -u
const CONSONANT_BEFORE = `(?<=${WORD_START}\\p{L}\\p{Ll}*[${CONSONANTS}])`;
const VOWEL_BEFORE = `(?<=${WORD_START}\\p{L}\\p{Ll}*[${VOWELS}])`;

// A word of one syllable in ю always has the й: ою, бою, тўю, саъю
const FIRST_CONSONANTS = `(?:[${CONSONANTS}${CONSONANTS.toUpperCase()}][${CONSONANTS}]*)?`;
const Y_BEFORE = `(?<=${WORD_START}(?:${FIRST_CONSONANTS}[${VOWELS}${VOWELS.toUpperCase()}]ъ?|${WORDS_IN_Y}))`;

const IN_U = `(?<!${WORD_START}(?:${WORDS_IN_U}|\\p{L}*лл[ао]ҳу))`;

// Uzbek has no ы and щ: a sentence with one is Russian, where у and ю are endings.
// The limit keeps a long text without full stops fast.
const SENTENCE = '[^.!?…\\n]{0,200}';
const NOT_RUSSIAN = `(?<![ыщЫЩ]${SENTENCE})(?!${SENTENCE}[ыщЫЩ])`;

const WORD_AFTER = `(?=${SPACE}\\p{L})`;

/** Run in this order: what the first one changes no longer ends in ю. */
export const CYRILLIC_LINKING: Array<[RegExp, string]> = [
  [new RegExp(`${Y_BEFORE}ю${WORD_AFTER}${NOT_RUSSIAN}`, 'u'), 'й-у'],
  [new RegExp(`${VOWEL_BEFORE}ю${WORD_AFTER}${NOT_RUSSIAN}`, 'u'), '-ю'],
  [
    new RegExp(`${CONSONANT_BEFORE}у${IN_U}${WORD_AFTER}${NOT_RUSSIAN}`, 'u'),
    '-у',
  ],
];

const APOSTROPHES = "[ʻʼ’'`‘´]";
const LATIN_LETTER = `(?:[\\p{L}\\p{M}]|${APOSTROPHES})`;

// In Latin the particle looks the same. It mostly has a comma after it; before a
// word the ending of the verb tells it apart. These are the finite forms of a
// verb, tense by tense. At least two letters before -asan and -ar: Hasan-u Husan.
const PERSON = '(?:man|san|miz|siz(?:lar)?)';
const STEM = `${LATIN_LETTER}{2}`;
const FUTURE = `(?:${STEM}[aiu]r|(?<!${LATIN_LETTER})der)`;
const VERB = `(?:${[
  'd(?:i(?:lar)?|im|ik|ing(?:iz)?(?:lar)?)', // keldi, keldingiz
  'sa(?:m|k|lar|ng(?:iz)?(?:lar)?)?', // kelsa, kelsangiz
  `${STEM}[ay][ms]an`, // kelaman, demaysan
  `(?:${STEM}a|${LATIN_LETTER}[aei]y)(?:miz|siz(?:lar)?)`, // kelamiz, demaysiz; joysiz is a noun
  `yap(?:ti(?:lar)?|${PERSON})`, // kelyapti, kelyapman
  `(?:moqda|moqchi|yotir)(?:lar|${PERSON})?`, // kelmoqda, kelmoqchiman, kelayotir
  `${STEM}ajak${PERSON}?`, // borajak, borajakman
  `(?:[gkq]an|mas|[aei]b)${PERSON}`, // kelganman, kelmasman, kelibsiz, ekanman
  `(?:[gkq]an|mas|b)dir(?:lar|${PERSON})?`, // kelgandir, emasdir, kelibdir
  `${FUTURE}(?:man|san|miz)`, // kelarman
  `(?:${STEM}a|(?<!${LATIN_LETTER})de)rsiz(?:lar)?`, // kelarsiz
  `(?:${FUTURE}|[gkq]an|mas|moqda|(?<!${LATIN_LETTER})e)mish`, // kelarmish, emish
  `(?:${FUTURE}|[gkq]ana|mas|(?<!${LATIN_LETTER})e)kan`, // kelarkan, kelganakan, ekan
  `(?<!${LATIN_LETTER})emas`,
  `(?:g|kk|qq)ay${PERSON}?`, // kelgay, chiqqaymiz
  '(?:g|kk|qq)in', // kelgin, chiqqin
  `${STEM}sin(?:lar)?`, // kelsin
  `(?:${STEM}a|(?<!${LATIN_LETTER})de)ylik`, // kelaylik
].join('|')})`;

// These forms can be nouns too: "the one who came", "your hand". The linking -u
// joins two words of the same form, so the next word tells: kelgan-u ketgan and
// koʻzing-u qoshing, but kelgan-u uni koʻrmagan and qarang-u ayting.
const NEXT = `(?=-y?u${SPACE}${LATIN_LETTER}*`;
const PERFECT = `(?:g|kk|qq)an(?!${NEXT}(?:g|kk|qq)an))`;
const COMMAND = `(?:${STEM}(?:a|(?<!n)i)|(?<!${LATIN_LETTER})de)ng(?:iz)?(?:lar)?(?!${NEXT}ng(?:iz)?(?:lar)?(?!${LATIN_LETTER})))`;

// Nouns that end like one of the forms above, some with "our", "your" or
// "without": otamiz-u onamiz, chorasiz-u notavon, xabarsiz-u beparvo
const NOUNS = [
  // -a
  'aka',
  'amma',
  'barcha',
  'bola',
  'chora',
  'ega',
  'foyda',
  'hamma',
  'himoya',
  'ikkala',
  'kimsa',
  'ona',
  'opa',
  'ota',
  'shubha',
  'uchala',
  'uka',
  'xola',
  // -ab, -ib
  'adab',
  'gʻazab',
  'mansab',
  'sabab',
  'talab',
  'tartib',
  // -ar
  'asar',
  'baravar',
  'barobar',
  'bular',
  'hunar',
  'nazar',
  'safar',
  'ular',
  'xabar',
  'xatar',
  'zahar',
  'zarar',
  // -ajak, -gan, -gay, -gin, -ng, -sin, -ylik
  'apelsin',
  'duragay',
  'farang',
  'gʻamgin',
  'kelajak',
  'kungay',
  'lagan',
  'mergan',
  'noqulaylik',
  'organ',
  'oʻgay',
  'oʻz',
  'ovsin',
  'qulaylik',
  'rangin',
  'tahsin',
  'tizgin',
  'tugay',
  'xuligan',
  'yoʻsin',
]
  .join('|')
  .replaceAll('ʻ', APOSTROPHES);
const NOUN = `(?<!${LATIN_LETTER})(?:${NOUNS})(?:miz|siz|i?ng(?:iz)?)?`;

// The engine leaves links alone, but not usernames and file names: @sen-u, kitob.txt-u
const LINK = `(?:[/@]\\S*|\\p{L}{3}\\.\\p{L}+)`;

/** The hyphen before a linking -u, -yu. Not in a drawn-out sound: u-u. */
export const LATIN_LINKING = new RegExp(
  `(?<=${STEM})(?:(?<!${VERB}|${PERFECT}|${COMMAND})|(?<=${NOUN}))-(?=y?u${SPACE}\\p{L})(?<!${LINK}-)`,
  'iu',
);
