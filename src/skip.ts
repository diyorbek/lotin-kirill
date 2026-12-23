import anchormeModule from 'anchorme';

// anchorme is CommonJS with its API on `exports.default`. Bundlers unwrap that,
// Node's ESM loader doesn't, so accept both shapes.
const anchorme =
  'list' in anchormeModule
    ? anchormeModule
    : (anchormeModule as unknown as { default: typeof anchormeModule }).default;

// URLs and emails always contain one of these; a cheap check before anchorme
const URL_HINT = /[.:@/]/;

/** Whether a token contains a URL or an email address. */
export function isURL(token: string): boolean {
  if (!URL_HINT.test(token)) {
    return false;
  }

  return anchorme.list(token).some((match) => {
    // A bare-domain match can end at an Uzbek letter's apostrophe, e.g.
    // "J.Jo" in "J.Joʻrayev". A closing quote without a word after it is fine.
    const continuedWord = /^[ʻʼ’'`‘´]\p{L}/u.test(token.slice(match.end));
    return (
      !match.isURL || match.confirmedByProtocol || match.path || !continuedWord
    );
  });
}

/** Roman numerals, also as list numbers: IV. or IV) */
export const ROMAN_NUMBER =
  /^M{0,4}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})(\.|\))?$/;
