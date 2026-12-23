import { createTransliterator } from '../src';
import { abbreviations, exceptions } from '../src/exceptions';
import type { Alphabet } from '../src/uzbek';

const transliterator = createTransliterator({
  exceptions: [...exceptions, ...abbreviations],
});
const transliterate = (text: string, from: Alphabet, to: Alphabet) =>
  transliterator.transliterate(text, { from, to });

// Issue #28: an abbreviation takes Y for a word that starts with ё, я, ю or е
describe('Abbreviations', () => {
  test('every abbreviation, both ways', () => {
    for (const { latin1995, cyrillic } of abbreviations) {
      expect(transliterate(latin1995, 'latin1995', 'cyrillic')).toBe(cyrillic);
      expect(transliterate(cyrillic, 'cyrillic', 'latin1995')).toBe(latin1995);
    }
  });

  test.each`
    cyrillic  | latin
    ${'АЁҚШ'} | ${'AYQSH'}
    ${'ЯТТ'}  | ${'YTT'}
    ${'ОЎЮ'}  | ${'OOʻY'}
    ${'ЕХҲТ'} | ${'YXHT'}
    ${'ЁИҲ'}  | ${'YIH'}
    ${'ФҲДЁ'} | ${'FHDY'}
  `('$cyrillic ⇄ $latin', ({ cyrillic, latin }) => {
    expect(transliterate(cyrillic, 'cyrillic', 'latin1995')).toBe(latin);
    expect(transliterate(latin, 'latin1995', 'cyrillic')).toBe(cyrillic);
  });

  // Acronyms read as words and headline words in capitals follow the rules
  test.each`
    cyrillic      | latin
    ${'АҚШ'}      | ${'AQSH'}
    ${'ШҲТ'}      | ${'SHHT'}
    ${'БМТ'}      | ${'BMT'}
    ${'ЮНЕСКО'}   | ${'YUNESKO'}
    ${'ЮНИСЕФ'}   | ${'YUNISEF'}
    ${'ЮСАИД'}    | ${'YUSAID'}
    ${'ЯНГИ ЙИЛ'} | ${'YANGI YIL'}
  `('$cyrillic ⇄ $latin as before', ({ cyrillic, latin }) => {
    expect(transliterate(cyrillic, 'cyrillic', 'latin1995')).toBe(latin);
    expect(transliterate(latin, 'latin1995', 'cyrillic')).toBe(cyrillic);
  });

  test.each`
    cyrillic           | latin
    ${'ЯТТлар'}        | ${'YTTlar'}
    ${'ЁИҲдан'}        | ${'YIHdan'}
    ${'ЯТТ-лар'}       | ${'YTT-lar'}
    ${'(ЯТТ)'}         | ${'(YTT)'}
    ${'"Камолот" ЁИҲ'} | ${'"Kamolot" YIH'}
  `(
    'with an ending or punctuation: $cyrillic ⇄ $latin',
    ({ cyrillic, latin }) => {
      expect(transliterate(cyrillic, 'cyrillic', 'latin1995')).toBe(latin);
      expect(transliterate(latin, 'latin1995', 'cyrillic')).toBe(cyrillic);
    },
  );

  test.each`
    latin          | cyrillic
    ${'AYQSh'}     | ${'АЁҚШ'}
    ${'AYQShning'} | ${'АЁҚШнинг'}
    ${'OO‘Y'}      | ${'ОЎЮ'}
    ${"OO'Y"}      | ${'ОЎЮ'}
    ${'YoIH'}      | ${'ЁИҲ'}
    ${'YOIH'}      | ${'ЁИҲ'}
    ${'YaTT'}      | ${'ЯТТ'}
    ${'YATT'}      | ${'ЯТТ'}
  `('other Latin spellings: $latin → $cyrillic', ({ latin, cyrillic }) => {
    expect(transliterate(latin, 'latin1995', 'cyrillic')).toBe(cyrillic);
  });

  test.each`
    cyrillic  | latin2026
    ${'АЁҚШ'} | ${'AYQŞ'}
    ${'ОЎЮ'}  | ${'OÖY'}
    ${'ЯТТ'}  | ${'YTT'}
    ${'ФҲДЁ'} | ${'FHDY'}
  `('latin2026: $cyrillic ⇄ $latin2026', ({ cyrillic, latin2026 }) => {
    expect(transliterate(cyrillic, 'cyrillic', 'latin2026')).toBe(latin2026);
    expect(transliterate(latin2026, 'latin2026', 'cyrillic')).toBe(cyrillic);
  });

  test('only with the list', () => {
    const withoutList = createTransliterator({ exceptions });

    expect(
      withoutList.transliterate('ЯТТ', { from: 'cyrillic', to: 'latin1995' }),
    ).toBe('YATT');
    expect(
      withoutList.transliterate('YTT', { from: 'latin1995', to: 'cyrillic' }),
    ).toBe('ЙТТ');
  });
});
