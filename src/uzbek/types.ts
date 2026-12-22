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

export interface Transliterator {
  transliterate(text: string, direction: Direction): string;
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
