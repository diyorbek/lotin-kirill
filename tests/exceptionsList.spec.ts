import { createTransliterator } from '../src';
import { exceptions } from '../src/exceptions';

const transliterator = createTransliterator({ exceptions });
const toCyrillic = (text: string) =>
  transliterator.transliterate(text, { from: 'latin1995', to: 'cyrillic' });
const toLatin = (text: string) =>
  transliterator.transliterate(text, { from: 'cyrillic', to: 'latin1995' });

describe('The list of exceptions', () => {
  test('every word, both ways', () => {
    // A word with two spellings in one alphabet goes to the first one
    const latinOf = new Map<string, string>();
    const cyrillicOf = new Map<string, string>();

    for (const { latin1995, cyrillic } of exceptions) {
      if (!latinOf.has(cyrillic)) {
        latinOf.set(cyrillic, latin1995);
      }

      if (!cyrillicOf.has(latin1995)) {
        cyrillicOf.set(latin1995, cyrillic);
      }

      expect(toCyrillic(latin1995)).toBe(cyrillicOf.get(latin1995));
      expect(toLatin(cyrillic)).toBe(latinOf.get(cyrillic));
    }
  });

  test.each`
    latin            | cyrillic
    ${'keltirish'}   | ${'келтириш'}
    ${'keltlar'}     | ${'кельтлар'}
    ${'sirka'}       | ${'сирка'}
    ${'sirkda'}      | ${'циркда'}
    ${'sentimental'} | ${'сентиментал'}
    ${'sentlar'}     | ${'центлар'}
    ${'pulsiz'}      | ${'пулсиз'}
    ${'pulsni'}      | ${'пульсни'}
    ${'alfavit'}     | ${'алфавит'}
    ${'tush'}        | ${'туш'}
    ${'tol'}         | ${'тол'}
  `(
    'a native word that starts like an exception: $latin → $cyrillic',
    ({ latin, cyrillic }) => {
      expect(toCyrillic(latin)).toBe(cyrillic);
    },
  );

  test('variant spellings', () => {
    expect(toCyrillic('oktyabrda')).toBe('октябрда');
    expect(toLatin('октябрда')).toBe('oktabrda');
  });
});

describe('OCR errors fixed in the list', () => {
  test.each`
    cyrillic                 | latin
    ${'альпинизм'}           | ${'alpinizm'}
    ${'альвеолалар'}         | ${'alveolalar'}
    ${'апотеций'}            | ${'apotetsiy'}
    ${'ацетилхолин'}         | ${'asetilxolin'}
    ${'дивергенция'}         | ${'divergensiya'}
    ${'фитоценология'}       | ${'fitotsenologiya'}
    ${'фосфоресценция'}      | ${'fosforessensiya'}
    ${'гамильтониан'}        | ${'gamiltonian'}
    ${'гельминтоспориоз'}    | ${'gelmintosporioz'}
    ${'гидроэлектростанция'} | ${'gidroelektrostansiya'}
    ${'гименомицет'}         | ${'gimenomitset'}
    ${'гиперфункция'}        | ${'giperfunksiya'}
    ${'гранулоцит'}          | ${'granulotsit'}
    ${'индульгенция'}        | ${'indulgensiya'}
    ${'инцидент'}            | ${'insident'}
    ${'интроцептор'}         | ${'introtseptor'}
    ${'кинообъектив'}        | ${'kinoobyektiv'}
    ${'кинопроекция'}        | ${'kinoproyeksiya'}
    ${'партконференция'}     | ${'partkonferensiya'}
    ${'санкция'}             | ${'sanksiya'}
    ${'штаб-офицер'}         | ${'shtab-ofitser'}
    ${'цитология'}           | ${'sitologiya'}
    ${'скульптор'}           | ${'skulptor'}
    ${'скульптура'}          | ${'skulptura'}
    ${'вивисекция'}          | ${'viviseksiya'}
  `('a corrected entry: $cyrillic ⇄ $latin', ({ cyrillic, latin }) => {
    expect(toLatin(cyrillic)).toBe(latin);
    expect(toCyrillic(latin)).toBe(cyrillic);
  });

  test.each`
    cyrillic                 | latin
    ${'альвеолаларнинг'}     | ${'alveolalarning'}
    ${'Альпинизм'}           | ${'Alpinizm'}
    ${'ГИДРОЭЛЕКТРОСТАНЦИЯ'} | ${'GIDROELEKTROSTANSIYA'}
    ${'инцидентлик'}         | ${'insidentlik'}
    ${'кинообъективлар'}     | ${'kinoobyektivlar'}
    ${'санкциялар'}          | ${'sanksiyalar'}
    ${'скульпторлар'}        | ${'skulptorlar'}
    ${'фосфоресценциялаш'}   | ${'fosforessensiyalash'}
  `(
    'a corrected entry with endings or capitals: $cyrillic ⇄ $latin',
    ({ cyrillic, latin }) => {
      expect(toLatin(cyrillic)).toBe(latin);
      expect(toCyrillic(latin)).toBe(cyrillic);
    },
  );

  test('the ts spelling of a corrected entry still reads', () => {
    expect(toCyrillic('atsetilxolin')).toBe('ацетилхолин');
  });

  test.each`
    cyrillic                 | latin
    ${'анорексия'}           | ${'anoreksiya'}
    ${'анонимик'}            | ${'anonimik'}
    ${'баҳодирона'}          | ${'bahodirona'}
    ${'ченасиз'}             | ${'chenasiz'}
    ${'деаэрация'}           | ${'deaeratsiya'}
    ${'дезинсекциялаш'}      | ${'dezinseksiyalash'}
    ${'фуксия'}              | ${'fuksiya'}
    ${'функциядош'}          | ${'funksiyadosh'}
    ${'гидроаэродром'}       | ${'gidroaerodrom'}
    ${'гидроаэромеханика'}   | ${'gidroaeromexanika'}
    ${'гидроэнергетик'}      | ${'gidroenergetik'}
    ${'ҳамрайонлик'}         | ${'hamrayonlik'}
    ${'илдизлатув'}          | ${'ildizlatuv'}
    ${'жибдуқлашмоқ'}        | ${'jibduqlashmoq'}
    ${'кеккайтирмоқ'}        | ${'kekkaytirmoq'}
    ${'кўрсатилишича'}       | ${'koʻrsatilishicha'}
    ${'культиватор-окучник'} | ${'kultivator-okuchnik'}
    ${'минимал'}             | ${'minimal'}
    ${'мўъжизакор'}          | ${'moʻjizakor'}
    ${'олапар'}              | ${'olapar'}
    ${'принципсизлик'}       | ${'prinsipsizlik'}
    ${'принципли'}           | ${'prinsipli'}
    ${'редупликация'}        | ${'reduplikatsiya'}
    ${'шанқ-шанқ'}           | ${'shanq-shanq'}
    ${'шапиллатиш'}          | ${'shapillatish'}
    ${'цианизация'}          | ${'sianizatsiya'}
    ${'телеэкран'}           | ${'teleekran'}
  `(
    'a word a removed entry spelled wrong: $cyrillic ⇄ $latin',
    ({ cyrillic, latin }) => {
      expect(toLatin(cyrillic)).toBe(latin);
      expect(toCyrillic(latin)).toBe(cyrillic);
    },
  );
});
