import type { Definition } from '../engine';
import {
  CYRILLIC_TO_LATIN1995,
  cyrillicTextRules,
  LATIN1995_TO_CYRILLIC,
  latinTextRules,
} from './cyrillic';
import { isOtherRomanNumber } from './initials';
import { TURNED_COMMA } from './latin1995';
import { OTHER_CYRILLIC_LINKING, OTHER_LATIN_LINKING } from './linking';

// Some spellings stand for two words, and nothing around them tells which one is
// meant. The rules pick one of the two. These definitions pick the other and are
// the same in everything else, so a word that comes out differently has two
// readings. analyze() reports these words.

const YOD_ENDINGS = 'i|ni|ning|ga|da|dan|li|siz|lar|ini|ida|iga';

export const OTHER_LATIN1995_TO_CYRILLIC: Definition = {
  ...LATIN1995_TO_CYRILLIC,
  rules: [
    [/(?<=^tu)sh$/, 'шь'], // tush: туш (noon, dream), тушь (ink)
    [/(?<=^to)l$/, 'ль'], // tol: тол (willow), толь (roofing felt)
    [new RegExp(`^yo(?=d(?:${YOD_ENDINGS})?$)`), 'йо'], // yod: ёд (memory), йод (iodine)
    ...(LATIN1995_TO_CYRILLIC.rules ?? []),
  ],
  textRules: latinTextRules(OTHER_LATIN_LINKING), // kelsa-yu, madrasa-yu
  skip: [isOtherRomanNumber], // I. Karimov, I. Kirish
};

// Before these endings ққ comes from a stem in q or in gʻ: оққан is oqqan (it
// flowed) and ogʻgan (it leaned). No other letters: оққуш is a swan, and ёққа is
// nearly always yoqqa.
const VERBS_IN_Q_OR_GH = 'ё|йи|о|си|со'; // yoq-, yogʻ-; yiq-, yigʻ-; oq-, ogʻ-; siq-, sigʻ-; soq-, sogʻ-
const VERB_ENDING = '(?=ан|ач(?!а)|унча|удай|удек)';

export const OTHER_CYRILLIC_TO_LATIN1995: Definition = {
  ...CYRILLIC_TO_LATIN1995,
  rules: [
    [
      new RegExp(`(?<=^(?:${VERBS_IN_Q_OR_GH}))ққ${VERB_ENDING}`),
      `g${TURNED_COMMA}g`,
    ],
    ...(CYRILLIC_TO_LATIN1995.rules ?? []),
  ],
  textRules: cyrillicTextRules(OTHER_CYRILLIC_LINKING),
};
