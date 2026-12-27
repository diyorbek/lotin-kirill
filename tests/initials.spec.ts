import { createTransliterator, type Direction } from '../src';
import { exceptions } from '../src/exceptions';

const transliterator = createTransliterator({ exceptions });
const convert = (text: string, from: Direction['from'] = 'latin1995') =>
  transliterator.transliterate(text, { from, to: 'cyrillic' });
const toLatin = (text: string) =>
  transliterator.transliterate(text, { from: 'cyrillic', to: 'latin1995' });

describe('An initial that looks like a Roman numeral', () => {
  test.each`
    latin                          | cyrillic
    ${'I. Karimov'}                | ${'И. Каримов'}
    ${'I. Karimovning asari'}      | ${'И. Каримовнинг асари'}
    ${'I. KARIMOV'}                | ${'И. КАРИМОВ'}
    ${'V. Zohidova'}               | ${'В. Зоҳидова'}
    ${'V. Mayakovskiy'}            | ${'В. Маяковский'}
    ${'V. I. Lenin'}               | ${'В. И. Ленин'}
    ${'I. A. Krilov'}              | ${'И. А. Крилов'}
    ${'I. Sh. Hamidiy'}            | ${'И. Ш. Ҳамидий'}
    ${'I. Oʻ. Hamidiy'}            | ${'И. Ў. Ҳамидий'}
    ${'V. Shekspir'}               | ${'В. Шекспир'}
    ${'I. Kant asari'}             | ${'И. Кант асари'}
    ${'I.\u00a0Karimov'}           | ${'И.\u00a0Каримов'}
    ${'«Boychechak» — I. Karimov'} | ${'«Бойчечак» — И. Каримов'}
  `('before a name: $latin → $cyrillic', ({ latin, cyrillic }) => {
    expect(convert(latin)).toBe(cyrillic);
    expect(toLatin(cyrillic)).toBe(latin);
  });

  test.each`
    latin              | cyrillic
    ${'I.Karimov'}     | ${'И.Каримов'}
    ${'M.V.Lomonosov'} | ${'М.В.Ломоносов'}
    ${'V. I.Lenin'}    | ${'В. И.Ленин'}
    ${'I. A.Krilov'}   | ${'И. А.Крилов'}
  `('without a space: $latin → $cyrillic', ({ latin, cyrillic }) => {
    expect(convert(latin)).toBe(cyrillic);
  });

  test.each`
    latin                       | cyrillic
    ${'shoir V. Shekspir'}      | ${'шоир В. Шекспир'}
    ${'Levitan I. I.'}          | ${'Левитан И. И.'}
    ${'Karimov I., Aliyev V.'}  | ${'Каримов И., Алиев В.'}
    ${'Das, I. 1999'}           | ${'Дас, И. 1999'}
    ${'Bugun I. aholisi ortdi'} | ${'Бугун И. аҳолиси ортди'}
    ${'1. V. Shekspir'}         | ${'1. В. Шекспир'}
  `('inside a line: $latin → $cyrillic', ({ latin, cyrillic }) => {
    expect(convert(latin)).toBe(cyrillic);
  });

  test.each`
    latin            | cyrillic
    ${'D. Aliyev'}   | ${'Д. Алиев'}
    ${'L. Betxoven'} | ${'Л. Бетховен'}
    ${'M. aholisi'}  | ${'М. аҳолиси'}
    ${'D.'}          | ${'Д.'}
  `(
    'no list goes up to L., D. or M.: $latin → $cyrillic',
    ({ latin, cyrillic }) => {
      expect(convert(latin)).toBe(cyrillic);
    },
  );

  test.each`
    latin2026               | cyrillic
    ${'I. Karimov'}         | ${'И. Каримов'}
    ${'I. Şodiyev'}         | ${'И. Шодиев'}
    ${'V. I. Şodiyev'}      | ${'В. И. Шодиев'}
    ${'I. Ş. Karimov'}      | ${'И. Ш. Каримов'}
    ${'şoir V. Şekspir'}    | ${'шоир В. Шекспир'}
    ${'şoir V. Gyugo'}      | ${'шоир В. Гюго'}
    ${'V. Şekspir'}         | ${'В. Шекспир'}
    ${'Şodiyev I.'}         | ${'Шодиев И.'}
    ${'I. baş'}             | ${'I. баш'}
    ${'iqtisodiy I. böldi'} | ${'иқтисодий И. бўлди'}
    ${'böldi va V. ortdi'}  | ${'бўлди ва В. ортди'}
    ${'M. V. (Lupaşko)'}    | ${'М. В. (Лупашко)'}
  `(
    '2026 text, also with auto: $latin2026 → $cyrillic',
    ({ latin2026, cyrillic }) => {
      expect(convert(latin2026, 'latin2026')).toBe(cyrillic);
      expect(convert(latin2026, 'auto')).toBe(cyrillic);
    },
  );

  test('a text in pieces', () => {
    expect(
      transliterator.transliterateParts(
        ['I', '. ', 'Karimov, V', '. I. Lenin'],
        {
          from: 'latin1995',
          to: 'cyrillic',
        },
      ),
    ).toEqual(['И', '. ', 'Каримов, В', '. И. Ленин']);
  });
});

describe('A Roman numeral', () => {
  test.each`
    latin                         | cyrillic
    ${'I. bob'}                   | ${'I. боб'}
    ${'  X. xulosa'}              | ${'  X. хулоса'}
    ${'## V. bob'}                | ${'## V. боб'}
    ${'I.'}                       | ${'I.'}
    ${'IV. Bob'}                  | ${'IV. Боб'}
    ${'II. Karimov davri'}        | ${'II. Каримов даври'}
    ${'I bob'}                    | ${'I боб'}
    ${'XX asr'}                   | ${'XX аср'}
    ${'Boburning V bobi, I qism'} | ${'Бобурнинг V боби, I қисм'}
    ${'V) Xulosa'}                | ${'V) Хулоса'}
  `('$latin → $cyrillic', ({ latin, cyrillic }) => {
    expect(convert(latin)).toBe(cyrillic);
    expect(toLatin(cyrillic)).toBe(latin);
  });

  test('each line on its own', () => {
    expect(convert('Reja\nI. bob\nV.\nKarimov\r\nX. xulosa')).toBe(
      'Режа\nI. боб\nV.\nКаримов\r\nX. хулоса',
    );
  });

  // A heading looks just like a name, so these pin what the rule gives
  test.each`
    latin                            | cyrillic
    ${'I. Kirish'}                   | ${'И. Кириш'}
    ${'V. Umumiy qoidalar'}          | ${'В. Умумий қоидалар'}
    ${'Reja: I. Kirish. II. Xulosa'} | ${'Режа: И. Кириш. II. Хулоса'}
    ${'Bu Napoleon I. U yengildi'}   | ${'Бу Наполеон И. У енгилди'}
  `('read as a name: $latin → $cyrillic', ({ latin, cyrillic }) => {
    expect(convert(latin)).toBe(cyrillic);
    expect(toLatin(cyrillic)).toBe(latin);
  });
});
