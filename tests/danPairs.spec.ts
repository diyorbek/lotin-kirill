import { createTransliterator, type Direction } from '../src';
import { exceptions } from '../src/exceptions';

const transliterator = createTransliterator();
const withExceptions = createTransliterator({ exceptions });

const cyrillicToLatin: Direction = { from: 'cyrillic', to: 'latin1995' };
const latinToCyrillic: Direction = { from: 'latin1995', to: 'cyrillic' };

const toLatin = (text: string) =>
  transliterator.transliterate(text, cyrillicToLatin);
const toCyrillic = (text: string) =>
  transliterator.transliterate(text, latinToCyrillic);

describe('Pairs with -dan', () => {
  test.each`
    cyrillic              | latin
    ${'тўғридан-тўғри'}   | ${'toʻgʻridan toʻgʻri'}
    ${'янгидан-янги'}     | ${'yangidan yangi'}
    ${'текиндан-текин'}   | ${'tekindan tekin'}
    ${'кўпдан-кўп'}       | ${'koʻpdan koʻp'}
    ${'йилдан-йилга'}     | ${'yildan yilga'}
    ${'кундан-кунга'}     | ${'kundan kunga'}
    ${'бекордан-бекорга'} | ${'bekordan bekorga'}
  `('$cyrillic ⇄ $latin', ({ cyrillic, latin }) => {
    for (const instance of [transliterator, withExceptions]) {
      expect(instance.transliterate(cyrillic, cyrillicToLatin)).toBe(latin);
      expect(instance.transliterate(latin, latinToCyrillic)).toBe(cyrillic);
    }
  });

  test.each`
    cyrillic                           | latin
    ${'ўзидан-ўзи'}                    | ${'oʻzidan oʻzi'}
    ${'бирдан-бир йўли'}               | ${'birdan bir yoʻli'}
    ${'мингдан-минг'}                  | ${'mingdan ming'}
    ${'каттадан-катта'}                | ${'kattadan katta'}
    ${'томдан-томга'}                  | ${'tomdan tomga'}
    ${'дарсдан-дарсга'}                | ${'darsdan darsga'}
    ${'синфдан-синфга'}                | ${'sinfdan sinfga'}
    ${'фаслдан-фаслга'}                | ${'fasldan faslga'}
    ${'қулоқдан-қулоққа'}              | ${'quloqdan quloqqa'}
    ${'тиллардан-тилларга'}            | ${'tillardan tillarga'}
    ${'эшикдан-эшикка'}                | ${'eshikdan eshikka'}
    ${'қишлоқдан-қишлоққа'}            | ${'qishloqdan qishloqqa'}
    ${'Тўғридан-тўғри'}                | ${'Toʻgʻridan toʻgʻri'}
    ${'ТЎҒРИДАН-ТЎҒРИ'}                | ${'TOʻGʻRIDAN TOʻGʻRI'}
    ${'Нархлар йилдан-йилга ошди.'}    | ${'Narxlar yildan yilga oshdi.'}
    ${'(кундан-кунга), кўпдан-кўп!'}   | ${'(kundan kunga), koʻpdan koʻp!'}
    ${'«Тўғридан-тўғри»'}              | ${'«Toʻgʻridan toʻgʻri»'}
    ${'ундан-бундан'}                  | ${'undan-bundan'}
    ${'оздан-кўпдан'}                  | ${'ozdan-koʻpdan'}
    ${'аста-секин'}                    | ${'asta-sekin'}
    ${'ундан бундан'}                  | ${'undan bundan'}
    ${'кундан кунлар'}                 | ${'kundan kunlar'}
    ${'Ватан ва халқ'}                 | ${'Vatan va xalq'}
    ${'Гапдан гап чиқди'}              | ${'Gapdan gap chiqdi'}
    ${'соат ўндан ўн беш дақиқа ўтди'} | ${'soat oʻndan oʻn besh daqiqa oʻtdi'}
    ${'Қовурилган кўкдан кўк сомса'}   | ${'Qovurilgan koʻkdan koʻk somsa'}
    ${'ўзингдан ўзинг талаб қил'}      | ${'oʻzingdan oʻzing talab qil'}
  `('$cyrillic ⇄ $latin', ({ cyrillic, latin }) => {
    expect(toLatin(cyrillic)).toBe(latin);
    expect(toCyrillic(latin)).toBe(cyrillic);
  });

  test('a stem in ғ: боғ + га is боққа', () => {
    expect(toLatin('боғдан-боққа')).toBe('bogʻdan bogʻga');
    expect(toCyrillic('bogʻdan bogʻga')).toBe('боғдан-боққа');
    expect(toCyrillic('bogʻdan boqqa')).toBe('боғдан-боққа');
  });

  test('from Latin, a bare repeat is a pair only for the listed stems', () => {
    expect(toLatin('ўскандан-ўскан')).toBe('oʻskandan oʻskan');
    expect(toCyrillic('oʻskandan oʻskan')).toBe('ўскандан ўскан');
  });

  test('a pair written the other way', () => {
    expect(toLatin('тўғридан тўғри')).toBe('toʻgʻridan toʻgʻri');
    expect(toCyrillic('toʻgʻridan-toʻgʻri')).toBe('тўғридан-тўғри');
    expect(toCyrillic("to'g'ridan to'g'ri")).toBe('тўғридан-тўғри');
    expect(toCyrillic('to‘g‘ridan to‘g‘ri')).toBe('тўғридан-тўғри');
    expect(toCyrillic('kundan\u00a0kunga')).toBe('кундан-кунга');
  });

  test('with the other rules across words', () => {
    expect(toLatin('сену мен кундан-кунга')).toBe('sen-u men kundan kunga');
    expect(toCyrillic('sen-u men kundan kunga')).toBe('сену мен кундан-кунга');
    expect(toLatin('1991 йилдан 1992 йилгача')).toBe(
      '1991-yildan 1992-yilgacha',
    );
  });

  test('a stem that is an exception', () => {
    expect(
      withExceptions.transliterate('лицейдан-лицейга', cyrillicToLatin),
    ).toBe('litseydan litseyga');
    expect(
      withExceptions.transliterate('litseydan litseyga', latinToCyrillic),
    ).toBe('лицейдан-лицейга');
  });

  test('a link next to a pair, or ending in its first word', () => {
    expect(toLatin('kun.uz кундан-кунга')).toBe('kun.uz kundan kunga');
    expect(toCyrillic('kun.uz kundan kunga')).toBe('kun.uz кундан-кунга');
    expect(toLatin('https://kun.uz/кундан-кунга')).toBe(
      'https://kun.uz/кундан-кунга',
    );
    expect(toCyrillic('https://kun.uz/kundan kunga')).toBe(
      'https://kun.uz/kundan кунга',
    );
  });

  test('a number or a username ending in the first word', () => {
    expect(toLatin('2-синфдан-синфга')).toBe('2-sinfdan-sinfga');
    expect(toCyrillic('2-sinfdan sinfga')).toBe('2-синфдан синфга');
    expect(toCyrillic('@kundan kunga')).toBe('@кундан кунга');
  });

  test('every direction', () => {
    expect(
      transliterator.transliterate('тўғридан-тўғри, йилдан-йилга', {
        from: 'cyrillic',
        to: 'latin2026',
      }),
    ).toBe('töğridan töğri, yildan yilga');
    expect(
      transliterator.transliterate('töğridan töğri, yildan yilga', {
        from: 'latin2026',
        to: 'cyrillic',
      }),
    ).toBe('тўғридан-тўғри, йилдан-йилга');
    expect(
      transliterator.transliterate('Bugun кундан-кунга, ertaga kundan kunga', {
        from: 'auto',
        to: 'latin1995',
      }),
    ).toBe('Bugun kundan kunga, ertaga kundan kunga');
    expect(
      transliterator.transliterate('Bugun кундан-кунга, ertaga kundan kunga', {
        from: 'auto',
        to: 'cyrillic',
      }),
    ).toBe('Бугун кундан-кунга, эртага кундан-кунга');
  });

  test('a pair is not read across a line break', () => {
    expect(toLatin('тўғридан-\nтўғри')).toBe('toʻgʻridan-\ntoʻgʻri');
    expect(toCyrillic('toʻgʻridan\ntoʻgʻri')).toBe('тўғридан\nтўғри');
  });

  const texts: Array<[string, Direction]> = [
    [
      'Нархлар йилдан-йилга, кундан-кунга тўғридан-тўғри ошди.',
      cyrillicToLatin,
    ],
    [
      'Narxlar yildan yilga, kundan kunga toʻgʻridan toʻgʻri oshdi.',
      latinToCyrillic,
    ],
  ];

  // A line break before, after or in place of each space and hyphen
  test.each(texts)('%s line by line', (text, direction) => {
    const convert = (part: string) =>
      transliterator.transliterate(part, direction);
    const variants = [...text.matchAll(/[ -]/g)].flatMap(({ index }) => [
      `${text.slice(0, index)}\n${text.slice(index)}`,
      `${text.slice(0, index + 1)}\n${text.slice(index + 1)}`,
      `${text.slice(0, index)}\n${text.slice(index + 1)}`,
    ]);

    for (const variant of variants) {
      const byLines = variant.split('\n').map(convert).join('\n');

      expect(byLines).toBe(convert(variant));
    }
  });

  test.each(texts)('%s in pieces', (text, direction) => {
    const whole = transliterator.transliterate(text, direction);

    for (let cut = 0; cut <= text.length; cut++) {
      const parts = [text.slice(0, cut), text.slice(cut)];

      expect(transliterator.transliterateParts(parts, direction).join('')).toBe(
        whole,
      );
    }
  });

  test('a pair split between pieces', () => {
    expect(
      transliterator.transliterateParts(
        ['тўғридан', '-тўғри'],
        cyrillicToLatin,
      ),
    ).toEqual(['toʻgʻridan', ' toʻgʻri']);
    expect(
      transliterator.transliterateParts(
        ['тўғридан-', 'тўғри'],
        cyrillicToLatin,
      ),
    ).toEqual(['toʻgʻridan ', 'toʻgʻri']);
    expect(
      transliterator.transliterateParts(['kundan ', 'kunga'], latinToCyrillic),
    ).toEqual(['кундан-', 'кунга']);
    expect(
      transliterator.transliterateParts(['kundan', ' kunga'], latinToCyrillic),
    ).toEqual(['кундан', '-кунга']);
  });
});
