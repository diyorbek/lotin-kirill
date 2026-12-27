import { readFileSync } from 'node:fs';
import { createTransliterator, type Direction } from '../src';
import { exceptions } from '../src/exceptions';

const transliterator = createTransliterator();
const withExceptions = createTransliterator({ exceptions });

const toLatin: Direction = { from: 'cyrillic', to: 'latin1995' };
const toCyrillic: Direction = { from: 'latin1995', to: 'cyrillic' };

/** The words reported in a text: source → result | alternatives */
const report = (text: string, direction: Direction, by = transliterator) =>
  by
    .analyze(text, direction)
    .ambiguities.map(
      ({ source, result, alternatives }) =>
        `${source} → ${[result, ...alternatives].join(' | ')}`,
    );

const readFixture = (name: string) =>
  readFileSync(`${__dirname}/fixtures/${name}.txt`, 'utf8');

describe('analyze', () => {
  test('gives the text and the words with two readings', () => {
    expect(transliterator.analyze('Kecha qora tush oldim', toCyrillic)).toEqual(
      {
        text: 'Кеча қора туш олдим',
        ambiguities: [
          {
            source: 'tush',
            sourceIndex: 11,
            result: 'туш',
            resultIndex: 10,
            alternatives: ['тушь'],
          },
        ],
      },
    );
  });

  test('the places are right when the text before them changes its length', () => {
    const source = 'Шошиб чиқди. Ёмғир ёққан экан. Туну кун ёғди.';
    const { text, ambiguities } = transliterator.analyze(source, toLatin);

    expect(text).toBe('Shoshib chiqdi. Yomgʻir yoqqan ekan. Tun-u kun yogʻdi.');
    expect(ambiguities.map(({ result }) => result)).toEqual([
      'yoqqan',
      'Tun-u',
    ]);

    for (const ambiguity of ambiguities) {
      expect(source.indexOf(ambiguity.source)).toBe(ambiguity.sourceIndex);
      expect(text.indexOf(ambiguity.result)).toBe(ambiguity.resultIndex);
    }
  });

  test('a text without such words, and an empty one', () => {
    expect(transliterator.analyze('Салом, дунё!', toLatin)).toEqual({
      text: 'Salom, dunyo!',
      ambiguities: [],
    });
    expect(transliterator.analyze('', toLatin)).toEqual({
      text: '',
      ambiguities: [],
    });
  });

  test('an unknown alphabet is an error, as in transliterate', () => {
    expect(() =>
      transliterator.analyze('Salom', {
        from: 'latin' as 'auto',
        to: 'cyrillic',
      }),
    ).toThrow('Unknown alphabet: latin');
  });

  test.each`
    fixture               | direction
    ${'latinText'}        | ${toCyrillic}
    ${'latinLongText'}    | ${toCyrillic}
    ${'cyrillicText'}     | ${toLatin}
    ${'cyrillicLongText'} | ${toLatin}
  `('$fixture: the text of transliterate', ({ fixture, direction }) => {
    const text = readFixture(fixture);

    expect(withExceptions.analyze(text, direction).text).toBe(
      withExceptions.transliterate(text, direction),
    );
  });
});

