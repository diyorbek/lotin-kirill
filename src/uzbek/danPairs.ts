// Cyrillic writes a pair with a hyphen and Latin as two words when the second part
// repeats the stem of a first part in -дан, bare or with -га: тўғридан-тўғри and
// toʻgʻridan toʻgʻri, йилдан-йилга and yildan yilga. Pairs of two stems keep the
// hyphen in both: ундан-бундан and undan-bundan.

const APOSTROPHES = "ʻʼ’'`‘´";

// A word after one of these is the end of a number, a username or a path:
// 2-sinfdan sinfga, @kundan kunga. The engine itself leaves links alone.
const LINK_CHARACTER = '[\\d_/.@#=&?%~+-]';

interface PairWords {
  /** A character of a word. */
  letter: string;
  /** The ending of the first part. */
  ablative: string;
  /** The ending the second part may take. */
  dative: string;
  /** A last letter of the stem that the ending changes, and the two together: боғ + га is боққа. */
  softened: [last: string, withDative: string];
  /** The stems a bare repeat makes a pair of. Without them, every stem does. */
  bareStems?: string;
}

/** Matches the separator between the two parts of a pair. */
function pairSeparator(
  separator: string,
  {
    letter,
    ablative,
    dative,
    softened: [last, withDative],
    bareStems,
  }: PairWords,
): RegExp {
  const stem = `(?<!${letter}|${LINK_CHARACTER})(${letter}+)`;
  const wordEnd = `(?!${letter})`;
  const bare = bareStems ? `(?=(?:${bareStems})${wordEnd})\\1` : '\\1';
  const sameStem = `(?<=${stem}${ablative})${separator}(?=(?:\\1(?:${dative})|${bare})${wordEnd})`;
  const softenedStem = `(?<=${stem}${last}${ablative})${separator}(?=\\2${withDative}${wordEnd})`;

  return new RegExp(`${sameStem}|${softenedStem}`, 'iu');
}

export const CYRILLIC_DAN_PAIR = pairSeparator('-', {
  letter: '[\\p{L}\\p{M}]', // an apostrophe next to a Cyrillic word is a quote
  ablative: 'дан',
  dative: 'га|(?<=к)ка|(?<=қ)қа',
  softened: ['ғ', 'ққа'],
});

// Latin writes a phrase as two words too: gapdan gap chiqdi, koʻkdan koʻk somsa,
// soat oʻndan oʻn besh. So a bare repeat is a pair only for the stems that make
// one; with -ga, every stem does.
const LATIN_BARE_STEMS = [
  'bekor',
  'bir',
  'burun',
  'dono',
  'goʻzal',
  'hali',
  'halim',
  'ichkari',
  'kam',
  'katta',
  'koʻp',
  'kun',
  'ming',
  'nohaq',
  'ochiq',
  'oʻzi',
  'qancha',
  'qoʻpol',
  'quruq',
  'shirin',
  'tekin',
  'toʻgʻri',
  'uzoq',
  'uzun',
  'vazmin',
  'xunuk',
  'yangi',
  'yil',
  'zoʻrgʻa',
]
  .join('|')
  .replaceAll('ʻ', `[${APOSTROPHES}]`);

export const LATIN_DAN_PAIR = pairSeparator('[ \\u00a0]', {
  letter: `[\\p{L}\\p{M}${APOSTROPHES}]`,
  ablative: 'dan',
  dative: 'ga|(?<=k)ka|(?<=q)qa',
  softened: [`g[${APOSTROPHES}]`, 'qqa'],
  bareStems: LATIN_BARE_STEMS,
});
