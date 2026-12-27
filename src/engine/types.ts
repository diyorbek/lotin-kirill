/**
 * A context rule: [pattern, replacement].
 * Patterns are matched against the lowercased original word, so lookbehind and
 * lookahead always see the source text, never a half-transliterated one.
 * `^` and `$` are the edges of the word.
 */
export type Rule = [RegExp, string | ((match: RegExpExecArray) => string)];

/** [source, target] */
export type Pair = [string, string];

export interface Exceptions {
  /** Must match the whole word. */
  words?: Pair[];
  /** Match the beginning of a word; the rest is transliterated as usual. */
  stems?: Pair[];
}

export interface Definition extends Exceptions {
  /** Letters and letter groups, lowercase. The longest match wins; a later duplicate overrides. */
  letters: Pair[];
  /** Checked before `letters`; the first rule that matches at a position wins. */
  rules?: Rule[];
  /**
   * Rules across words, run in order on the whole text before its words are
   * transliterated. Unlike `rules`, they see the text as written: add the `i`
   * flag where case doesn't matter. The replacement is used as written, without
   * `$` patterns. A match that starts inside an exception is left alone, and so
   * is one in a part that `skipParts` finds or right next to it.
   */
  textRules?: Array<[RegExp, string]>;
  /**
   * Tokens to leave as they are, e.g. Roman numerals. A function also gets the
   * whole text and where the token starts in it, to look at what is around it.
   */
  skip?: Array<
    RegExp | ((token: string, text: string, index: number) => boolean)
  >;
  /**
   * Parts of a token to leave as they are, e.g. links: [start, end] of each, in
   * order. What is around them is transliterated as a token of its own.
   */
  skipParts?: (token: string) => ReadonlyArray<[start: number, end: number]>;
  /** What a word is. Default: letters, combining marks and apostrophes. */
  word?: RegExp;
  /** Clean-up of the lowercased word before matching. Must keep the length. */
  normalize?: (word: string) => string;
}

/**
 * A transliteration that follows offsets into the text (cuts), e.g. where the
 * pieces it was put together from meet: [output, where the cuts land in it].
 */
export type Path = (
  text: string,
  cuts: readonly number[],
) => [string, readonly number[]];
