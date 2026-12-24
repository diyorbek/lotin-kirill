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

// A scheme right before a link that is found without it. The common ones come
// first, to tell them from a word joined to them: matnhttps://fayll.uz
const COMMON_SCHEME = /(?:(?:https?|s?ftps?):\/\/|mailto:)$/i;
const ANY_SCHEME = /[a-z][a-z\d+-]{0,30}:\/\/$/i; // ssh://, git+ssh://

// What follows the address in mailto:info@fayll.uz?subject=salom and
// ssh://git@fayll.uz:22/shahar, without the punctuation after it
const ADDRESS_REST =
  /^(?::\d+)?[/?#][^\s"“”«»<>]*[^\s"“”«»<>.,;:!?)\]}ʻʼ’'`‘´]/;

const TOP_LEVEL_DOMAIN = /\.(\p{L}+)$/u; // where a link ends with its domain

const NO_LINKS: Array<[start: number, end: number]> = [];

/**
 * Where a token holds URLs and email addresses, [start, end] of each, so that
 * the words around them can be transliterated: Sayt:fayll.uz → Сайт:fayll.uz.
 * An apostrophe next to a link stays with it: Kun.uz'da → Kun.uz'да. A token
 * with only punctuation around its links is one link: (fayll.uz), «fayll.uz».
 * anchorme finds some links without their scheme, so that is added:
 * 1.https://fayll.uz, matn.https://fayll.uz, ssh://fayll.uz.
 */
export function findLinks(token: string): Array<[start: number, end: number]> {
  if (!URL_HINT.test(token)) {
    return NO_LINKS;
  }

  const links: Array<[start: number, end: number]> = [];

  let linksEnd = 0;

  for (const { start, end, isEmail } of anchorme.list(token)) {
    // An address in the rest of another one: mailto:info@fayll.uz?cc=bir@fayll.uz
    if (start < linksEnd || isInsideWord(token, start, end)) {
      continue;
    }

    const linkStart = findSchemeStart(token, start);
    const linkEnd = isEmail ? findAddressEnd(token, linkStart, end) : end;

    linksEnd = APOSTROPHE.test(token.charAt(linkEnd)) ? linkEnd + 1 : linkEnd;
    links.push([
      APOSTROPHE.test(token.charAt(linkStart - 1)) ? linkStart - 1 : linkStart,
      linksEnd,
    ]);
  }

  if (links.length && !hasWordsAround(token, links)) {
    return [[0, token.length]];
  }

  return links;
}

/** Where the scheme right before a link starts, or the link if it has none. */
function findSchemeStart(token: string, start: number): number {
  const before = token.slice(0, start);
  const scheme = COMMON_SCHEME.exec(before) ?? ANY_SCHEME.exec(before);

  return scheme ? scheme.index : start;
}

/**
 * Where a link with an email address ends. anchorme stops at the address, but
 * after a scheme the link can go on: mailto:info@fayll.uz?subject=salom.
 */
function findAddressEnd(token: string, start: number, end: number): number {
  if (!token.slice(start, end).includes(':')) {
    return end; // no scheme
  }

  const rest = ADDRESS_REST.exec(token.slice(end))?.[0] ?? '';

  return end + rest.length;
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