describe('Words with two readings', () => {
  test.each`
    latin             | expected
    ${'tush'}         | ${'tush → туш | тушь'}
    ${'TUSH'}         | ${'TUSH → ТУШ | ТУШЬ'}
    ${'tol'}          | ${'tol → тол | толь'}
    ${'Yod'}          | ${'Yod → Ёд | Йод'}
    ${'yodni'}        | ${'yodni → ёдни | йодни'}
    ${'yodli'}        | ${'yodli → ёдли | йодли'}
    ${'tush-kechasi'} | ${'tush-kechasi → туш-кечаси | тушь-кечаси'}
  `('to Cyrillic: $latin', ({ latin, expected }) => {
    expect(report(latin, toCyrillic)).toEqual([expected]);
    expect(report(latin, toCyrillic, withExceptions)).toEqual([expected]);
  });

  test.each`
    latin                 | expected
    ${'I. Kirish'}        | ${['I → И | I']}
    ${'I. Karimov keldi'} | ${['I → И | I']}
    ${'Reja\nV. Xulosa'}  | ${['V → В | V']}
    ${'X. Yer. Osmon'}    | ${['X → Х | X']}
    ${'I. Bob. Tush'}     | ${['I → И | I', 'Tush → Туш | Тушь']}
    ${'V. I. Lenin'}      | ${[]}
    ${'I. Sh. Hamidiy'}   | ${[]}
    ${'I. Oʻ. Hamidiy'}   | ${[]}
    ${'Shoir I. Karimov'} | ${[]}
    ${'D. Aliyev'}        | ${[]}
    ${'I. bob'}           | ${[]}
    ${'IV. Bob'}          | ${[]}
  `('a heading or an initial: $latin', ({ latin, expected }) => {
    expect(report(latin, toCyrillic)).toEqual(expected);
    expect(report(latin, { from: 'auto', to: 'cyrillic' })).toEqual(expected);
  });

  test.each`
    latin                           | expected
    ${'madrasa-yu masjid'}          | ${['madrasa-yu → мадраса-ю | мадрасаю']}
    ${'kelsa-yu koʻrmasa'}          | ${['kelsa-yu → келса-ю | келсаю']}
    ${'KELSA-YU KOʻRMASA'}          | ${['KELSA-YU → КЕЛСА-Ю | КЕЛСАЮ']}
    ${'kelsa-yu, koʻrmasa'}         | ${[]}
    ${'katta-yu kichik'}            | ${[]}
    ${'kelsam-u koʻrmasam'}         | ${[]}
    ${'keldi-yu koʻrmadi'}          | ${[]}
    ${'https://kun.uz/asosa-yu va'} | ${[]}
  `('-yu after a word in -sa: $latin', ({ latin, expected }) => {
    expect(report(latin, toCyrillic)).toEqual(expected);
    expect(report(latin, toCyrillic, withExceptions)).toEqual(expected);
  });

  test.each`
    cyrillic       | expected
    ${'ёққан'}     | ${'ёққан → yoqqan | yogʻgan'}
    ${'Йиққанлар'} | ${'Йиққанлар → Yiqqanlar | Yigʻganlar'}
    ${'сиққунча'}  | ${'сиққунча → siqquncha | sigʻguncha'}
    ${'оққач'}     | ${'оққач → oqqach | ogʻgach'}
    ${'соққудек'}  | ${'соққудек → soqqudek | sogʻgudek'}
  `('from Cyrillic: $cyrillic', ({ cyrillic, expected }) => {
    expect(report(cyrillic, toLatin)).toEqual([expected]);
    expect(report(cyrillic, toLatin, withExceptions)).toEqual([expected]);
  });

  test.each`
    cyrillic                      | expected
    ${'Могадишу шаҳри'}           | ${'Могадишу → Mogadish-u | Mogadishu'}
    ${'Туну кун ишлади'}          | ${'Туну → Tun-u | Tunu'}
    ${'Каттаю кичик келди'}       | ${'Каттаю → Katta-yu | Kattayu'}
    ${'Карнаю сурнай'}            | ${'Карнаю → Karnay-u | Karnayu'}
    ${'Келди. Туну кун ишлади'}   | ${'Туну → Tun-u | Tunu'}
    ${'«Туну кун ишлади»'}        | ${'Туну → Tun-u | Tunu'}
    ${'Фарҳоду Ширин'}            | ${'Фарҳоду → Farhodu | Farhod-u'}
    ${'Криштиану Роналду келди'}  | ${'Криштиану → Krishtianu | Krishtian-u'}
    ${'— Асаду Маҳмуд, — деди у'} | ${'Асаду → Asadu | Asad-u'}
  `('at the start of a sentence: $cyrillic', ({ cyrillic, expected }) => {
    expect(report(cyrillic, toLatin)).toEqual([expected]);
  });

  test.each`
    text                               | direction
    ${'tushim tolga yodgor yodgorlik'} | ${toCyrillic}
    ${'sen-u men, dedim-u ketdim'}     | ${toCyrillic}
    ${'ёққа оққуш эккан теккан'}       | ${toLatin}
    ${'сену мен туну кун ишладик'}     | ${toLatin}
    ${'пойтахти Могадишу катта'}       | ${toLatin}
    ${'У Фарҳоду Ширинни ўқиди'}       | ${toLatin}
    ${'Орзу қилди. Туну. Ўзи кўрди'}   | ${toLatin}
    ${'Между прочим, это и всё'}       | ${toLatin}
  `('one reading, or none in doubt: $text', ({ text, direction }) => {
    expect(report(text, direction)).toEqual([]);
  });

  test('through latin1995, and with the alphabet detected', () => {
    expect(report('tuş', { from: 'latin2026', to: 'cyrillic' })).toEqual([
      'tuş → туш | тушь',
    ]);
    expect(report('Чўлу ёққан', { from: 'cyrillic', to: 'latin2026' })).toEqual(
      ['Чўлу → Çöl-u | Çölu', 'ёққан → yoqqan | yoğgan'],
    );
    expect(
      report('Qora tuş oldim\nQora tush oldim', {
        from: 'auto',
        to: 'cyrillic',
      }),
    ).toEqual(['tuş → туш | тушь', 'tush → туш | тушь']);
    expect(report('Ёмғир ёққан', { from: 'auto', to: 'latin1995' })).toEqual([
      'ёққан → yoqqan | yogʻgan',
    ]);
    expect(
      report('I. Şarq\nV. Ş. Hamidiy\nmadrasa-yu maçit', {
        from: 'latin2026',
        to: 'cyrillic',
      }),
    ).toEqual(['I → И | I', 'madrasa-yu → мадраса-ю | мадрасаю']);
  });

  test('between the two Latin alphabets nothing is in doubt', () => {
    const text = 'I. Tush tol yod, madrasa-yu masjid';

    expect(report(text, { from: 'latin1995', to: 'latin2026' })).toEqual([]);
    expect(report(text, { from: 'latin1995', to: 'latin1995' })).toEqual([]);
  });

  test('an exception settles the word, also one added later', () => {
    const settled = createTransliterator({
      exceptions: [
        { latin1995: 'Mogadishu', cyrillic: 'Могадишу' },
        { latin1995: 'Farhod-u', cyrillic: 'Фарҳоду' },
      ],
    });
    const text = 'Могадишу шаҳри. Фарҳоду Ширин. Ёмғир ёққан.';

    expect(report(text, toLatin, settled)).toEqual([
      'ёққан → yoqqan | yogʻgan',
    ]);

    settled.addExceptions([{ latin1995: 'yogʻgan', cyrillic: 'ёққан' }]);

    expect(settled.analyze(text, toLatin)).toEqual({
      text: 'Mogadishu shahri. Farhod-u Shirin. Yomgʻir yogʻgan.',
      ambiguities: [],
    });

    settled.clearExceptions();

    expect(report(text, toLatin, settled)).toHaveLength(3);
  });
});
