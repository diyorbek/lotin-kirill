import { ROMAN_NUMBER } from '../skip';

// One letter with a dot is an initial or a word cut short: V. I. Lenin, Karimov
// I. A., M. aholisi. As a numeral it only numbers a list or a heading, so it
// starts its line, and nobody counts up to L., C., D. or M. A name and a heading
// look the same there (I. Karimov, I. Kirish), and before a capital it is read
// as a name.
const ONE_LETTER = /^[IVXLCDM]\.$/;
const LIST_NUMBER = /^[IVX]\.$/;

const LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;
const CAPITAL_AFTER = /[^\S\r\n]+\p{Lu}/uy;
const INITIAL_AFTER = /[^\S\r\n]+\p{Lu}[\p{Ll}ʻʼ’'`‘´]?\./uy; // A., Sh., Oʻ.

/**
 * Whether the token that starts at `index` is a Roman numeral, also as a list
 * number: IV. or IV). One letter with a dot is one only at the start of a line
 * without a capital after it: I. bob.
 */
export function isRomanNumber(
  token: string,
  text: string,
  index: number,
): boolean {
  if (!ROMAN_NUMBER.test(token)) {
    return false;
  }

  if (!ONE_LETTER.test(token)) {
    return true;
  }

  return (
    LIST_NUMBER.test(token) &&
    startsLine(text, index) &&
    !isAt(CAPITAL_AFTER, text, index + token.length)
  );
}

/**
 * The other reading, where a list number may have a capital after it: I. Kirish.
 * Two initials in a row are still a name: V. I. Lenin.
 */
export function isOtherRomanNumber(
  token: string,
  text: string,
  index: number,
): boolean {
  return (
    isRomanNumber(token, text, index) ||
    (LIST_NUMBER.test(token) &&
      startsLine(text, index) &&
      !isAt(INITIAL_AFTER, text, index + token.length))
  );
}

/** Whether a sticky pattern matches the text at `index`. */
function isAt(pattern: RegExp, text: string, index: number): boolean {
  pattern.lastIndex = index;

  return pattern.test(text);
}

/** Whether there are no letters or digits before `index` on its line. */
function startsLine(text: string, index: number): boolean {
  for (let i = index - 1; i >= 0 && !/[\r\n]/.test(text[i]); i--) {
    if (LETTER_OR_DIGIT.test(text[i])) {
      return false;
    }
  }

  return true;
}
