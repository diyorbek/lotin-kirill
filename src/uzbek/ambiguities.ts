import type { Ambiguity } from './types';

/** A text transliterated, and where the edges of its words land in the output. */
type Reading = [text: string, edges: readonly number[]];

// As people read it: with its digits, and as one word with its hyphens (sen-u)
const WORD_PART = "[\\p{L}\\p{M}\\p{N}ʻʼ’'`‘´]+";
const WORD = new RegExp(`${WORD_PART}(?:-${WORD_PART})*`, 'gu');

/** Where each word of a text starts and ends, one after the other. */
export function findWordEdges(text: string): number[] {
  const edges: number[] = [];

  for (const match of text.matchAll(WORD)) {
    edges.push(match.index, match.index + match[0].length);
  }

  return edges;
}

/** The words of a text that two readings of it write differently. */
export function compareReadings(
  source: string,
  sourceEdges: readonly number[],
  [text, edges]: Reading,
  [otherText, otherEdges]: Reading,
): Ambiguity[] {
  const ambiguities: Ambiguity[] = [];

  for (let i = 0; i < sourceEdges.length; i += 2) {
    const result = text.slice(edges[i], edges[i + 1]);
    const alternative = otherText.slice(otherEdges[i], otherEdges[i + 1]);

    if (result !== alternative) {
      ambiguities.push({
        source: source.slice(sourceEdges[i], sourceEdges[i + 1]),
        sourceIndex: sourceEdges[i],
        result,
        resultIndex: edges[i],
        alternatives: [alternative],
      });
    }
  }

  return ambiguities;
}
