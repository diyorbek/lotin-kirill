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

// A word needs a vowel before the у: гну and Чжу end in у by themselves
const NO_VOWEL = `[^${VOWELS}${VOWELS.toUpperCase()}\\P{L}]+у`;

// The question particle -му of verse, after the endings -ар, -ур and -ғай: бўлурму,
// чиқарму, қилғайму. Two letters before -арму: шарму ҳаё has the linking -u.
const QUESTION_IN_MU = '(?:\\p{L}{2,}[ау]р|\\p{L}*[гғқ]ай)му';

const IN_U = `(?<!${WORD_START}(?:${WORDS_IN_U}|${NO_VOWEL}|${QUESTION_IN_MU}|\\p{L}*лл[ао]ҳу))`;

// Uzbek has no ы and щ, and no word и, в, с or к: a sentence with one of them is
// Russian, where у and ю are endings. After a number в and с are units: 10 с.
// The limit keeps a long text without full stops fast.
const SENTENCE = '[^.!?…\\n]{0,200}';
const RUSSIAN_WORD = `(?<![\\p{L}\\p{M}\\p{N}-]|\\p{N}${SPACE})[ивск](?=\\s)`;
const RUSSIAN = `(?:[ыщЫЩ]|${RUSSIAN_WORD})`;
const NOT_RUSSIAN = `(?<!${RUSSIAN}${SENTENCE})(?!${SENTENCE}${RUSSIAN})`;

const WORD_AFTER = `(?=${SPACE}\\p{L})`;

// A capital inside a sentence tells a name, which ends in у by itself: пойтахти
// Могадишу катта. At the start of a line, a sentence, a quote or an item of a list
// any word has the capital (Туну кун), so there only a second capital tells: Арзу
// Гейбулла.
const CAPITALIZED = '\\p{Lu}\\p{Ll}*';
const INSIDE = `(?<=[\\p{L}\\p{N},;]${SPACE}${CAPITALIZED})`;
const BEFORE_NAME = `(?<=${WORD_START}${CAPITALIZED})${SPACE}\\p{Lu}`;
const NAME = `(?:${INSIDE}|${BEFORE_NAME})`;

// At the start of a sentence the next word can mislead: Могадишу шаҳри is a name,
// Фарҳоду Ширин a pair. This reads the word there the other way.
const BEFORE_LOWERCASE = `(?<=${WORD_START}${CAPITALIZED})(?!${SPACE}\\p{Lu})`;
const OTHER_NAME = `(?:${INSIDE}|${BEFORE_LOWERCASE})`;

/** Run in this order: what the first one changes no longer ends in ю. */
function linkingRules(name: string): Array<[RegExp, string]> {
  const next = `${WORD_AFTER}(?!${name})${NOT_RUSSIAN}`;

  return [
    [new RegExp(`${Y_BEFORE}ю${next}`, 'u'), 'й-у'],
    [new RegExp(`${VOWEL_BEFORE}ю${next}`, 'u'), '-ю'],
    [new RegExp(`${CONSONANT_BEFORE}у${IN_U}${next}`, 'u'), '-у'],
  ];
}

export const CYRILLIC_LINKING = linkingRules(NAME);

/** The other reading of a capitalized word at the start of a sentence. */
export const OTHER_CYRILLIC_LINKING = linkingRules(OTHER_NAME);

const APOSTROPHES = "[ʻʼ’'`‘´]";
const LATIN_LETTER = `(?:[\\p{L}\\p{M}]|${APOSTROPHES})`;

// In Latin the particle looks the same. It mostly has a comma after it; before a
// word the ending of the verb tells it apart. These are the finite forms of a
// verb, tense by tense. At least two letters before -asan and -ar: Hasan-u Husan.
//
// Only the ending is read, so a noun that ends like one of these keeps its hyphen
// too: otamiz-u onamiz, kelgan-u ketgan, koʻzing-u qoshing.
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
  '(?:g|kk|qq)an', // kelgan, chiqqan
  `(?:[gkq]an|mas|[aei]b)${PERSON}`, // kelganman, kelmasman, kelibsiz, ekanman
  `(?:[gkq]an|mas|b)dir(?:lar|${PERSON})?`, // kelgandir, emasdir, kelibdir
  `${FUTURE}(?:man|san|miz)`, // kelarman
  `(?:${STEM}a|(?<!${LATIN_LETTER})de)rsiz(?:lar)?`, // kelarsiz
  `(?:${FUTURE}|[gkq]an|mas|moqda|(?<!${LATIN_LETTER})e)mish`, // kelarmish, emish
  `(?:${FUTURE}|[gkq]ana|mas|(?<!${LATIN_LETTER})e)kan`, // kelarkan, kelganakan, ekan
  `(?<!${LATIN_LETTER})emas`,
  `(?:g|kk|qq)ay${PERSON}?`, // kelgay, chiqqaymiz
  '(?:g|kk|qq)in', // kelgin, chiqqin
  `(?:${STEM}(?:a|(?<!n)i)|(?<!${LATIN_LETTER})de)ng(?:iz)?(?:lar)?`, // keling, qarang, denglar; not mening
  `${STEM}sin(?:lar)?`, // kelsin
  `(?:${STEM}a|(?<!${LATIN_LETTER})de)ylik`, // kelaylik
].join('|')})`;

// The engine leaves links alone, but not usernames and file names: @sen-u, kitob.txt-u
const LINK = `(?:[/@]\\S*|\\p{L}{3}\\.\\p{L}+)`;

const NOT_VERB = `(?<!${VERB})`;

/** The hyphen before a linking -u, -yu. Not in a drawn-out sound: u-u. */
function latinLinking(notVerb: string): RegExp {
  return new RegExp(
    `(?<=${STEM})${notVerb}-(?=y?u${SPACE}\\p{L})(?<!${LINK}-)`,
    'iu',
  );
}

export const LATIN_LINKING = latinLinking(NOT_VERB);

/** The other reading of a word in -sa: a noun (madrasa-yu), not a verb (kelsa-yu). */
export const OTHER_LATIN_LINKING = latinLinking(`(?:${NOT_VERB}|(?<=sa))`);
