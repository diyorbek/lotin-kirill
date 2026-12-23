import { type Alphabet, createTransliterator } from '../src';
import { exceptions } from '../src/exceptions';

const transliterator = createTransliterator();

const ALL_DIRECTIONS: Array<[from: Alphabet, to: Alphabet]> = [
  ['latin1995', 'cyrillic'],
  ['latin1995', 'latin2026'],
  ['latin2026', 'latin1995'],
  ['latin2026', 'cyrillic'],
  ['cyrillic', 'latin1995'],
  ['cyrillic', 'latin2026'],
];

describe('Links', () => {
  // anchorme finds a link in part of these words: A.Mo, B.To, J.Jo (.mo, .to, .jo are top-level domains)
  test.each`
    text                 | from           | to             | expected
    ${'J.Joʻrayev'}      | ${'latin1995'} | ${'cyrillic'}  | ${'Ж.Жўраев'}
    ${'B.Toʻychiyev'}    | ${'latin1995'} | ${'cyrillic'}  | ${'Б.Тўйчиев'}
    ${'ishladi.Toʻgʻri'} | ${'latin1995'} | ${'cyrillic'}  | ${'ишлади.Тўғри'}
    ${'keldi.Boʻlim'}    | ${'latin1995'} | ${'cyrillic'}  | ${'келди.Бўлим'}
    ${'A.Moʻminjon'}     | ${'latin1995'} | ${'latin2026'} | ${'A.Möminjon'}
    ${'А.Мўминжон'}      | ${'cyrillic'}  | ${'latin2026'} | ${'A.Möminjon'}
    ${'A.Möminjon'}      | ${'latin2026'} | ${'cyrillic'}  | ${'А.Мўминжон'}
    ${"(J.Jo'rayev)."}   | ${'latin1995'} | ${'cyrillic'}  | ${'(Ж.Жўраев).'}
    ${"A.MO'MINJON"}     | ${'latin1995'} | ${'cyrillic'}  | ${'А.МЎМИНЖОН'}
    ${'ishladi.toʻgʻri'} | ${'latin1995'} | ${'cyrillic'}  | ${'ишлади.тўғри'}
    ${"A.Ma'ruf"}        | ${'latin1995'} | ${'cyrillic'}  | ${'А.Маъруф'}
    ${"keldi.Ba'zi"}     | ${'latin1995'} | ${'cyrillic'}  | ${'келди.Баъзи'}
    ${'Oʻzbekiston.uz'}  | ${'latin1995'} | ${'cyrillic'}  | ${'Ўзбекистон.уз'}
    ${'A. Moʻminjon'}    | ${'latin1995'} | ${'latin2026'} | ${'A. Möminjon'}
    ${'M.Shahar'}        | ${'latin1995'} | ${'cyrillic'}  | ${'М.Шаҳар'}
    ${'koʻp.Oʻzbek'}     | ${'latin1995'} | ${'cyrillic'}  | ${'кўп.Ўзбек'}
    ${'A.Gʻofurov'}      | ${'latin1995'} | ${'cyrillic'}  | ${'А.Ғофуров'}
  `(
    'a word with a dot is not a link: $text, $from → $to',
    ({ text, from, to, expected }) => {
      expect(transliterator.transliterate(text, { from, to })).toBe(expected);
    },
  );

  test.each([
    'https://fayll.uz/shahar',
    'https://fayll.uz/shahar?q=bir&b=ikki#bosh',
    'https://uz.wikipedia.org/wiki/Oʻzbekiston',
    'fayll.uz',
    'info@fayll.uz',
    'fayll.uz,kun.uz',
  ])('%s stays as it is, also with punctuation around it', (link) => {
    const tokens = [
      link,
      `(${link})`,
      `[${link}].`,
      `«${link}»`,
      `“${link}”`,
      `"${link}"`,
      `${link}.`,
      `${link},`,
      `${link};`,
    ];

    for (const [from, to] of ALL_DIRECTIONS) {
      for (const token of tokens) {
        expect(transliterator.transliterate(token, { from, to })).toBe(token);
      }
    }
  });

  // Only the link stays: the words joined to it are transliterated
  test.each`
    text                        | from           | to             | expected
    ${'Sayt:fayll.uz'}          | ${'latin1995'} | ${'cyrillic'}  | ${'Сайт:fayll.uz'}
    ${'manzil:info@fayll.uz'}   | ${'latin1995'} | ${'cyrillic'}  | ${'манзил:info@fayll.uz'}
    ${"Kun.uz'da"}              | ${'latin1995'} | ${'cyrillic'}  | ${"Kun.uz'да"}
    ${'Kun.uz-da'}              | ${'latin1995'} | ${'cyrillic'}  | ${'Kun.uz-да'}
    ${'Kun.uz’ning'}            | ${'latin1995'} | ${'cyrillic'}  | ${'Kun.uz’нинг'}
    ${"https://kun.uz'da"}      | ${'latin1995'} | ${'cyrillic'}  | ${"https://kun.uz'да"}
    ${"Wikipedia.org'da"}       | ${'latin1995'} | ${'cyrillic'}  | ${"Wikipedia.org'да"}
    ${"Sayt:'fayll.uz'"}        | ${'latin1995'} | ${'cyrillic'}  | ${"Сайт:'fayll.uz'"}
    ${"Kun.uz'да"}              | ${'cyrillic'}  | ${'latin1995'} | ${"Kun.uz'da"}
    ${'Shahar:fayll.uz/shahar'} | ${'latin1995'} | ${'latin2026'} | ${'Şahar:fayll.uz/shahar'}
    ${'Şahar:fayll.uz/shahar'}  | ${'latin2026'} | ${'cyrillic'}  | ${'Шаҳар:fayll.uz/shahar'}
    ${'Шаҳар:fayll.uz/shahar'}  | ${'cyrillic'}  | ${'latin2026'} | ${'Şahar:fayll.uz/shahar'}
  `(
    'a link joined to a word: $text, $from → $to',
    ({ text, from, to, expected }) => {
      expect(transliterator.transliterate(text, { from, to })).toBe(expected);
    },
  );

  test('a link joined to a word, given in pieces', () => {
    expect(
      transliterator.transliterateParts(['Shahar:fayll.uz/sha', 'har'], {
        from: 'latin1995',
        to: 'cyrillic',
      }),
    ).toEqual(['Шаҳар:fayll.uz/sha', 'har']);
    expect(
      transliterator.transliterateParts(["Kun.uz'", 'da', ' shahar'], {
        from: 'latin1995',
        to: 'latin2026',
      }),
    ).toEqual(["Kun.uz'", 'da', ' şahar']);
  });

  // The linking -u keeps its hyphen after a link, and a link after one stays as it is
  test.each`
    text                      | from           | to             | expected
    ${'kun.uz-u daryo.uz'}    | ${'latin1995'} | ${'cyrillic'}  | ${'kun.uz-у daryo.uz'}
    ${'kun.uz-у daryo.uz'}    | ${'cyrillic'}  | ${'latin1995'} | ${'kun.uz-u daryo.uz'}
    ${'Sayt:fayll.uz-u men'}  | ${'latin1995'} | ${'cyrillic'}  | ${'Сайт:fayll.uz-у мен'}
    ${'Sen-u kun.uz'}         | ${'latin1995'} | ${'cyrillic'}  | ${'Сену kun.uz'}
    ${'sen-u https://kun.uz'} | ${'latin1995'} | ${'cyrillic'}  | ${'сену https://kun.uz'}
    ${'Туну kun.uz'}          | ${'cyrillic'}  | ${'latin1995'} | ${'Tun-u kun.uz'}
    ${'ёру kun.uz'}           | ${'cyrillic'}  | ${'latin2026'} | ${'yor-u kun.uz'}
    ${'yor-u kun.uz'}         | ${'latin2026'} | ${'cyrillic'}  | ${'ёру kun.uz'}
  `(
    'a link and the linking -u: $text, $from → $to',
    ({ text, from, to, expected }) => {
      for (const withList of [
        transliterator,
        createTransliterator({ exceptions }),
      ]) {
        expect(withList.transliterate(text, { from, to })).toBe(expected);
      }
    },
  );

  test('a link in a sentence', () => {
    expect(
      transliterator.transliterate('Batafsil: https://fayll.uz/shahar.', {
        from: 'latin1995',
        to: 'cyrillic',
      }),
    ).toBe('Батафсил: https://fayll.uz/shahar.');
    expect(
      transliterator.transliterate('Batafsil (fayll.uz) shahar haqida.', {
        from: 'latin1995',
        to: 'latin2026',
      }),
    ).toBe('Batafsil (fayll.uz) şahar haqida.');
  });
});
