import { createTransliterator, type Direction } from '../src';
import { exceptions } from '../src/exceptions';

const withList = createTransliterator({ exceptions });
const rulesOnly = createTransliterator();

const toLatin: Direction = { from: 'cyrillic', to: 'latin1995' };
const toCyrillic: Direction = { from: 'latin1995', to: 'cyrillic' };

// ц is s at the end of a word, after a prefix and after an initial а, and ts
// only inside a word after a vowel: https://t.me/xatoliklar/185
describe('ц as s or ts', () => {
  test.each`
    cyrillic        | latin
    ${'абзац'}      | ${'abzas'}
    ${'шприц'}      | ${'shpris'}
    ${'абзацни'}    | ${'abzasni'}
    ${'шприцлар'}   | ${'shprislar'}
    ${'ацетон'}     | ${'aseton'}
    ${'ацетат'}     | ${'asetat'}
    ${'телецентр'}  | ${'telesentr'}
    ${'антициклон'} | ${'antisiklon'}
    ${'эпицентр'}   | ${'episentr'}
    ${'АБЗАЦ'}      | ${'ABZAS'}
    ${'Ацетон'}     | ${'Aseton'}
  `('$cyrillic → $latin', ({ cyrillic, latin }) => {
    expect(withList.transliterate(cyrillic, toLatin)).toBe(latin);
  });

  test.each`
    latin           | cyrillic
    ${'abzas'}      | ${'абзац'}
    ${'shpris'}     | ${'шприц'}
    ${'abzasni'}    | ${'абзацни'}
    ${'shprislar'}  | ${'шприцлар'}
    ${'aseton'}     | ${'ацетон'}
    ${'asetat'}     | ${'ацетат'}
    ${'telesentr'}  | ${'телецентр'}
    ${'antisiklon'} | ${'антициклон'}
    ${'episentr'}   | ${'эпицентр'}
    ${'ssenariy'}   | ${'сценарий'}
    ${'Sitseron'}   | ${'Цицерон'}
    ${'prins'}      | ${'принц'}
  `('$latin → $cyrillic', ({ latin, cyrillic }) => {
    expect(withList.transliterate(latin, toCyrillic)).toBe(cyrillic);
  });

  test.each`
    cyrillic         | latin
    ${'цирк'}        | ${'sirk'}
    ${'цемент'}      | ${'sement'}
    ${'центнер'}     | ${'sentner'}
    ${'конструкция'} | ${'konstruksiya'}
    ${'дирекция'}    | ${'direksiya'}
    ${'акцент'}      | ${'aksent'}
    ${'кварц'}       | ${'kvars'}
    ${'милиция'}     | ${'militsiya'}
    ${'конституция'} | ${'konstitutsiya'}
    ${'лицей'}       | ${'litsey'}
    ${'калькуляция'} | ${'kalkulyatsiya'}
    ${'мотоцикл'}    | ${'mototsikl'}
    ${'боцман'}      | ${'botsman'}
    ${'плацдарм'}    | ${'platsdarm'}
    ${'дециметр'}    | ${'detsimetr'}
    ${'тетрациклин'} | ${'tetratsiklin'}
  `('$cyrillic ⇄ $latin, as before', ({ cyrillic, latin }) => {
    expect(withList.transliterate(cyrillic, toLatin)).toBe(latin);
    expect(withList.transliterate(latin, toCyrillic)).toBe(cyrillic);
  });

  test.each`
    cyrillic             | latin
    ${'гипоцентр'}       | ${'giposentr'}
    ${'геоцентрик'}      | ${'geosentrik'}
    ${'эпицентрик'}      | ${'episentrik'}
    ${'автоцистерна'}    | ${'avtosisterna'}
    ${'асбоцемент'}      | ${'asbosement'}
    ${'нитроцеллюлоза'}  | ${'nitrosellyuloza'}
    ${'децентрализация'} | ${'desentralizatsiya'}
    ${'ациклик'}         | ${'asiklik'}
    ${'марганец'}        | ${'marganes'}
    ${'кореецча'}        | ${'koreyescha'}
  `('more listed words: $cyrillic ⇄ $latin', ({ cyrillic, latin }) => {
    expect(withList.transliterate(cyrillic, toLatin)).toBe(latin);
    expect(withList.transliterate(latin, toCyrillic)).toBe(cyrillic);
  });

  // A stem in ц keeps its s before an ending, listed or not
  test.each`
    cyrillic               | latin
    ${'комсомолец'}        | ${'komsomoles'}
    ${'комсомолецлар'}     | ${'komsomoleslar'}
    ${'комсомолецларимиз'} | ${'komsomoleslarimiz'}
    ${'комсомолецларники'} | ${'komsomoleslarniki'}
    ${'комсомолецлиги'}    | ${'komsomolesligi'}
    ${'комсомолеци'}       | ${'komsomolesi'}
    ${'КОМСОМОЛЕЦЛАР'}     | ${'KOMSOMOLESLAR'}
    ${'ленинецлар'}        | ${'lenineslar'}
    ${'боец'}              | ${'boyes'}
    ${'боецлар'}           | ${'boyeslar'}
    ${'боецмиз'}           | ${'boyesmiz'}
    ${'Донец'}             | ${'Dones'}
    ${'Донецда'}           | ${'Donesda'}
    ${'Череповец'}         | ${'Cherepoves'}
    ${'Череповецда'}       | ${'Cherepovesda'}
    ${'Череповецдагилар'}  | ${'Cherepovesdagilar'}
    ${'Петродворецдаги'}   | ${'Petrodvoresdagi'}
    ${'Петродворецликлар'} | ${'Petrodvoresliklar'}
    ${'Кац'}               | ${'Kas'}
    ${'Кацнинг'}           | ${'Kasning'}
    ${'Кацники'}           | ${'Kasniki'}
    ${'абзацни'}           | ${'abzasni'}
    ${'абзацини'}          | ${'abzasini'}
  `('before an ending: $cyrillic → $latin', ({ cyrillic, latin }) => {
    expect(withList.transliterate(cyrillic, toLatin)).toBe(latin);
    expect(rulesOnly.transliterate(cyrillic, toLatin)).toBe(latin);
  });

  test.each`
    cyrillic          | latin
    ${'боцманлик'}    | ${'botsmanlik'}
    ${'плацдарм'}     | ${'platsdarm'}
    ${'Донецк'}       | ${'Donetsk'}
    ${'Донецкдан'}    | ${'Donetskdan'}
    ${'Донецов'}      | ${'Donetsov'}
    ${'Череповецкий'} | ${'Cherepovetskiy'}
    ${'Троцкийнинг'}  | ${'Trotskiyning'}
    ${'лицейда'}      | ${'litseyda'}
    ${'милиция'}      | ${'militsiya'}
    ${'геноцидни'}    | ${'genotsidni'}
    ${'глицин'}       | ${'glitsin'}
  `('inside a stem: $cyrillic → $latin', ({ cyrillic, latin }) => {
    expect(withList.transliterate(cyrillic, toLatin)).toBe(latin);
    expect(rulesOnly.transliterate(cyrillic, toLatin)).toBe(latin);
  });

  test.each`
    latin               | cyrillic
    ${'abzats'}         | ${'абзац'}
    ${'abzatsni'}       | ${'абзацни'}
    ${'atseton'}        | ${'ацетон'}
    ${'teletsentr'}     | ${'телецентр'}
    ${'Gipotsentrning'} | ${'Гипоцентрнинг'}
    ${'marganets'}      | ${'марганец'}
  `(
    'the ts spelling still reads: $latin → $cyrillic',
    ({ latin, cyrillic }) => {
      expect(withList.transliterate(latin, toCyrillic)).toBe(cyrillic);
    },
  );

  test.each`
    latin              | cyrillic
    ${'maza-matrasiz'} | ${'маза-матрасиз'}
    ${'matraslar'}     | ${'матрацлар'}
    ${'prinsessa'}     | ${'принцесса'}
    ${'prinsipial'}    | ${'принципиал'}
  `(
    'a word that starts like a new spelling: $latin → $cyrillic',
    ({ latin, cyrillic }) => {
      expect(withList.transliterate(latin, toCyrillic)).toBe(cyrillic);
    },
  );

  test.each`
    cyrillic         | latin
    ${'комсомолец'}  | ${'komsomoles'}
    ${'Петродворец'} | ${'Petrodvores'}
    ${'ацетон'}      | ${'aseton'}
    ${'ацидоз'}      | ${'asidoz'}
    ${'аца'}         | ${'atsa'}
    ${'боцман'}      | ${'botsman'}
    ${'лицей'}       | ${'litsey'}
    ${'Цицерон'}     | ${'Sitseron'}
  `('by the rules alone: $cyrillic → $latin', ({ cyrillic, latin }) => {
    expect(rulesOnly.transliterate(cyrillic, toLatin)).toBe(latin);
  });

  test.each`
    cyrillic       | latin2026
    ${'шприц'}     | ${'şpris'}
    ${'шприцлар'}  | ${'şprislar'}
    ${'абзацни'}   | ${'abzasni'}
    ${'ацетон'}    | ${'aseton'}
    ${'телецентр'} | ${'telesentr'}
    ${'сценарий'}  | ${'ssenariy'}
    ${'мотоцикл'}  | ${'mototsikl'}
  `('latin2026: $cyrillic ⇄ $latin2026', ({ cyrillic, latin2026 }) => {
    expect(
      withList.transliterate(cyrillic, { from: 'cyrillic', to: 'latin2026' }),
    ).toBe(latin2026);
    expect(
      withList.transliterate(latin2026, { from: 'latin2026', to: 'cyrillic' }),
    ).toBe(cyrillic);
  });
});
