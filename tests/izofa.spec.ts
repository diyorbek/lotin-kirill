import { type Alphabet, createTransliterator } from '../src';
import { exceptions } from '../src/exceptions';

// Run as issue #29 ran its rows: with the bundled list, from and to explicit
const transliterator = createTransliterator({ exceptions });
const convert = (text: string, from: Alphabet, to: Alphabet) =>
  transliterator.transliterate(text, { from, to });
const toLatin = (text: string) => convert(text, 'cyrillic', 'latin1995');
const toCyrillic = (text: string) => convert(text, 'latin1995', 'cyrillic');

describe('Izofa after a vowel', () => {
  test.each`
    cyrillic              | latin
    ${'нуқтаи назар'}     | ${'nuqtayi nazar'}
    ${'таржимаи ҳол'}     | ${'tarjimayi hol'}
    ${'нуқтаи назаридан'} | ${'nuqtayi nazaridan'}
    ${'ойнаи жаҳон'}      | ${'oynayi jahon'}
    ${'силаи раҳм'}       | ${'silayi rahm'}
    ${'муросаи мадора'}   | ${'murosayi madora'}
    ${'дафъаи аввал'}     | ${'dafʼayi avval'}
    ${'садақаи жория'}    | ${'sadaqayi joriya'}
    ${'Маккаи мукаррама'} | ${'Makkayi mukarrama'}
  `('after а: $cyrillic ⇄ $latin', ({ cyrillic, latin }) => {
    expect(toLatin(cyrillic)).toBe(latin);
    expect(toCyrillic(latin)).toBe(cyrillic);
  });

  test.each`
    cyrillic          | latin
    ${'дарди бедаво'} | ${'dardi bedavo'}
    ${'адойи тамом'}  | ${'adoyi tamom'}
    ${'балойи азим'}  | ${'baloyi azim'}
  `(
    'after a consonant and after о, as before: $cyrillic ⇄ $latin',
    ({ cyrillic, latin }) => {
      expect(toLatin(cyrillic)).toBe(latin);
      expect(toCyrillic(latin)).toBe(cyrillic);
    },
  );

  test.each`
    cyrillic           | latin               | back
    ${'дуои бад'}      | ${'duoyi bad'}      | ${'дуойи бад'}
    ${'адои тамом'}    | ${'adoyi tamom'}    | ${'адойи тамом'}
    ${'расвои жаҳон'}  | ${'rasvoyi jahon'}  | ${'расвойи жаҳон'}
    ${'Саҳрои Кабир'}  | ${'Sahroyi Kabir'}  | ${'Саҳройи Кабир'}
    ${'аъзои баданим'} | ${'aʼzoyi badanim'} | ${'аъзойи баданим'}
  `(
    'after о Cyrillic also writes -и: $cyrillic → $latin → $back',
    ({ cyrillic, latin, back }) => {
      expect(toLatin(cyrillic)).toBe(latin);
      expect(toLatin(back)).toBe(latin);
      // Back to -йи, not to -и. After о the 1976 spelling dictionary and Orif
      // Tolib (oriftolib/1895) write the izofa with й: дуойи бад, адойи тамом.
      // The variant with -и is read, so a round trip through Latin gives -йи.
      expect(toCyrillic(latin)).toBe(back);
    },
  );

  test('Latin without the y', () => {
    expect(toCyrillic('nuqtai nazar')).toBe('нуқтаи назар');
    expect(toCyrillic('tarjimai hol')).toBe('таржимаи ҳол');
  });

  test('a possessive in -аи is not an izofa', () => {
    expect(toLatin('манбаи')).toBe('manbai');
    expect(toLatin('билим манбаи')).toBe('bilim manbai');
    expect(toCyrillic('bilim manbai')).toBe('билим манбаи');
  });

  test('case', () => {
    expect(toLatin('НУҚТАИ НАЗАР')).toBe('NUQTAYI NAZAR');
    expect(toCyrillic('NUQTAYI NAZAR')).toBe('НУҚТАИ НАЗАР');
    expect(toLatin('Нуқтаи назар')).toBe('Nuqtayi nazar');
    expect(toCyrillic('Nuqtayi nazar')).toBe('Нуқтаи назар');
    expect(toLatin('ДУОИ БАД')).toBe('DUOYI BAD');
  });

  test('latin2026', () => {
    expect(convert('нуқтаи назаримизча', 'cyrillic', 'latin2026')).toBe(
      'nuqtayi nazarimizça',
    );
    expect(convert('nuqtayi nazarimizça', 'latin2026', 'cyrillic')).toBe(
      'нуқтаи назаримизча',
    );
    expect(convert('дуои бад', 'cyrillic', 'latin2026')).toBe('duoyi bad');
    expect(convert('duoyi bad', 'latin2026', 'cyrillic')).toBe('дуойи бад');
  });

  test('in pieces', () => {
    expect(
      transliterator.transliterateParts(['нуқ', 'таи на', 'зар'], {
        from: 'cyrillic',
        to: 'latin1995',
      }),
    ).toEqual(['nuq', 'tayi na', 'zar']);
  });
});
