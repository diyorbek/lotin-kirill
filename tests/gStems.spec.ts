import { createTransliterator } from '../src';
import { exceptions } from '../src/exceptions';

// The rows of issue #31 were checked with the bundled list
const transliterator = createTransliterator({ exceptions });
const toLatin = (text: string) =>
  transliterator.transliterate(text, { from: 'cyrillic', to: 'latin1995' });
const toCyrillic = (text: string) =>
  transliterator.transliterate(text, { from: 'latin1995', to: 'cyrillic' });

describe('A stem in g or gʻ before an ending in g', () => {
  test.each`
    cyrillic            | latin
    ${'теккан'}         | ${'teggan'}
    ${'теккач'}         | ${'teggach'}
    ${'теккунча'}       | ${'tegguncha'}
    ${'текканда'}       | ${'tegganda'}
    ${'теккудек'}       | ${'teggudek'}
    ${'тоққа'}          | ${'togʻga'}
    ${'тоққача'}        | ${'togʻgacha'}
    ${'тоққами'}        | ${'togʻgami'}
    ${'баркка'}         | ${'bargga'}
    ${'туққан'}         | ${'tugʻgan'}
    ${'туккунча'}       | ${'tugguncha'}
    ${'бўққан'}         | ${'boʻgʻgan'}
    ${'боққа'}          | ${'bogʻga'}
    ${'буққа'}          | ${'bugʻga'}
    ${'доққа'}          | ${'dogʻga'}
    ${'димоққа'}        | ${'dimogʻga'}
    ${'маблаққа'}       | ${'mablagʻga'}
    ${'уруққа'}         | ${'urugʻga'}
    ${'ёруққа'}         | ${'yorugʻga'}
    ${'шу чоққача'}     | ${'shu chogʻgacha'}
    ${'ўтга-чўққа'}     | ${'oʻtga-choʻgʻga'}
    ${'Теккан'}         | ${'Teggan'}
    ${'ТОҚҚА'}          | ${'TOGʻGA'}
    ${'Қўлимга теккач'} | ${'Qoʻlimga teggach'}
  `('$cyrillic ⇄ $latin', ({ cyrillic, latin }) => {
    expect(toLatin(cyrillic)).toBe(latin);
    expect(toCyrillic(latin)).toBe(cyrillic);
  });

  // Forms that are also another word (ёққан is yoqqan from yoq-) stay as
  // they are from Cyrillic; the Latin spelling can only be one of them
  test.each`
    latin          | cyrillic
    ${'yogʻgan'}   | ${'ёққан'}
    ${'ogʻguncha'} | ${'оққунча'}
    ${'yigʻgan'}   | ${'йиққан'}
    ${'sigʻgan'}   | ${'сиққан'}
    ${'sogʻgan'}   | ${'соққан'}
    ${'eggan'}     | ${'эккан'}
    ${'tugʻgan'}   | ${'туққан'}
    ${'muztogʻga'} | ${'музтоққа'}
    ${"tog'ga"}    | ${'тоққа'}
    ${'tog‘ga'}    | ${'тоққа'}
  `('$latin → $cyrillic', ({ latin, cyrillic }) => {
    expect(toCyrillic(latin)).toBe(cyrillic);
  });

  test.each`
    cyrillic       | latin
    ${'ёққан'}     | ${'yoqqan'}
    ${'ёққа'}      | ${'yoqqa'}
    ${'оққунча'}   | ${'oqquncha'}
    ${'оққан'}     | ${'oqqan'}
    ${'йиққан'}    | ${'yiqqan'}
    ${'сиққан'}    | ${'siqqan'}
    ${'соққан'}    | ${'soqqan'}
    ${'соққа'}     | ${'soqqa'}
    ${'эккан'}     | ${'ekkan'}
    ${'боққан'}    | ${'boqqan'}
    ${'боққач'}    | ${'boqqach'}
    ${'тукка'}     | ${'tukka'}
    ${'бўққа'}     | ${'boʻqqa'}
    ${'чўққи'}     | ${'choʻqqi'}
    ${'чоққина'}   | ${'choqqina'}
    ${'чўққаймоқ'} | ${'choʻqqaymoq'}
    ${'теккизмоқ'} | ${'tekkizmoq'}
  `(
    'a form that can be another word stays from Cyrillic: $cyrillic → $latin',
    ({ cyrillic, latin }) => {
      expect(toLatin(cyrillic)).toBe(latin);
    },
  );

  test.each`
    cyrillic          | latin
    ${'эккан'}        | ${'ekkan'}
    ${'чиққан'}       | ${'chiqqan'}
    ${'қишлоққа'}     | ${'qishloqqa'}
    ${'педагогга'}    | ${'pedagogga'}
    ${'стоматологга'} | ${'stomatologga'}
    ${'петербургга'}  | ${'peterburgga'}
    ${'токка'}        | ${'tokka'}
    ${'рангга'}       | ${'rangga'}
  `(
    'stems in k and q and loanwords stay: $cyrillic ⇄ $latin',
    ({ cyrillic, latin }) => {
      expect(toLatin(cyrillic)).toBe(latin);
      expect(toCyrillic(latin)).toBe(cyrillic);
    },
  );

  test.each`
    latin2026    | cyrillic
    ${'toğga'}   | ${'тоққа'}
    ${'teggan'}  | ${'теккан'}
    ${'boğgami'} | ${'боққами'}
    ${'böğgan'}  | ${'бўққан'}
    ${'teggaç'}  | ${'теккач'}
  `('latin2026: $latin2026 ⇄ $cyrillic', ({ latin2026, cyrillic }) => {
    expect(
      transliterator.transliterate(cyrillic, {
        from: 'cyrillic',
        to: 'latin2026',
      }),
    ).toBe(latin2026);
    expect(
      transliterator.transliterate(latin2026, {
        from: 'latin2026',
        to: 'cyrillic',
      }),
    ).toBe(cyrillic);
  });

  test('without the list of exceptions too', () => {
    const plain = createTransliterator();

    expect(
      plain.transliterate('теккан', { from: 'cyrillic', to: 'latin1995' }),
    ).toBe('teggan');
    expect(
      plain.transliterate('togʻga', { from: 'latin1995', to: 'cyrillic' }),
    ).toBe('тоққа');
  });

  test('in pieces', () => {
    expect(
      transliterator.transliterateParts(['тоқ', 'қа'], {
        from: 'cyrillic',
        to: 'latin1995',
      }),
    ).toEqual(['togʻg', 'a']);
    expect(
      transliterator.transliterateParts(['teg', 'gan'], {
        from: 'latin1995',
        to: 'cyrillic',
      }),
    ).toEqual(['текк', 'ан']);
  });
});
