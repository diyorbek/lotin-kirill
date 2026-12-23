import type { ExceptionalWord } from './types';

// Abbreviations made of the first letter of each word, as [latin1995, cyrillic].
// A word that starts with ё, я, ю or е starts with y in Latin, so its letter
// is a single Y: ЯТТ (yakka tartibdagi tadbirkor) is YTT, not YATT. Acronyms
// read as words keep their sound spelling by the rules: ЮНЕСКО is YUNESKO.
const ABBREVIATIONS: [string, string][] = [
  ['AYQSH', 'АЁҚШ'],
  ['FHDY', 'ФҲДЁ'],
  ['OOʻY', 'ОЎЮ'],
  ['YIH', 'ЁИҲ'],
  ['YTT', 'ЯТТ'],
  ['YXHT', 'ЕХҲТ'],
];

/** Abbreviations whose letters don't follow the rules: createTransliterator({ exceptions: abbreviations }) */
export const abbreviations = ABBREVIATIONS.map(([latin1995, cyrillic]) => ({
  latin1995,
  cyrillic,
})) satisfies ExceptionalWord[];
