import { chain, Output, type Path, Transliteration } from '../engine';
import { compareReadings, findWordEdges } from './ambiguities';
import { CYRILLIC_TO_LATIN1995, LATIN1995_TO_CYRILLIC } from './cyrillic';
import { detectText, splitByAlphabet } from './detect';
import { libraryLatin } from './latin1995';
import { LATIN1995_TO_LATIN2026, LATIN2026_TO_LATIN1995 } from './latin2026';
import {
  OTHER_CYRILLIC_TO_LATIN1995,
  OTHER_LATIN1995_TO_CYRILLIC,
} from './otherReading';
import {
  ALPHABETS,
  type Alphabet,
  type Analysis,
  type Direction,
  type ExceptionalWord,
  type Transliterator,
  type TransliteratorOptions,
} from './types';

// latin1995 is the hub: latin2026 ⇄ latin1995 ⇄ cyrillic
type Edges = Record<
  | 'latin1995ToCyrillic'
  | 'cyrillicToLatin1995'
  | 'latin1995ToLatin2026'
  | 'latin2026ToLatin1995',
  Transliteration
>;

type Paths = Record<Alphabet, Record<Alphabet, Path>>;

const unchanged: Path = (text, cuts) => [text, cuts];

/** The way between any two alphabets; latin2026 ⇄ cyrillic goes through latin1995. */
function connect(edges: Edges): Paths {
  const path =
    (edge: Transliteration): Path =>
    (text, cuts) =>
      edge.transliterateWithCuts(text, cuts);
  const latin1995ToCyrillic = path(edges.latin1995ToCyrillic);
  const cyrillicToLatin1995 = path(edges.cyrillicToLatin1995);
  const latin1995ToLatin2026 = path(edges.latin1995ToLatin2026);
  const latin2026ToLatin1995 = path(edges.latin2026ToLatin1995);

  return {
    latin1995: {
      latin1995: unchanged,
      latin2026: latin1995ToLatin2026,
      cyrillic: latin1995ToCyrillic,
    },
    latin2026: {
      latin1995: latin2026ToLatin1995,
      latin2026: unchanged,
      cyrillic: chain(latin2026ToLatin1995, latin1995ToCyrillic),
    },
    cyrillic: {
      latin1995: cyrillicToLatin1995,
      latin2026: chain(cyrillicToLatin1995, latin1995ToLatin2026),
      cyrillic: unchanged,
    },
  };
}

export function createTransliterator({
  exceptions = [],
}: TransliteratorOptions = {}): Transliterator {
  const edges: Edges = {
    latin1995ToCyrillic: new Transliteration(LATIN1995_TO_CYRILLIC),
    cyrillicToLatin1995: new Transliteration(CYRILLIC_TO_LATIN1995),
    latin1995ToLatin2026: new Transliteration(LATIN1995_TO_LATIN2026),
    latin2026ToLatin1995: new Transliteration(LATIN2026_TO_LATIN1995),
  };
  const paths = connect(edges);

  // The other reading of words that have two, with the same exceptions
  const otherPaths = connect({
    ...edges,
    latin1995ToCyrillic: new Transliteration(
      OTHER_LATIN1995_TO_CYRILLIC,
      edges.latin1995ToCyrillic,
    ),
    cyrillicToLatin1995: new Transliteration(
      OTHER_CYRILLIC_TO_LATIN1995,
      edges.cyrillicToLatin1995,
    ),
  });

  function transliterateWithCuts(
    text: string,
    cuts: readonly number[],
    { from, to }: Direction,
    using: Paths = paths,
  ): [string, readonly number[]] {
    if (from !== 'auto' && !ALPHABETS.includes(from)) {
      throw new Error(`Unknown alphabet: ${from}`);
    }

    if (!ALPHABETS.includes(to)) {
      throw new Error(`Unknown alphabet: ${to}`);
    }

    if (from !== 'auto') {
      return using[from][to](text, cuts);
    }

    const output = new Output(text, cuts);
    let end = 0;

    for (const [alphabet, run] of splitByAlphabet(text)) {
      // A line without letters stays as it is
      const transliterateRun = alphabet ? using[alphabet][to] : unchanged;

      end += run.length;

      const [converted, convertedCuts] = transliterateRun(
        run,
        output.cutsBefore(end),
      );

      output.replace(end, converted, convertedCuts);
    }

    return output.finish();
  }

  const transliterator: Transliterator = {
    transliterate(text: string, direction: Direction): string {
      return transliterateWithCuts(text, [], direction)[0];
    },

    analyze(text: string, direction: Direction): Analysis {
      const edges = findWordEdges(text);
      const reading = transliterateWithCuts(text, edges, direction);
      const other = transliterateWithCuts(text, edges, direction, otherPaths);

      return {
        text: reading[0],
        ambiguities: compareReadings(text, edges, reading, other),
      };
    },

    transliterateParts(parts: string[], direction: Direction): string[] {
      const cuts: number[] = [];
      let length = 0;

      for (const part of parts.slice(0, -1)) {
        length += part.length;
        cuts.push(length);
      }

      const [text, outputCuts] = transliterateWithCuts(
        parts.join(''),
        cuts,
        direction,
      );
      const bounds = [0, ...outputCuts, text.length];

      return parts.map((_, index) =>
        text.slice(bounds[index], bounds[index + 1]),
      );
    },

    detect(text: string): Alphabet | undefined {
      return detectText(text);
    },

    // Each word becomes exceptions on the edges to and from latin1995
    addExceptions(words: ExceptionalWord[]): void {
      for (const word of words) {
        const { cyrillic, latin2026 } = word;

        if ([word.latin1995, cyrillic, latin2026].filter(Boolean).length < 2) {
          throw new Error(`Invalid exceptional word ${JSON.stringify(word)}`);
        }

        // Every path goes through latin1995, so a missing latin1995 spelling comes from the rules
        const latin1995 =
          word.latin1995 ||
          edges.latin2026ToLatin1995.transliterate(latin2026 as string);
        const latin1995Out = libraryLatin(latin1995);

        if (cyrillic) {
          const stem = cyrillic.replace(/ь$/i, ''); // октябрь, but октябрда

          edges.latin1995ToCyrillic.addExceptions({
            words: [[latin1995, cyrillic]],
            stems: [[latin1995, stem]],
          });
          edges.cyrillicToLatin1995.addExceptions({
            words: [[cyrillic, latin1995Out]],
            stems: [
              [cyrillic, latin1995Out],
              [stem, latin1995Out],
            ],
          });
        }

        if (latin2026) {
          edges.latin1995ToLatin2026.addExceptions({
            stems: [[latin1995, latin2026]],
          });
          edges.latin2026ToLatin1995.addExceptions({
            stems: [[latin2026, latin1995Out]],
          });
        }
      }
    },

    clearExceptions(): void {
      for (const edge of Object.values(edges)) {
        edge.clearExceptions();
      }
    },
  };

  transliterator.addExceptions(exceptions);

  return transliterator;
}
