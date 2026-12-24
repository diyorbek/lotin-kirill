import anchormeModule from 'anchorme';

// anchorme is CommonJS with its API on `exports.default`. Bundlers unwrap that,
// Node's ESM loader doesn't, so accept both shapes.
const anchorme =
  'list' in anchormeModule
    ? anchormeModule
    : (anchormeModule as unknown as { default: typeof anchormeModule }).default;

// URLs and emails always contain one of these; a cheap check before anchorme
const URL_HINT = /[.:@/]/;

const APOSTROPHE = /[ʻʼ’'`‘´]/; // the forms unifyApostrophes knows
const WORD_CHARACTER = /[\p{L}\p{M}\p{N}]/u;
const TOP_LEVEL_DOMAIN = /\.(\p{L}+)$/u; // where a link ends with its domain

// Where a link with a scheme starts: https://, ssh://, mailto:. One after / or =
// is in the address of another link: https://t.me/share?url=https://fayll.uz
const SCHEME = /(?<![/=a-z+-])(?:mailto:|[a-z][a-z\d+-]{0,30}:\/\/)/gi;
const KNOWN_SCHEME = 'http://'; // anchorme knows only a few

interface FoundLink {
  start: number;
  end: number;
  hasScheme: boolean;
}

const NO_LINKS: Array<[start: number, end: number]> = [];

/**
 * Where a token holds URLs and email addresses, [start, end] of each, so that
 * the words around them can be transliterated: Sayt:fayll.uz → Сайт:fayll.uz.
 * An apostrophe next to a link stays with it: Kun.uz'da → Kun.uz'да. A token
 * with only punctuation around its links is one link: (fayll.uz), «fayll.uz».
 */
export function findLinks(token: string): Array<[start: number, end: number]> {
  if (!URL_HINT.test(token)) {
    return NO_LINKS;
  }

  const links: Array<[start: number, end: number]> = [];

  for (const link of listLinks(token)) {
    const { start, end } = link;

    if (!isInsideWord(token, link)) {
      links.push([
        APOSTROPHE.test(token.charAt(start - 1)) ? start - 1 : start,
        APOSTROPHE.test(token.charAt(end)) ? end + 1 : end,
      ]);
    }
  }

  if (links.length && !hasWordsAround(token, links)) {
    return [[0, token.length]];
  }

  return links;
}

/**
 * The links anchorme finds in a token. In 1.https://fayll.uz it would miss the
 * scheme, as it reads 1.https as a domain first. So the token is cut before each
 * scheme, and anchorme gets every part with a scheme that it knows.
 */
function listLinks(token: string): FoundLink[] {
  const schemes = [...token.matchAll(SCHEME)];
  const links: FoundLink[] = anchorme
    .list(token.slice(0, schemes[0]?.index))
    .map(({ start, end }) => ({ start, end, hasScheme: false }));

  schemes.forEach(({ 0: scheme, index }, i) => {
    const addressStart = index + scheme.length;
    const address = token.slice(addressStart, schemes[i + 1]?.index);
    const shift = addressStart - KNOWN_SCHEME.length;

    for (const { start, end } of anchorme.list(KNOWN_SCHEME + address)) {
      const hasScheme = start === 0;

      links.push({
        start: hasScheme ? index : start + shift,
        end: end + shift,
        hasScheme,
      });
    }
  });

  return links;
}

/**
 * Whether a link that anchorme finds runs into a word, so is none: in
 * A.Moʻminjon it finds A.Mo, as .mo is a top-level domain. Before an apostrophe
 * and letters, a link ends only with a domain in lowercase (Kun.uz'da); one in
 * capitals starts a word (A.Moʻminjon, A.Ma'ruf), and so do o and g before
 * ʻ or ‘, which spell oʻ and gʻ (ishladi.toʻgʻri).
 */
function isInsideWord(
  token: string,
  { start, end, hasScheme }: FoundLink,
): boolean {
  const before = APOSTROPHE.test(token.charAt(start - 1))
    ? start - 2
    : start - 1;

  if (!hasScheme && WORD_CHARACTER.test(token.charAt(before))) {
    return true; // Oʻzbekiston.uz: anchorme finds zbekiston.uz
  }

  const after = token.charAt(end);

  if (!APOSTROPHE.test(after)) {
    return WORD_CHARACTER.test(after);
  }

  if (!WORD_CHARACTER.test(token.charAt(end + 1))) {
    return false; // a closing quote
  }

  const domain = TOP_LEVEL_DOMAIN.exec(token.slice(start, end))?.[1] ?? '';

  return (
    domain !== domain.toLowerCase() ||
    (/[og]$/.test(domain) && /[ʻ‘]/.test(after))
  );
}

/** Whether a token has letters or digits outside its links. */
function hasWordsAround(
  token: string,
  links: Array<[start: number, end: number]>,
): boolean {
  let from = 0;

  for (const [start, end] of links) {
    if (WORD_CHARACTER.test(token.slice(from, start))) {
      return true;
    }

    from = end;
  }

  return WORD_CHARACTER.test(token.slice(from));
}

/** Roman numerals, also as list numbers: IV. or IV) */
export const ROMAN_NUMBER =
  /^M{0,4}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})(\.|\))?$/;
