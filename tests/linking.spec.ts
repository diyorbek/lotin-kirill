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

  test.each`
    cyrillic                      | latin
    ${'биламиз-у айтмаймиз'}      | ${'bilamiz-u aytmaymiz'}
    ${'биласиз-у айтмайсиз'}      | ${'bilasiz-u aytmaysiz'}
    ${'деймиз-у қилмаймиз'}       | ${'deymiz-u qilmaymiz'}
    ${'келяпти-ю кўринмаяпти'}    | ${'kelyapti-yu koʻrinmayapti'}
    ${'келяпман-у кўрмаяпман'}    | ${'kelyapman-u koʻrmayapman'}
    ${'келмоқда-ю кўринмаяпти'}   | ${'kelmoqda-yu koʻrinmayapti'}
    ${'келганман-у кўрмаганман'}  | ${'kelganman-u koʻrmaganman'}
    ${'келгансан-у кўрмагансан'}  | ${'kelgansan-u koʻrmagansan'}
    ${'кетганмиз-у билмаганмиз'}  | ${'ketganmiz-u bilmaganmiz'}
    ${'юрибсан-у билмайсан'}      | ${'yuribsan-u bilmaysan'}
    ${'келмоқчиман-у вақтим йўқ'} | ${'kelmoqchiman-u vaqtim yoʻq'}
    ${'борарман-у қолмасман'}     | ${'borarman-u qolmasman'}
    ${'уста экан-у билмабди'}     | ${'usta ekan-u bilmabdi'}
    ${'ёмон эмас-у қиммат'}       | ${'yomon emas-u qimmat'}
    ${'БИЛАМИЗ-У АЙТМАЙМИЗ'}      | ${'BILAMIZ-U AYTMAYMIZ'}
  `(
    'the particle after a tense or person ending: $cyrillic ⇄ $latin',
    ({ cyrillic, latin }) => {
      expect(t.toLatin(cyrillic)).toBe(latin);
      expect(t.toCyrillic(latin)).toBe(cyrillic);
    },
  );

  test.each`
    cyrillic                  | latin
    ${'отамизу онамиз'}       | ${'otamiz-u onamiz'}
    ${'Акамизу укамиз'}       | ${'Akamiz-u ukamiz'}
    ${'ҳаммамизу барча'}      | ${'hammamiz-u barcha'}
    ${'чорасизу нотавон'}     | ${'chorasiz-u notavon'}
    ${'фойдасизу зарарли'}    | ${'foydasiz-u zararli'}
    ${'жойсизу уйсиз'}        | ${'joysiz-u uysiz'}
    ${'тўйсизу азасиз'}       | ${'toʻysiz-u azasiz'}
    ${'хабарсизу бепарво'}    | ${'xabarsiz-u beparvo'}
    ${'оёғимизу қўлимиз'}     | ${'oyogʻimiz-u qoʻlimiz'}
    ${'сизу биз'}             | ${'siz-u biz'}
    ${'душману дўст'}         | ${'dushman-u doʻst'}
    ${'келгану кетган'}       | ${'kelgan-u ketgan'}
    ${'келганлару кетганлар'} | ${'kelganlar-u ketganlar'}
    ${'келару кетар'}         | ${'kelar-u ketar'}
  `(
    'a noun that ends like a verb is still joined: $cyrillic ⇄ $latin',
    ({ cyrillic, latin }) => {
      expect(t.toLatin(cyrillic)).toBe(latin);
      expect(t.toCyrillic(latin)).toBe(cyrillic);
    },
  );

  describe('the particle after every finite form of a verb', () => {
    const PERSONS = ['man', 'san', 'miz', 'siz', 'sizlar'];

    // Stem, present, future, -ib and -gan forms
    const VERBS = [
      ['kel', 'kela', 'kelar', 'kelib', 'kelgan'],
      ['ol', 'ola', 'olar', 'olib', 'olgan'],
      ['koʻr', 'koʻra', 'koʻrar', 'koʻrib', 'koʻrgan'],
      ['chiq', 'chiqa', 'chiqar', 'chiqib', 'chiqqan'],
      ['tik', 'tika', 'tikar', 'tikib', 'tikkan'],
      ['ishla', 'ishlay', 'ishlar', 'ishlab', 'ishlagan'],
      ['kelma', 'kelmay', 'kelmas', 'kelmab', 'kelmagan'],
    ];

    test.each(VERBS)('%s', (stem, present, future, inferred, perfect) => {
      const endsInVowel = stem.endsWith('a');
      const optative = perfect.slice(0, -2); // kelg-, chiqq-, tikk-
      const progressive = endsInVowel ? stem : `${stem}a`;
      const command = endsInVowel ? stem : `${stem}i`;
      const withPersons = (base: string) =>
        PERSONS.map((person) => base + person);

      const forms = [
        ...['dim', 'ding', 'di', 'dik', 'dingiz', 'dingizlar', 'dilar'].map(
          (ending) => stem + ending,
        ),
        ...['sam', 'sang', 'sa', 'sak', 'sangiz', 'sangizlar', 'salar'].map(
          (ending) => stem + ending,
        ),
        ...withPersons(present),
        `${present}di`,
        `${present}dilar`,
        ...withPersons(`${progressive}yap`),
        `${progressive}yapti`,
        `${progressive}yaptilar`,
        ...withPersons(`${stem}moqda`),
        `${stem}moqda`,
        `${stem}moqdalar`,
        ...withPersons(`${stem}moqchi`),
        `${stem}moqchi`,
        ...withPersons(`${present}yotir`),
        `${present}yotir`,
        ...withPersons(perfect),
        perfect,
        `${perfect}dir`,
        `${perfect}mish`,
        `${perfect}akan`,
        ...withPersons(inferred),
        `${inferred}di`,
        ...withPersons(future),
        `${future}mish`,
        `${future}kan`,
        ...withPersons(`${optative}ay`),
        `${optative}ay`,
        `${optative}in`,
        `${command}ng`,
        `${command}nglar`,
        `${command}ngiz`,
        `${stem}sin`,
        `${stem}sinlar`,
        `${progressive}ylik`,
      ];
      const joined = forms.filter((form) => {
        const particle = /[aeiou]$/.test(form) ? 'yu' : 'u';

        return !/-[ую] вақт$/.test(t.toCyrillic(`${form}-${particle} vaqt`));
      });

      expect(joined).toEqual([]);
    });
  });

  test.each`
    cyrillic                   | latin
    ${'келган-у уни кўрмаган'} | ${'kelgan-u uni koʻrmagan'}
    ${'келгану кетган'}        | ${'kelgan-u ketgan'}
    ${'кўргану эшитганларим'}  | ${'koʻrgan-u eshitganlarim'}
    ${'қаранг-у менга айтинг'} | ${'qarang-u menga ayting'}
    ${'кўзингу қошинг'}        | ${'koʻzing-u qoshing'}
    ${'меннингу сенинг'}       | ${'menning-u sening'}
    ${'отангу онанг'}          | ${'otang-u onang'}
    ${'мергану овчи'}          | ${'mergan-u ovchi'}
    ${'келажаку ўтмиш'}        | ${'kelajak-u oʻtmish'}
    ${'ғамгину хаста'}         | ${'gʻamgin-u xasta'}
    ${'баҳору куз'}            | ${'bahor-u kuz'}
  `(
    'forms that are nouns too go by the next word or the list: $cyrillic ⇄ $latin',
    ({ cyrillic, latin }) => {
      expect(t.toLatin(cyrillic)).toBe(latin);
      expect(t.toCyrillic(latin)).toBe(cyrillic);
    },
  );

  test('the nouns with every apostrophe', () => {
    for (const apostrophe of "ʻʼ’'`‘´") {
      expect(t.toCyrillic(`g${apostrophe}amgin-u xasta`)).toBe('ғамгину хаста');
    }
  });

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
