export const ALPHABETS = ['latin1995', 'latin2026', 'cyrillic'] as const;

export type Alphabet = (typeof ALPHABETS)[number];

export interface Direction {
  /** 'auto' detects the alphabet of each word. */
  from: Alphabet | 'auto';
  to: Alphabet;
}

/** A word that doesn't follow the rules, spelled in at least two alphabets. */
export type ExceptionalWord =
  | { latin1995: string; cyrillic: string; latin2026?: string }
  | { latin1995: string; latin2026: string; cyrillic?: string }
  | { cyrillic: string; latin2026: string; latin1995?: string };

/** A word that can be read in more than one way, and what the library made of it. */
export interface Ambiguity {
  /** The word as it is in the text, and where it starts there. */
  source: string;
  sourceIndex: number;
  /** What the library wrote for it, and where that starts in the output. */
  result: string;
  resultIndex: number;
  /** What else it could be. */
  alternatives: string[];
}

export interface Analysis {
  /** The transliterated text, the same as `transliterate` gives. */
  text: string;
  /** In the order of the text. */
  ambiguities: Ambiguity[];
}

export interface Transliterator {
  transliterate(text: string, direction: Direction): string;
  /**
   * Transliterates a text and reports the words that have two readings, where
   * the library had to pick one. A word that is in the exceptions is settled, so
   * it isn't reported.
   */
  analyze(text: string, direction: Direction): Analysis;
  /**
   * Transliterates the consecutive pieces of one text, e.g. the runs of a
   * paragraph in a Word file: reads them as one text and gives each piece the
   * output of its letters. Joined, the result is `transliterate(parts.join(''))`.
   */
  transliterateParts(parts: string[], direction: Direction): string[];
  /** The alphabet a text is written in; undefined if it has no letters. */
  detect(text: string): Alphabet | undefined;
  addExceptions(words: ExceptionalWord[]): void;
  clearExceptions(): void;
}

export interface TransliteratorOptions {
  exceptions?: ExceptionalWord[];
}
