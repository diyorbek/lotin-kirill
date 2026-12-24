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
const SCHEME = /(?:https?|s?ftps?):\/\/$/i; // right before a link found without it
const TOP_LEVEL_DOMAIN = /\.(\p{L}+)$/u; // where a link ends with its domain

const NO_LINKS: Array<[start: number, end: number]> = [];

/**
 * Where a token holds URLs and email addresses, [start, end] of each, so that
 * the words around them can be transliterated: Sayt:fayll.uz → Сайт:fayll.uz.
 * An apostrophe next to a link stays with it: Kun.uz'da → Kun.uz'да. A token
 * with only punctuation around its links is one link: (fayll.uz), «fayll.uz».
 * After a dot, a letter or a digit anchorme finds a link without its scheme, so
 * that is added: 1.https://fayll.uz, matn.https://fayll.uz.
 */
export function findLinks(token: string): Array<[start: number, end: number]> {
  if (!URL_HINT.test(token)) {
    return NO_LINKS;
  }

  const links: Array<[start: number, end: number]> = [];

  for (const { start, end } of anchorme.list(token)) {
    if (!isInsideWord(token, start, end)) {
      const scheme = SCHEME.exec(token.slice(0, start))?.[0] ?? '';
      const linkStart = start - scheme.length;

      links.push([
        APOSTROPHE.test(token.charAt(linkStart - 1))
          ? linkStart - 1
          : linkStart,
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
 * Whether a link that anchorme finds runs into a word, so is none: in
 * A.Moʻminjon it finds A.Mo, as .mo is a top-level domain. Before an apostrophe
 * and letters, a link ends only with a domain in lowercase (Kun.uz'da); one in
 * capitals starts a word (A.Moʻminjon, A.Ma'ruf), and so do o and g before
 * ʻ or ‘, which spell oʻ and gʻ (ishladi.toʻgʻri).
 */
function isInsideWord(token: string, start: number, end: number): boolean {
  const before = APOSTROPHE.test(token.charAt(start - 1))
    ? start - 2
    : start - 1;

  if (WORD_CHARACTER.test(token.charAt(before))) {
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
