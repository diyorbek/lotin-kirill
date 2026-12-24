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
    'ssh://fayll.uz/shahar',
    'git://fayll.uz/shahar',
    'git+ssh://git@fayll.uz/shahar',
    'ssh://git@fayll.uz:22/shahar',
    'wss://fayll.uz/shahar',
    'file://fayll.uz/shahar',
    'git+https://fayll.uz/shahar',
    'https://ism:shahar@fayll.uz/shahar',
    'postgres://ism:shahar@fayll.uz/shahar',
    'tg://resolve?domain=shahar',
    'https://web.archive.org/web/https://fayll.uz/shahar',
    'https://t.me/share?url=https://fayll.uz/shahar&text=shahar',
    'https://fayll.uz/#sftp://fayll.uz/shahar',
    'mailto:info@fayll.uz',
    'mailto:info@fayll.uz?subject=shahar',
    'mailto:info@fayll.uz?cc=shahar@fayll.uz&subject=shahar',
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

  // By itself, anchorme finds many of these links without their scheme
  test.each`
    text                                       | from           | to             | expected
    ${'1.https://kun.uz/news'}                 | ${'latin1995'} | ${'cyrillic'}  | ${'1.https://kun.uz/news'}
    ${'2.http://kun.uz/news'}                  | ${'latin1995'} | ${'cyrillic'}  | ${'2.http://kun.uz/news'}
    ${'1.ftp://kun.uz'}                        | ${'latin1995'} | ${'cyrillic'}  | ${'1.ftp://kun.uz'}
    ${'1.sftp://kun.uz'}                       | ${'latin1995'} | ${'cyrillic'}  | ${'1.sftp://kun.uz'}
    ${'1.HTTPS://KUN.UZ'}                      | ${'latin1995'} | ${'cyrillic'}  | ${'1.HTTPS://KUN.UZ'}
    ${'1.https://www.kun.uz'}                  | ${'latin1995'} | ${'cyrillic'}  | ${'1.https://www.kun.uz'}
    ${'1https://kun.uz'}                       | ${'latin1995'} | ${'cyrillic'}  | ${'1https://kun.uz'}
    ${'matnhttps://kun.uz'}                    | ${'latin1995'} | ${'cyrillic'}  | ${'matnhttps://kun.uz'}
    ${'matn.https://kun.uz/news'}              | ${'latin1995'} | ${'cyrillic'}  | ${'матн.https://kun.uz/news'}
    ${'matn.https://kun.uz/news'}              | ${'latin2026'} | ${'cyrillic'}  | ${'матн.https://kun.uz/news'}
    ${'shahar.https://kun.uz/shahar'}          | ${'latin1995'} | ${'latin2026'} | ${'şahar.https://kun.uz/shahar'}
    ${'матн.https://kun.uz/news'}              | ${'cyrillic'}  | ${'latin1995'} | ${'matn.https://kun.uz/news'}
    ${"1.https://kun.uz'da"}                   | ${'latin1995'} | ${'cyrillic'}  | ${"1.https://kun.uz'да"}
    ${'1.https://kun.uz,2.ftp://bir.uz'}       | ${'latin1995'} | ${'cyrillic'}  | ${'1.https://kun.uz,2.ftp://bir.uz'}
    ${'1. https://kun.uz/news'}                | ${'latin1995'} | ${'cyrillic'}  | ${'1. https://kun.uz/news'}
    ${'(https://kun.uz/news)'}                 | ${'latin1995'} | ${'cyrillic'}  | ${'(https://kun.uz/news)'}
    ${'1)https://kun.uz/news'}                 | ${'latin1995'} | ${'cyrillic'}  | ${'1)https://kun.uz/news'}
    ${'1.www.kun.uz'}                          | ${'latin1995'} | ${'cyrillic'}  | ${'1.www.kun.uz'}
    ${'Manba:https://kun.uz/news'}             | ${'latin1995'} | ${'cyrillic'}  | ${'Манба:https://kun.uz/news'}
    ${'1.ssh://kun.uz'}                        | ${'latin1995'} | ${'cyrillic'}  | ${'1.ssh://kun.uz'}
    ${'matn.wss://kun.uz/chat'}                | ${'latin1995'} | ${'cyrillic'}  | ${'матн.wss://kun.uz/chat'}
    ${'1.mailto:info@kun.uz'}                  | ${'latin1995'} | ${'cyrillic'}  | ${'1.mailto:info@kun.uz'}
    ${'matn.mailto:info@kun.uz'}               | ${'latin1995'} | ${'cyrillic'}  | ${'матн.mailto:info@kun.uz'}
    ${'matn:mailto:info@kun.uz?subject=salom'} | ${'latin1995'} | ${'cyrillic'}  | ${'матн:mailto:info@kun.uz?subject=salom'}
    ${'kun.uz.https://daryo.uz'}               | ${'latin1995'} | ${'cyrillic'}  | ${'kun.uz.https://daryo.uz'}
    ${'1.https://ism:shahar@kun.uz/shahar'}    | ${'latin1995'} | ${'cyrillic'}  | ${'1.https://ism:shahar@kun.uz/shahar'}
    ${'matn.tg://resolve?domain=shahar'}       | ${'latin1995'} | ${'cyrillic'}  | ${'матн.tg://resolve?domain=shahar'}
    ${"ssh://kun.uz'da"}                       | ${'latin1995'} | ${'cyrillic'}  | ${"ssh://kun.uz'да"}
    ${"matnhttps://kun.uz'da"}                 | ${'latin1995'} | ${'cyrillic'}  | ${"matnhttps://kun.uz'да"}
    ${'Manba://kun.uz'}                        | ${'latin1995'} | ${'cyrillic'}  | ${'Manba://kun.uz'}
    ${'matn://matn'}                           | ${'latin1995'} | ${'cyrillic'}  | ${'matn://matn'}
    ${"mailto:info@kun.uz'da"}                 | ${'latin1995'} | ${'cyrillic'}  | ${"mailto:info@kun.uz'да"}
    ${'mailto:info@kun.uz,matn'}               | ${'latin1995'} | ${'cyrillic'}  | ${'mailto:info@kun.uz,матн'}
    ${"https://ism@kun.uz'da"}                 | ${'latin1995'} | ${'cyrillic'}  | ${"https://ism@kun.uz'да"}
    ${'Tel:+998901234567'}                     | ${'latin1995'} | ${'cyrillic'}  | ${'Тел:+998901234567'}
    ${'info@kun.uz/shahar'}                    | ${'latin1995'} | ${'cyrillic'}  | ${'info@kun.uz/шаҳар'}
  `(
    'a link keeps its scheme: $text, $from → $to',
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

  // Rules across words (dates, the linking -u, -dan pairs) leave links alone
  test.each([
    'https://kun.uz/2026-yil',
    'https://kun.uz/2026-yil-haqida',
    'kun.uz/25-mart',
    '(https://kun.uz/2026-yil)',
    'kun.uz/25-mart,',
    '25-mart@kun.uz',
    'https://t.me/sen-u',
    'https://kun.uz/сену',
    'https://kun.uz/каттаю',
    'kun.uz/тою',
    'https://kun.uz/kundan-kunga',
    'https://kun.uz/кундан-кунга',
    'kun.uz/боғдан-боққа',
  ])('%s stays as it is, alone and before a word', (link) => {
    for (const withList of [
      transliterator,
      createTransliterator({ exceptions }),
    ]) {
      for (const [from, to] of ALL_DIRECTIONS) {
        const word = from === 'cyrillic' ? 'бор' : 'bor';
        const expected = to === 'cyrillic' ? 'бор' : 'bor';

        expect(withList.transliterate(link, { from, to })).toBe(link);
        expect(withList.transliterate(`${link} ${word}`, { from, to })).toBe(
          `${link} ${expected}`,
        );
      }
    }
  });

  // The link gives one side of the match, so the text next to it is none
  test.each`
    text                              | from           | to             | expected
    ${'https://kun.uz/2026 йил'}      | ${'cyrillic'}  | ${'latin1995'} | ${'https://kun.uz/2026 yil'}
    ${'kun.uz/25 март'}               | ${'cyrillic'}  | ${'latin2026'} | ${'kun.uz/25 mart'}
    ${'https://kun.uz/kundan kunga'}  | ${'latin1995'} | ${'cyrillic'}  | ${'https://kun.uz/kundan кунга'}
    ${'kundan kunga.uz'}              | ${'latin1995'} | ${'cyrillic'}  | ${'кундан kunga.uz'}
    ${'yildan yil.uz'}                | ${'latin2026'} | ${'cyrillic'}  | ${'йилдан yil.uz'}
    ${'Sayt:kun.uz/25-mart, 25-mart'} | ${'latin1995'} | ${'cyrillic'}  | ${'Сайт:kun.uz/25-mart, 25 март'}
    ${'kun.uz 25-mart'}               | ${'latin2026'} | ${'cyrillic'}  | ${'kun.uz 25 март'}
    ${'kun.uz 25 март kun.uz'}        | ${'cyrillic'}  | ${'latin1995'} | ${'kun.uz 25-mart kun.uz'}
    ${'kun.uz сену мен'}              | ${'cyrillic'}  | ${'latin2026'} | ${'kun.uz sen-u men'}
    ${'kun.uz кундан-кунга kun.uz'}   | ${'cyrillic'}  | ${'latin2026'} | ${'kun.uz kundan kunga kun.uz'}
  `(
    'a rule across words next to a link: $text, $from → $to',
    ({ text, from, to, expected }) => {
      for (const withList of [
        transliterator,
        createTransliterator({ exceptions }),
      ]) {
        expect(withList.transliterate(text, { from, to })).toBe(expected);
      }
    },
  );

  test('a date in a link, given in pieces', () => {
    expect(
      transliterator.transliterateParts(
        ['25-', 'mart: kun.uz/25', '-', 'mart', ' 2026-', 'yil'],
        { from: 'latin1995', to: 'cyrillic' },
      ),
    ).toEqual(['25 ', 'март: kun.uz/25', '-', 'mart', ' 2026 ', 'йил']);
    expect(
      transliterator.transliterateParts(
        ['kun.uz/20', '26 ', 'йил 25 ', 'март'],
        {
          from: 'cyrillic',
          to: 'latin2026',
        },
      ),
    ).toEqual(['kun.uz/20', '26 ', 'yil 25-', 'mart']);
  });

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
