import { createTransliterator, type Direction } from '../src';
import { exceptions } from '../src/exceptions';
import { latin1995Cyrillic } from './helpers';

const t = latin1995Cyrillic();

describe('Linking -u, -yu', () => {
  test.each`
    cyrillic                       | latin
    ${'сену мен'}                  | ${'sen-u men'}
    ${'каттаю кичик'}              | ${'katta-yu kichik'}
    ${'кечаю кундуз'}              | ${'kecha-yu kunduz'}
    ${'туну кун'}                  | ${'tun-u kun'}
    ${'ору номус'}                 | ${'or-u nomus'}
    ${'ою кун'}                    | ${'oy-u kun'}
    ${'элу юрт'}                   | ${'el-u yurt'}
    ${'азму шижоат'}               | ${'azm-u shijoat'}
    ${'ёру дўст'}                  | ${'yor-u doʻst'}
    ${'боғу роғ'}                  | ${'bogʻ-u rogʻ'}
    ${'Фарҳоду Ширин'}             | ${'Farhod-u Shirin'}
    ${'Ҳасану Ҳусан'}              | ${'Hasan-u Husan'}
    ${'Яхшию ёмон, туну\u00a0кун'} | ${'Yaxshi-yu yomon, tun-u\u00a0kun'}
  `('$cyrillic ⇄ $latin', ({ cyrillic, latin }) => {
    expect(t.toLatin(cyrillic)).toBe(latin);
    expect(t.toCyrillic(latin)).toBe(cyrillic);
  });

  test.each`
    cyrillic           | latin
    ${'Ою кун'}        | ${'Oy-u kun'}
    ${'бою бадавлат'}  | ${'boy-u badavlat'}
    ${'тўю томоша'}    | ${'toʻy-u tomosha'}
    ${'саъю ҳаракат'}  | ${'saʼy-u harakat'}
    ${'карнаю сурнай'} | ${'karnay-u surnay'}
    ${'дорию дармон'}  | ${'dori-yu darmon'}
  `('й + у is ю: $cyrillic ⇄ $latin', ({ cyrillic, latin }) => {
    expect(t.toLatin(cyrillic)).toBe(latin);
    expect(t.toCyrillic(latin)).toBe(cyrillic);
  });

  test.each`
    cyrillic                     | latin
    ${'дедим-у'}                 | ${'dedim-u'}
    ${'Айтай дедим-у, айтмадим'} | ${'Aytay dedim-u, aytmadim'}
    ${'келди-ю кетди'}           | ${'keldi-yu ketdi'}
    ${'келса-ю кўрмаса'}         | ${'kelsa-yu koʻrmasa'}
    ${'келдинг-у кетдинг'}       | ${'kelding-u ketding'}
    ${'дейман-у қилмайман'}      | ${'deyman-u qilmayman'}
    ${'у-у деди'}                | ${'u-u dedi'}
  `(
    'the particle keeps its hyphen: $cyrillic ⇄ $latin',
    ({ cyrillic, latin }) => {
      expect(t.toLatin(cyrillic)).toBe(latin);
      expect(t.toCyrillic(latin)).toBe(cyrillic);
    },
  );

  test('a particle written together in Cyrillic gets its hyphen in Latin', () => {
    expect(t.toLatin('келдию кетди')).toBe('keldi-yu ketdi');
  });

  test.each`
    cyrillic                           | latin
    ${'бу китоб, шу ерда, у ҳам'}      | ${'bu kitob, shu yerda, u ham'}
    ${'Орзу қилмоқ'}                   | ${'Orzu qilmoq'}
    ${'ушбу мавзу ҳақида'}             | ${'ushbu mavzu haqida'}
    ${'чуқур уйқу келди'}              | ${'chuqur uyqu keldi'}
    ${'Ассалому алайкум'}              | ${'Assalomu alaykum'}
    ${'Абу Бакр розияллоҳу анҳу деди'} | ${'Abu Bakr roziyallohu anhu dedi'}
    ${'Боку шаҳри'}                    | ${'Boku shahri'}
    ${'СамГУ ва ГПУ ҳақида'}           | ${'SamGU va GPU haqida'}
    ${'туну, кун'}                     | ${'tunu, kun'}
  `(
    'words that end in у stay whole: $cyrillic → $latin',
    ({ cyrillic, latin }) => {
      expect(t.toLatin(cyrillic)).toBe(latin);
    },
  );

  test.each`
    cyrillic                          | latin
    ${'Каримова Гулбону Алишер қизи'} | ${'Karimova Gulbonu Alisher qizi'}
    ${'Моҳибону опа'}                 | ${'Mohibonu opa'}
    ${'Шаҳрибону билан'}              | ${'Shahribonu bilan'}
    ${'Меҳрибону келди'}              | ${'Mehribonu keldi'}
    ${'Дилорзу келди'}                | ${'Dilorzu keldi'}
    ${'Криштиану Роналду гол урди'}   | ${'Krishtianu Ronaldu gol urdi'}
    ${'Нетаньяху баёнот берди'}       | ${'Netanyaxu bayonot berdi'}
    ${'Могадишу шаҳри'}               | ${'Mogadishu shahri'}
    ${'Абду Раҳмон'}                  | ${'Abdu Rahmon'}
  `('names in у stay whole: $cyrillic → $latin', ({ cyrillic, latin }) => {
    expect(t.toLatin(cyrillic)).toBe(latin);
  });

  // Inside a sentence the capital is enough, at its start the next word tells
  test.each`
    cyrillic                           | latin
    ${'Мали шаҳри Тимбукту қадимий'}   | ${'Mali shahri Timbuktu qadimiy'}
    ${'Кеча Наруту келди'}             | ${'Kecha Narutu keldi'}
    ${'2024 йил Вануну ишлади'}        | ${'2024-yil Vanunu ishladi'}
    ${'Ака, Шукру қани'}               | ${'Aka, Shukru qani'}
    ${'Файласуф Монтею айтган'}        | ${'Faylasuf Monteyu aytgan'}
    ${'кеча Лайлию Мажнун ўқидим'}     | ${'kecha Layli-yu Majnun oʻqidim'}
    ${'Улар Фарҳоду Ширин ҳақида'}     | ${'Ular Farhod-u Shirin haqida'}
    ${'Арзу Гейбулла журналист'}       | ${'Arzu Geybulla jurnalist'}
    ${'Нурбану Султон'}                | ${'Nurbanu Sulton'}
    ${'Урарту вилояти'}                | ${'Urartu viloyati'}
    ${'Масеру шаҳрининг маркази'}      | ${'Maseru shahrining markazi'}
    ${'Тоғу тош'}                      | ${'Togʻ-u tosh'}
    ${'Лайлию Мажнун'}                 | ${'Layli-yu Majnun'}
    ${'Тоҳиру Зуҳра'}                  | ${'Tohir-u Zuhra'}
    ${'Ўзбекистону Қозоғистон'}        | ${'Oʻzbekiston-u Qozogʻiston'}
    ${'Сену Алишер'}                   | ${'Sen-u Alisher'}
    ${'Улар туну кун ишлади'}          | ${'Ular tun-u kun ishladi'}
    ${'Келди. Туну кун ишлади'}        | ${'Keldi. Tun-u kun ishladi'}
    ${'У деди: Туну кун ишладик'}      | ${'U dedi: Tun-u kun ishladik'}
    ${'Унинг «Меҳру муҳаббат» китоби'} | ${'Uning «Mehr-u muhabbat» kitobi'}
  `(
    'a capital tells a name that is on no list: $cyrillic → $latin',
    ({ cyrillic, latin }) => {
      expect(t.toLatin(cyrillic)).toBe(latin);
    },
  );

  test.each`
    cyrillic              | latin
    ${'меҳрибону ғамхўр'} | ${'mehribon-u gʻamxoʻr'}
    ${'Боғбону деҳқон'}   | ${'Bogʻbon-u dehqon'}
    ${'Қурбону садақа'}   | ${'Qurbon-u sadaqa'}
    ${'Асаду Маҳмуд'}     | ${'Asad-u Mahmud'}
    ${'Осмону замин'}     | ${'Osmon-u zamin'}
  `(
    'but not nouns and known pairs: $cyrillic → $latin',
    ({ cyrillic, latin }) => {
      expect(t.toLatin(cyrillic)).toBe(latin);
    },
  );

  test.each`
    cyrillic            | latin
    ${'борму дунёда'}   | ${'bormu dunyoda'}
    ${'Йўқму бир киши'} | ${'Yoʻqmu bir kishi'}
    ${'эмасму хаёли'}   | ${'emasmu xayoli'}
    ${'бўлурму бу кун'} | ${'boʻlurmu bu kun'}
    ${'чиқарму деган'}  | ${'chiqarmu degan'}
    ${'бўлғайму деб'}   | ${'boʻlgʻaymu deb'}
    ${'шарму ҳаё'}      | ${'sharm-u hayo'}
    ${'илму фан'}       | ${'ilm-u fan'}
    ${'олиму фозил'}    | ${'olim-u fozil'}
  `(
    'the question particle -му stays whole, a stem in м does not: $cyrillic → $latin',
    ({ cyrillic, latin }) => {
      expect(t.toLatin(cyrillic)).toBe(latin);
    },
  );

  test.each`
    cyrillic           | latin
    ${'Оҳу кўзли қиз'} | ${'Ohu koʻzli qiz'}
    ${'оҳу овчининг'}  | ${'ohu ovchining'}
    ${'оҳу зор'}       | ${'oh-u zor'}
    ${'оҳу фарёдини'}  | ${'oh-u faryodini'}
    ${'оҳу нола'}      | ${'oh-u nola'}
  `(
    'оҳу is a deer unless a word for grief follows: $cyrillic → $latin',
    ({ cyrillic, latin }) => {
      expect(t.toLatin(cyrillic)).toBe(latin);
    },
  );

  test.each`
    cyrillic                | latin
    ${'Тимбукту шаҳри'}     | ${'Timbuktu shahri'}
    ${'«Тимбукту шаҳри»'}   | ${'«Timbuktu shahri»'}
    ${'Мали, Тимбукту ва'}  | ${'Mali, Timbuktu va'}
    ${'Тимбукту, туну кун'} | ${'Timbuktu, tun-u kun'}
    ${'Октябру ноябр'}      | ${'Oktabr-u noyabr'}
  `(
    'an exception that covers the у wins: $cyrillic → $latin',
    ({ cyrillic, latin }) => {
      const transliterator = createTransliterator({
        exceptions: [
          { cyrillic: 'Тимбукту', latin1995: 'Timbuktu' },
          { cyrillic: 'октябр', latin1995: 'oktabr' },
        ],
      });

      for (const from of ['cyrillic', 'auto'] as const) {
        expect(
          transliterator.transliterate(cyrillic, { from, to: 'latin1995' }),
        ).toBe(latin);
      }
    },
  );

  test('a Russian sentence is left alone, the ones around it are not', () => {
    expect(t.toLatin('Сену мен. Потому что вы здесь. Туну кун')).toBe(
      'Sen-u men. Potomu chto vы zdes. Tun-u kun',
    );
  });

  test('capitals in Latin', () => {
    expect(t.toCyrillic('SEN-U MEN')).toBe('СЕНУ МЕН');
  });

  test('links keep their hyphen', () => {
    expect(t.toCyrillic('https://t.me/sen-u men')).toBe(
      'https://t.me/sen-u мен',
    );
    expect(t.toCyrillic('kun.uz-u daryo.uz')).toBe('kun.uz-у daryo.uz'); // only the link stays, as in kun.uz-да
  });

  test('every direction, with the list of exceptions too', () => {
    for (const transliterator of [
      createTransliterator(),
      createTransliterator({ exceptions }),
    ]) {
      const convert = (text: string, direction: Direction) =>
        transliterator.transliterate(text, direction);

      expect(convert('ёру дўст', { from: 'cyrillic', to: 'latin2026' })).toBe(
        'yor-u döst',
      );
      expect(convert('yor-u döst', { from: 'latin2026', to: 'cyrillic' })).toBe(
        'ёру дўст',
      );
      expect(
        convert('Сену мен, tun-u kun', { from: 'auto', to: 'latin1995' }),
      ).toBe('Sen-u men, tun-u kun');
      expect(
        convert('Сену мен, tun-u kun', { from: 'auto', to: 'cyrillic' }),
      ).toBe('Сену мен, туну кун');
    }
  });

  test.each`
    text                       | expected
    ${'yaxşi-yu yomon'}        | ${'яхшию ёмон'}
    ${'ong-u şuur'}            | ${'онгу шуур'}
    ${'Yaxşi ong-u şuuri bor'} | ${'Яхши онгу шуури бор'}
    ${'toğ-u toş, sen-u men'}  | ${'тоғу тош, сену мен'}
    ${'dedim-u, şahar'}        | ${'дедим-у, шаҳар'}
  `(
    '2026 words detected one by one: $text → $expected',
    ({ text, expected }) => {
      const transliterator = createTransliterator();

      expect(
        transliterator.transliterate(text, { from: 'auto', to: 'cyrillic' }),
      ).toBe(expected);
    },
  );

  test('line by line and in pieces', () => {
    const transliterator = createTransliterator();
    const toLatin: Direction = { from: 'cyrillic', to: 'latin1995' };
    const toCyrillic: Direction = { from: 'latin1995', to: 'cyrillic' };

    for (const [text, direction] of [
      ['Сену мен, ою кун, каттаю кичик', toLatin],
      ['Sen-u men, oy-u kun, katta-yu kichik', toCyrillic],
    ] as const) {
      const whole = transliterator.transliterate(text, direction);
      const lines = text.replaceAll(' ', '\n');

      expect(transliterator.transliterate(lines, direction)).toBe(
        lines
          .split('\n')
          .map((line) => transliterator.transliterate(line, direction))
          .join('\n'),
      );

      for (let cut = 0; cut <= text.length; cut++) {
        const parts = [text.slice(0, cut), text.slice(cut)];

        expect(
          transliterator.transliterateParts(parts, direction).join(''),
        ).toBe(whole);
      }
    }

    expect(transliterator.transliterateParts(['о', 'ю кун'], toLatin)).toEqual([
      'o',
      'y-u kun',
    ]);
    expect(
      transliterator.transliterateParts(['sen-', 'u men'], toCyrillic),
    ).toEqual(['сен', 'у мен']);
  });
});
