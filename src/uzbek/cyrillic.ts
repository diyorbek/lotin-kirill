import type { Definition } from '../engine';
import { findLinks, ROMAN_NUMBER } from '../skip';
import { CYRILLIC_DAN_PAIR, LATIN_DAN_PAIR } from './danPairs';
import { CYRILLIC_DATE, LATIN_DATE } from './dates';
import { isRomanNumber } from './initials';
import { APOSTROPHE, TURNED_COMMA, unifyApostrophes } from './latin1995';
import { CYRILLIC_LINKING, LATIN_LINKING } from './linking';

const VOWELS = 'аоэеиуўёюя';

// A stem in g or gʻ before an ending in g: Cyrillic writes what is heard, Latin
// the letters (тег + ган: теккан, teggan; тоғ + га: тоққа, togʻga). Latin gʻg is
// always such a meeting; gg is also a loanword's (pedagogga), so it needs a list.
const LATIN_STEMS_IN_G = 'te|tu|e|bar'; // teg-, tug-, eg-, barg

// Cyrillic кк and ққ also come from stems in k and q (эккан, ekkan), so only
// stems that read as no other word, here without their last letter, go back
// to g and gʻ. Verbs take -ган, -гач, -гунча…; nouns end in -га or -гача, so
// боққа is bogʻga, but боққан (from boq-) stays boqqan and чўққаймоқ choʻqqaymoq.
const VERBS_IN_G = 'те|ту'; // teg-, tug-
const VERBS_IN_GH = 'ту|бў'; // tugʻ-, boʻgʻ-
const NOUNS_IN_G = 'бар'; // barg
const NOUNS_IN_GH = 'бо|бу|до|димо|мабла|то|уру|чо|чў|ёру'; // bogʻ, bugʻ, dogʻ, dimogʻ, mablagʻ, togʻ, urugʻ, chogʻ, choʻgʻ, yorugʻ
const VERB_ENDING = '(?=ан|ач(?!а)|у)';
const NOUN_ENDING = '(?=а(?:ча)?(?:ми|чи|ку|ю)?$)';

// After a vowel the possessive is -m, -ng, -si (bobom, bobosi), but rule 35 of
// the 1995 rules gives parvo, avzo, obroʻ and mavqe -yim, -ying, -yi: parvoyim,
// mavqeyi. Cyrillic writes и for -йи after е, and sometimes after о and ў:
// мавқеи, парвои. After е the и can only be that ending, so every stem in е
// takes the y (толеи → toleyi). After о and ў only the listed words do: доим
// and қоида are words of their own.
const CYRILLIC_STEMS_IN_O = [
  'авзо', // avzo
  'обрў', // obroʻ
  'парво', // parvo
].join('|');
const PERSONS = 'м|нг|миз|нгиз';
const CASES = 'ни|нинг|га|гача|да|дан|даги|дек|дай|дир|гина|ми|ку|чи|ча';
const POSSESSIVE_ENDING = `(?=(?:${PERSONS})?(?:${CASES})?$)`;

// ц is s at the end of a word and stays s before an ending: абзац, абзацлар,
// абзацини. After the first endings here others may follow (абзацларники), but
// the short ones must end the word, as stems go on with the same letters:
// плацдарм, милиция. боцман and Донецк have no ending at all.
const NOUN_ENDINGS = `(?=лар|ли|миз|сиз|(?:и(?:${PERSONS})?)?(?:нинг|ники|даги|(?:${CASES})?$))`;

// Latin writes -yi after any vowel, and stems in ey end the same way: muzeyi,
// from muzey, is музейи. So the y goes only after the stems in e that Cyrillic
// writes with -еи: mavqeyi → мавқеи. After o it stays, as the books mostly
// write it: parvoyi → парвойи, obroʻyi → обрўйи.
const LATIN_STEMS_IN_E = [
  'mavqe', // мавқе
  'mavze', // мавзе
  'tobe', // тобе
  'tole', // толе
].join('|');

/** The rules across words from Latin, with this for the linking -u. */
export function latinTextRules(linking: RegExp): Array<[RegExp, string]> {
  return [
    [LATIN_DATE, ' '], // 25-mart → 25 март
    [linking, ''], // sen-u men → сену мен
    [LATIN_DAN_PAIR, '-'], // kundan kunga → кундан-кунга
  ];
}

