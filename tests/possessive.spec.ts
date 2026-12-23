import { type Alphabet, createTransliterator, type Direction } from '../src';
import { exceptions } from '../src/exceptions';

// The rules give the possessive -yi, so it holds with and without the list
describe.each([
  ['without the list', createTransliterator()],
  ['with the list', createTransliterator({ exceptions })],
])('The possessive -yi after a vowel, %s', (_, transliterator) => {
  const convert = (text: string, from: Alphabet | 'auto', to: Alphabet) =>
    transliterator.transliterate(text, { from, to });
  const toLatin = (text: string) => convert(text, 'cyrillic', 'latin1995');
  const toCyrillic = (text: string) => convert(text, 'latin1995', 'cyrillic');

  test.each`
    cyrillic               | latin
    ${'мавқеи'}            | ${'mavqeyi'}
    ${'мавқеини'}          | ${'mavqeyini'}
    ${'мавқеининг'}        | ${'mavqeyining'}
    ${'мавқеига'}          | ${'mavqeyiga'}
    ${'мавқеида'}          | ${'mavqeyida'}
    ${'мавқеидан'}         | ${'mavqeyidan'}
    ${'мавқеидаги'}        | ${'mavqeyidagi'}
    ${'мавқеидир'}         | ${'mavqeyidir'}
    ${'мавқеим'}           | ${'mavqeyim'}
    ${'мавқеимиз'}         | ${'mavqeyimiz'}
    ${'мавқеингизни'}      | ${'mavqeyingizni'}
    ${'жамиятдаги мавқеи'} | ${'jamiyatdagi mavqeyi'}
    ${'толеи баланд'}      | ${'toleyi baland'}
    ${'мавзеида'}          | ${'mavzeyida'}
    ${'тобеидан'}          | ${'tobeyidan'}
  `('after е: $cyrillic ⇄ $latin', ({ cyrillic, latin }) => {
    expect(toLatin(cyrillic)).toBe(latin);
    expect(toCyrillic(latin)).toBe(cyrillic);
  });

  test.each`
    cyrillic       | latin            | back
    ${'парвои'}    | ${'parvoyi'}     | ${'парвойи'}
    ${'авзои'}     | ${'avzoyi'}      | ${'авзойи'}
    ${'обрўи'}     | ${'obroʻyi'}     | ${'обрўйи'}
    ${'обрўини'}   | ${'obroʻyini'}   | ${'обрўйини'}
    ${'парвоим'}   | ${'parvoyim'}    | ${'парвойим'}
    ${'обрўингиз'} | ${'obroʻyingiz'} | ${'обрўйингиз'}
  `(
    'after о and ў Cyrillic also writes -и: $cyrillic → $latin → $back',
    ({ cyrillic, latin, back }) => {
      expect(toLatin(cyrillic)).toBe(latin);
      expect(toLatin(back)).toBe(latin);
      // Back to -йи, as the books mostly write it: парвойи, обрўйи
      expect(toCyrillic(latin)).toBe(back);
    },
  );

  test.each`
    cyrillic      | latin
    ${'парвойи'}  | ${'parvoyi'}
    ${'авзойи'}   | ${'avzoyi'}
    ${'обрўйим'}  | ${'obroʻyim'}
    ${'музейи'}   | ${'muzeyi'}
    ${'музейини'} | ${'muzeyini'}
    ${'бобоси'}   | ${'bobosi'}
    ${'орзуси'}   | ${'orzusi'}
    ${'худоси'}   | ${'xudosi'}
    ${'мавзуси'}  | ${'mavzusi'}
    ${'манбаи'}   | ${'manbai'}
    ${'доим'}     | ${'doim'}
    ${'доимий'}   | ${'doimiy'}
    ${'қоида'}    | ${'qoida'}
    ${'беихтиёр'} | ${'beixtiyor'}
    ${'беимон'}   | ${'beimon'}
    ${'атеизм'}   | ${'ateizm'}
    ${'кофеин'}   | ${'kofein'}
    ${'кофеинга'} | ${'kofeinga'}
    ${'кейин'}    | ${'keyin'}
    ${'дейишди'}  | ${'deyishdi'}
  `('other words, as before: $cyrillic ⇄ $latin', ({ cyrillic, latin }) => {
    expect(toLatin(cyrillic)).toBe(latin);
    expect(toCyrillic(latin)).toBe(cyrillic);
  });

  test('Latin without the y', () => {
    expect(toCyrillic('mavqei')).toBe('мавқеи');
    expect(toCyrillic('mavqeini')).toBe('мавқеини');
  });

  test('case', () => {
    expect(toLatin('МАВҚЕИ')).toBe('MAVQEYI');
    expect(toLatin('МАВҚЕИНИ')).toBe('MAVQEYINI');
    expect(toLatin('Мавқеи')).toBe('Mavqeyi');
    expect(toLatin('ПАРВОИ')).toBe('PARVOYI');
    expect(toLatin('Обрўи')).toBe('Obroʻyi');
    expect(toCyrillic('MAVQEYI')).toBe('МАВҚЕИ');
    expect(toCyrillic('MAVQEYINI')).toBe('МАВҚЕИНИ');
    expect(toCyrillic('Mavqeyi')).toBe('Мавқеи');
  });

  test('every direction', () => {
    expect(convert('мавқеи, обрўи', 'cyrillic', 'latin2026')).toBe(
      'mavqeyi, obröyi',
    );
    expect(convert('mavqeyi, obröyi', 'latin2026', 'cyrillic')).toBe(
      'мавқеи, обрўйи',
    );
    expect(convert('mavqeyi', 'latin1995', 'latin2026')).toBe('mavqeyi');
    expect(convert('mavqeyi', 'latin2026', 'latin1995')).toBe('mavqeyi');
    expect(
      convert('Жамиятдаги мавқеи, va mavqeyini', 'auto', 'latin1995'),
    ).toBe('Jamiyatdagi mavqeyi, va mavqeyini');
    expect(convert('Жамиятдаги мавқеи, va mavqeyini', 'auto', 'cyrillic')).toBe(
      'Жамиятдаги мавқеи, ва мавқеини',
    );
    expect(convert('мавқеи, mavqeyi', 'auto', 'latin2026')).toBe(
      'mavqeyi, mavqeyi',
    );
  });

  const texts: Array<[string, Direction]> = [
    ['Унинг жамиятдаги мавқеи, обрўи.', { from: 'cyrillic', to: 'latin1995' }],
    [
      "Uning jamiyatdagi mavqeyi, obro'yi.",
      { from: 'latin1995', to: 'cyrillic' },
    ],
  ];

  test.each(texts)('%s in pieces', (text, direction) => {
    const whole = transliterator.transliterate(text, direction);

    for (let cut = 0; cut <= text.length; cut++) {
      const parts = [text.slice(0, cut), text.slice(cut)];

      expect(transliterator.transliterateParts(parts, direction).join('')).toBe(
        whole,
      );
    }
  });

  test('a word split between pieces', () => {
    expect(
      transliterator.transliterateParts(['мавқ', 'еини'], {
        from: 'cyrillic',
        to: 'latin1995',
      }),
    ).toEqual(['mavq', 'eyini']);
    expect(
      transliterator.transliterateParts(['mavqe', 'yini'], {
        from: 'latin1995',
        to: 'cyrillic',
      }),
    ).toEqual(['мавқе', 'ини']);
  });
});
