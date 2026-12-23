import {
  type Alphabet,
  createTransliterator,
  type Transliterator,
} from '../src';
import { exceptions } from '../src/exceptions';

// Run as issue #26 ran its rows: with the bundled list, from and to explicit
const withList = createTransliterator({ exceptions });
const byRules = createTransliterator();

function convert(
  transliterator: Transliterator,
  text: string,
  from: Alphabet,
  to: Alphabet,
): string {
  return transliterator.transliterate(text, { from, to });
}

describe('ъ before ё, ю, я', () => {
  test.each`
    cyrillic         | latin
    ${'съёмка'}      | ${'syomka'}
    ${'объём'}       | ${'obyom'}
    ${'адъютант'}    | ${'adyutant'}
    ${'конъюнктура'} | ${'konyunktura'}
    ${'объект'}      | ${'obyekt'}
    ${'подъезд'}     | ${'podyezd'}
    ${'съезд'}       | ${'syezd'}
    ${'маъюс'}       | ${'maʼyus'}
    ${'меъёр'}       | ${'meʼyor'}
    ${'сюжет'}       | ${'syujet'}
  `('$cyrillic ⇄ $latin', ({ cyrillic, latin }) => {
    expect(convert(withList, cyrillic, 'cyrillic', 'latin1995')).toBe(latin);
    expect(convert(withList, latin, 'latin1995', 'cyrillic')).toBe(cyrillic);
  });

  test.each`
    cyrillic         | latin
    ${'съёмка'}      | ${'syomka'}
    ${'объём'}       | ${'obyom'}
    ${'адъютант'}    | ${'adyutant'}
    ${'конъюнктура'} | ${'konyunktura'}
    ${'адъюстаж'}    | ${'adyustaj'}
    ${'СЪЁМКА'}      | ${'SYOMKA'}
    ${'Объём'}       | ${'Obyom'}
    ${'маъюс'}       | ${'maʼyus'}
    ${'МАЪЮС'}       | ${'MAʼYUS'}
    ${'меъёр'}       | ${'meʼyor'}
  `(
    'after a consonant ъ is dropped by the rules, without the list: $cyrillic → $latin',
    ({ cyrillic, latin }) => {
      expect(convert(byRules, cyrillic, 'cyrillic', 'latin1995')).toBe(latin);
    },
  );

  test.each`
    latin                 | cyrillic
    ${'syomkalar'}        | ${'съёмкалар'}
    ${'syomkachi'}        | ${'съёмкачи'}
    ${'syomkachilik'}     | ${'съёмкачилик'}
    ${'kinosyomka'}       | ${'киносъёмка'}
    ${'kinosyomkachi'}    | ${'киносъёмкачи'}
    ${'fotosyomka'}       | ${'фотосъёмка'}
    ${'aviasyomka'}       | ${'авиасъёмка'}
    ${'aerosyomka'}       | ${'аэросъёмка'}
    ${'aerofotosyomka'}   | ${'аэрофотосъёмка'}
    ${'aerogeosyomka'}    | ${'аэрогеосъёмка'}
    ${'stereosyomka'}     | ${'стереосъёмка'}
    ${'obyomi'}           | ${'объёми'}
    ${'podyom'}           | ${'подъём'}
    ${'podyomnik'}        | ${'подъёмник'}
    ${'gidropodyomnik'}   | ${'гидроподъёмник'}
    ${'adyutantlik'}      | ${'адъютантлик'}
    ${'general-adyutant'} | ${'генерал-адъютант'}
    ${'adyunkt'}          | ${'адъюнкт'}
    ${'adyunktura'}       | ${'адъюнктура'}
    ${'adyustaj'}         | ${'адъюстаж'}
    ${'konyunkturali'}    | ${'конъюнктурали'}
    ${'Syomka'}           | ${'Съёмка'}
    ${'OBYOM'}            | ${'ОБЪЁМ'}
  `('related words and endings: $latin ⇄ $cyrillic', ({ latin, cyrillic }) => {
    expect(convert(withList, latin, 'latin1995', 'cyrillic')).toBe(cyrillic);
    expect(convert(withList, cyrillic, 'cyrillic', 'latin1995')).toBe(latin);
  });

  test.each`
    latin          | cyrillic
    ${'sʼyomka'}   | ${'съёмка'}
    ${"ob'yom"}    | ${'объём'}
    ${'adʼyutant'} | ${'адъютант'}
  `(
    'Latin written with the old tutuq still comes back: $latin → $cyrillic',
    ({ latin, cyrillic }) => {
      expect(convert(withList, latin, 'latin1995', 'cyrillic')).toBe(cyrillic);
    },
  );

  test.each`
    cyrillic         | latin2026
    ${'съёмка'}      | ${'syomka'}
    ${'съёмкачи'}    | ${'syomkaçi'}
    ${'объём'}       | ${'obyom'}
    ${'адъютант'}    | ${'adyutant'}
    ${'конъюнктура'} | ${'konyunktura'}
    ${'объект'}      | ${'obyekt'}
    ${'подъезд'}     | ${'podyezd'}
    ${'маъюс'}       | ${'maʼyus'}
    ${'сюжет'}       | ${'syujet'}
  `('latin2026: $cyrillic ⇄ $latin2026', ({ cyrillic, latin2026 }) => {
    expect(convert(withList, cyrillic, 'cyrillic', 'latin2026')).toBe(
      latin2026,
    );
    expect(convert(withList, latin2026, 'latin2026', 'cyrillic')).toBe(
      cyrillic,
    );
  });
});

describe('ъ and ь in the list', () => {
  test.each`
    cyrillic          | latin
    ${'фотообъектив'} | ${'fotoobyektiv'}
    ${'марсельеза'}   | ${'marselyeza'}
    ${'митральеза'}   | ${'mitralyeza'}
    ${'фельетончи'}   | ${'felyetonchi'}
    ${'фаъулун'}      | ${'faʼulun'}
    ${'фаулун'}       | ${'faulun'}
    ${'феълли'}       | ${'feʼlli'}
  `('$cyrillic ⇄ $latin', ({ cyrillic, latin }) => {
    expect(convert(withList, cyrillic, 'cyrillic', 'latin1995')).toBe(latin);
    expect(convert(withList, latin, 'latin1995', 'cyrillic')).toBe(cyrillic);
  });
});