export const LATIN1995_TO_CYRILLIC: Definition = {
  letters: [
    ['a', 'а'],
    ['b', 'б'],
    ['d', 'д'],
    ['e', 'е'],
    ['f', 'ф'],
    ['g', 'г'],
    ['h', 'ҳ'],
    ['i', 'и'],
    ['j', 'ж'],
    ['k', 'к'],
    ['l', 'л'],
    ['m', 'м'],
    ['n', 'н'],
    ['o', 'о'],
    ['p', 'п'],
    ['q', 'қ'],
    ['r', 'р'],
    ['s', 'с'],
    ['t', 'т'],
    ['u', 'у'],
    ['v', 'в'],
    ['x', 'х'],
    ['y', 'й'],
    ['z', 'з'],
    ['sh', 'ш'],
    ['ch', 'ч'],
    ['oʼ', 'ў'],
    ['gʼ', 'ғ'],
    ['ye', 'е'],
    ['yo', 'ё'],
    ['yu', 'ю'],
    ['ya', 'я'],
    ['ʼ', 'ъ'],
    ['ee', 'еэ'], // the second e of a pair is э: reemigratsiya → реэмиграция
    ['yee', 'еэ'],
    ['yoʼ', 'йў'], // yo‘q → йўқ, not ёъқ
  ],
  rules: [
    [/^e/, 'э'],
    [/(?<=[aiouʼ])e/, 'э'], // poeziya → поэзия, beʼetibor → беъэтибор; ee is a letter pair
    [/ts(?=i(on|ya))/, 'ц'], // motivatsiya → мотивация
    [/(?<=s)ʼ(?=h)/, ''], // sʼh is с + ҳ, not ш
    [/gʼg(?=[au])/, 'ққ'], // togʻga → тоққа
    [new RegExp(`(?<=^(?:${LATIN_STEMS_IN_G}))gg(?=[au])`), 'кк'], // teggan → теккан
    [new RegExp(`(?<=^(?:${LATIN_STEMS_IN_E}))y(?=i)`), ''], // mavqeyi → мавқеи
  ],
  textRules: latinTextRules(LATIN_LINKING),
  normalize: unifyApostrophes,
  skip: [isRomanNumber],
  skipParts: findLinks,
};

/** The rules across words from Cyrillic, with these for the linking -u. */
export function cyrillicTextRules(
  linking: Array<[RegExp, string]>,
): Array<[RegExp, string]> {
  return [
    [CYRILLIC_DATE, '-'], // 25 март → 25-mart
    ...linking, // сену мен → sen-u men
    [CYRILLIC_DAN_PAIR, ' '], // кундан-кунга → kundan kunga
  ];
}

export const CYRILLIC_TO_LATIN1995: Definition = {
  letters: [
    ['а', 'a'],
    ['б', 'b'],
    ['в', 'v'],
    ['г', 'g'],
    ['д', 'd'],
    ['е', 'e'],
    ['ё', 'yo'],
    ['ж', 'j'],
    ['з', 'z'],
    ['и', 'i'],
    ['й', 'y'],
    ['к', 'k'],
    ['л', 'l'],
    ['м', 'm'],
    ['н', 'n'],
    ['о', 'o'],
    ['п', 'p'],
    ['р', 'r'],
    ['с', 's'],
    ['т', 't'],
    ['у', 'u'],
    ['ф', 'f'],
    ['х', 'x'],
    ['ц', 's'],
    ['ч', 'ch'],
    ['ш', 'sh'],
    ['ъ', APOSTROPHE],
    ['ь', ''],
    ['э', 'e'],
    ['ю', 'yu'],
    ['я', 'ya'],
    ['ў', `o${TURNED_COMMA}`],
    ['қ', 'q'],
    ['ғ', `g${TURNED_COMMA}`],
    ['ҳ', 'h'],
  ],
  rules: [
    [/^е/, 'ye'],
    [/е{3,}/, (match: RegExpExecArray): string => 'e'.repeat(match[0].length)], // a run of 3+ е stays e
    [new RegExp(`(?<=[${VOWELS}ьъ])е`), 'ye'],
    [/(?<=[ўғ])ъ|ъ(?=е)/, ''], // ўъ → o‘, ъе → ye
    [new RegExp(`(?<![${VOWELS}])ъ(?=[ёюя])`), ''], // съёмка → syomka, but маъюс → maʼyus
    [/(?<=ь)о/, 'yo'],
    [new RegExp(`(?<=[${VOWELS}aeiou])ц${NOUN_ENDINGS}`), 's'], // абзац → abzas, абзацлар → abzaslar: ts only inside a word
    [/(?<=^а)ц(?=[еи])/, 's'], // ацетон → aseton: а is a syllable of its own
    [new RegExp(`(?<=[${VOWELS}aeiou])ц`), 'ts'], // Latin vowels too: some tests mix scripts
    [/(?<=с)ҳ/, `${APOSTROPHE}h`], // сҳ → sʼh, not sh
    [
      new RegExp(`(?<=е|^(?:${CYRILLIC_STEMS_IN_O}))и${POSSESSIVE_ENDING}`),
      'yi',
    ], // мавқеи → mavqeyi, парвои → parvoyi
    [new RegExp(`(?<=^(?:${VERBS_IN_G}))кк${VERB_ENDING}`), 'gg'], // теккан → teggan
    [
      new RegExp(`(?<=^(?:${VERBS_IN_GH}))ққ${VERB_ENDING}`),
      `g${TURNED_COMMA}g`,
    ], // туққан → tugʻgan
    [new RegExp(`(?<=^(?:${NOUNS_IN_G}))кк${NOUN_ENDING}`), 'gg'], // баркка → bargga
    [
      new RegExp(`(?<=^(?:${NOUNS_IN_GH}))ққ${NOUN_ENDING}`),
      `g${TURNED_COMMA}g`,
    ], // тоққа → togʻga
  ],
  textRules: cyrillicTextRules(CYRILLIC_LINKING),
  skip: [ROMAN_NUMBER],
  skipParts: findLinks,
};
