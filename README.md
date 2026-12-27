# Lotin-Kirill

[![](https://github.com/diyorbek/lotin-kirill/workflows/Build/badge.svg?branch=main)](https://github.com/diyorbek/lotin-kirill/actions)
[![](https://codecov.io/gh/diyorbek/lotin-kirill/branch/main/graph/badge.svg)](https://codecov.io/gh/diyorbek/lotin-kirill)
[![](https://img.shields.io/npm/v/lotin-kirill)](https://npmjs.com/lotin-kirill)
[![](https://img.shields.io/npm/types/lotin-kirill)](https://npmjs.com/lotin-kirill)
[![](https://img.shields.io/bundlephobia/minzip/lotin-kirill)](https://bundlephobia.com/result?p=lotin-kirill)
[![](https://img.shields.io/npm/l/lotin-kirill)](https://npmjs.com/lotin-kirill)

Transliterator for Uzbek text with high accuracy, between the 1995 and 2026 Latin alphabets and Cyrillic. Used at [fayll.uz](https://fayll.uz/?utm_source=lotin-kirill&utm_medium=readme&utm_campaign=library)

### [Oʻzbek tilida oʻqish](https://github.com/diyorbek/lotin-kirill/blob/master/README_UZ.md)

## Installation

NPM

```
npm install lotin-kirill --save
```

Yarn

```bash
yarn add lotin-kirill
```

UNPKG

```html
<script src="https://unpkg.com/lotin-kirill/dist/index.umd.js"></script>
```

## Usage

```js
import { createTransliterator } from 'lotin-kirill';

const transliterator = createTransliterator();

transliterator.transliterate('Salom', { from: 'latin1995', to: 'cyrillic' }); // -> 'Салом'
transliterator.transliterate('Тошкент', { from: 'cyrillic', to: 'latin2026' }); // -> 'Toşkent'
```

The alphabets:

| Name        | Alphabet                                                      |
| ----------- | ------------------------------------------------------------- |
| `latin1995` | the Latin alphabet in use since 1995 (`sh`, `ch`, `oʻ`, `gʻ`) |
| `latin2026` | the 2026 Latin alphabet (`ş`, `ç`, `ö`, `ğ`)                  |
| `cyrillic`  | Cyrillic                                                      |

Any direction works, for example `{ from: 'latin2026', to: 'cyrillic' }`.

The library writes `oʻ` and `gʻ` with `ʻ` (U+02BB) and the apostrophe with `ʼ` (U+02BC), as the official spelling rules require. Input may use any look-alike: `'`, `‘`, `’`, `` ` ``.

Dates take a hyphen in Latin and a space in Cyrillic: `25-mart` ⇄ `25 март`, `1991-yil` ⇄ `1991 йил`, `1990-yillar` ⇄ `1990 йиллар`. Other numbers stay as they are: `5 yil` (five years) ⇄ `5 йил`.

The `-u` (`-yu` after a vowel) that links two words like "and" takes a hyphen in Latin and is joined to the first word in Cyrillic: `sen-u men` ⇄ `сену мен`, `katta-yu kichik` ⇄ `каттаю кичик`. The particle after a verb has a hyphen in both: `dedim-u, …` ⇄ `дедим-у, …`. From Cyrillic this goes by the ending of the word and its capital letter: a capitalized word stays whole inside a sentence (`пойтахти Могадишу катта`) and before another capitalized word (`Арзу Гейбулла`). At the start of a sentence a name that ends in `у` by itself still gets the hyphen (`Могадишу шаҳри` → `Mogadish-u shahri`), and so can a foreign word in lowercase; a pair of names (`Фарҳоду Ширин`) loses it. [`analyze`](#words-with-two-readings) reports these words at the start of a sentence. Add such a word as an [exception](#exceptional-words), whole (`Mogadishu`) or with its hyphen (`Farhod-u`).

A pair whose second part repeats the stem of a first part in -dan takes a hyphen in Cyrillic and a space in Latin: `тўғридан-тўғри` ⇄ `toʻgʻridan toʻgʻri`, `йилдан-йилга` ⇄ `yildan yilga`. Pairs of two stems keep the hyphen: `ундан-бундан` ⇄ `undan-bundan`. Latin writes a phrase as two words too, so from Latin a bare repeat gets the hyphen only for the stems that make such pairs, such as `koʻp`, `toʻgʻri` and `yangi`: `gapdan gap chiqdi` ⇄ `гапдан гап чиқди`. With -ga every stem does: `darsdan darsga` ⇄ `дарсдан-дарсга`.

Roman numerals stay as they are: `XX asr` ⇄ `XX аср`, `IV. Bob` ⇄ `IV. Боб`. From Latin to Cyrillic, one letter with a dot is an initial: `V. I. Lenin` → `В. И. Ленин`. Only `I.`, `V.` and `X.` at the start of a line are numerals, when no capital follows: `I. bob` → `I. боб`. A heading like `I. Kirish` looks the same as `I. Karimov`, so it becomes `И. Кириш`; [`analyze`](#words-with-two-readings) reports both.

No rule reads across a line break, so a long text can be converted line by line, or in chunks that end at a line break, with the same result as a whole.

### Detecting the alphabet

With `from: 'auto'`, each word is transliterated from the alphabet it's written in:

```js
transliterator.transliterate('Çoy ichdik', { from: 'auto', to: 'cyrillic' }); // -> 'Чой ичдик'
```

A word shows its alphabet through letters only that alphabet uses: any Cyrillic letter; `ş`, `ç`, `ö`, `ğ` for `latin2026`; `sh`, `ch`, `oʻ`, `gʻ` for `latin1995`. A word without them, like `kitob`, reads the same in both Latin alphabets. A line without any letters stays as it is. One ambiguity remains: in `latin2026`, `sh` can also be `s` + `h`, so give the source for words like `Ishoq`:

```js
transliterator.transliterate('Ishoq', { from: 'auto', to: 'cyrillic' }); // -> 'Ишоқ'
transliterator.transliterate('Ishoq', { from: 'latin2026', to: 'cyrillic' }); // -> 'Исҳоқ'
```

`detect` tells which alphabet a text is written in, going by the words that show it:

```js
transliterator.detect('Men bugun kitob öqidim'); // -> 'latin2026'
transliterator.detect('Салом'); // -> 'cyrillic'
transliterator.detect('Salom'); // -> 'latin1995', the same in both Latin alphabets
transliterator.detect('2026'); // -> undefined
```

CommonJS:

```js
const { createTransliterator } = require('lotin-kirill');
```

When using UNPKG distribution:

```html
<script src="https://unpkg.com/lotin-kirill/dist/index.umd.js"></script>
<script>
  const transliterator = lotinKirill.createTransliterator();

  transliterator.transliterate('Salom', { from: 'latin1995', to: 'cyrillic' }); // -> 'Салом'
</script>
```

### Exceptional words

Some words, mostly loanwords, don't follow the rules. The library comes with a list of about 1,100 of them, mostly from the spelling dictionary. It's a separate import, 12 KB gzipped, so the main bundle stays small:

```js
import { createTransliterator } from 'lotin-kirill';
import { exceptions } from 'lotin-kirill/exceptions';

const transliterator = createTransliterator({ exceptions });

transliterator.transliterate('litsey', { from: 'latin1995', to: 'cyrillic' }); // -> 'лицей' (not 'литсей')
```

The same import has a short list of abbreviations, kept apart so you choose whether to use it. In an abbreviation made of first letters, a word that starts with ё, я, ю or е gives a single `Y`:

```js
import { abbreviations, exceptions } from 'lotin-kirill/exceptions';

const transliterator = createTransliterator({
  exceptions: [...exceptions, ...abbreviations],
});

transliterator.transliterate('ЯТТ', { from: 'cyrillic', to: 'latin1995' }); // -> 'YTT' (not 'YATT')
transliterator.transliterate('YTT', { from: 'latin1995', to: 'cyrillic' }); // -> 'ЯТТ' (not 'ЙТТ')
```

With UNPKG, add `<script src="https://unpkg.com/lotin-kirill/dist/exceptions.umd.js"></script>` and use `lotinKirill.exceptions` and `lotinKirill.abbreviations`.

The list also has the first words of izofa phrases. In Latin the izofa after a vowel is `-yi`: `нуқтаи назар` → `nuqtayi nazar`, `дуои бад` → `duoyi bad`.

Your own words work the same way, with or without the list. Each word gives its spelling in at least two alphabets:

```js
import { createTransliterator } from 'lotin-kirill';

const transliterator = createTransliterator({
  exceptions: [
    { latin1995: 'oktabr', cyrillic: 'октябрь' },
    { latin1995: 'Chrome', cyrillic: 'Chrome', latin2026: 'Chrome' },
  ],
});

transliterator.transliterate('oktabr', { from: 'latin1995', to: 'cyrillic' }); // -> 'октябрь' (not 'октабр')
```

One entry works in both directions:

```js
transliterator.transliterate('октябрь', { from: 'cyrillic', to: 'latin1995' }); // -> 'oktabr' (not 'oktyabr')
```

A word spelled the same in two alphabets isn't transliterated between them:

```js
transliterator.transliterate('Chrome', { from: 'latin1995', to: 'latin2026' }); // -> 'Chrome' (not 'Çrome')
```

Exceptional words with suffixes are also detected.

**Variants of a word with prefixes should be added as separate exceptions!**

```js
transliterator.transliterate('октябрда', { from: 'cyrillic', to: 'latin1995' }); // -> 'oktabrda' (not 'oktyabrda')
```

You can add exceptions later, or remove all of them:

```js
transliterator.addExceptions([{ latin1995: 'nol', cyrillic: 'ноль' }]);
transliterator.clearExceptions();
```

### Words with two readings

Some words are spelled the same in one alphabet and differently in the other, and only the meaning tells which one it is: `tush` is `туш` (noon, a dream) or `тушь` (ink). `transliterate` has to pick one. `analyze` gives the same text and lists such words, so that a person can check them:

```js
transliterator.analyze('Qora tush oldim', {
  from: 'latin1995',
  to: 'cyrillic',
});
// -> {
//   text: 'Қора туш олдим',
//   ambiguities: [
//     { source: 'tush', sourceIndex: 5, result: 'туш', resultIndex: 5, alternatives: ['тушь'] },
//   ],
// }
```

`sourceIndex` is where the word starts in your text, `resultIndex` where it starts in the output. These words are reported:

| To       | Words                                                                      | Example                                         |
| -------- | -------------------------------------------------------------------------- | ----------------------------------------------- |
| Cyrillic | `tush`, `tol`, and `yod` with or without an ending                         | `yodni` → `ёдни` or `йодни`                     |
| Cyrillic | `I.`, `V.`, `X.` at the start of a line, before a capital                  | `I. Kirish` → `И. Кириш` or `I. Кириш`          |
| Cyrillic | a word in `-sa` with `-yu`, before a word                                  | `madrasa-yu masjid` → `мадраса-ю` or `мадрасаю` |
| Latin    | verb forms such as `ёққан`, `йиққан`, `сиққан`, `оққан`, `соққан`          | `ёққан` → `yoqqan` or `yogʻgan`                 |
| Latin    | a capitalized word in `-у`, `-ю` at the start of a sentence, before a word | `Могадишу шаҳри` → `Mogadish-u` or `Mogadishu`  |

The list isn't a check for every mistake: a foreign word that the library doesn't know isn't reported. An [exception](#exceptional-words) settles a word, so it's no longer reported. `analyze` reads the text twice and takes about twice as long as `transliterate`.

### Text in pieces

A Word, PowerPoint or Excel file keeps a paragraph in several pieces and starts a new one wherever the formatting changes, also in the middle of a word. Converted one by one, each piece takes its own edges for the edges of a word: a bold `Ҳ` followed by `еч ким` gives `Hyech kim`. `transliterateParts` reads the pieces as one text and gives each piece the output of its own letters, so every result can go back where its piece came from:

```js
const toLatin = { from: 'cyrillic', to: 'latin1995' };
const toCyrillic = { from: 'latin1995', to: 'cyrillic' };

transliterator.transliterateParts(['Ҳ', 'еч ким'], toLatin); // -> ['H', 'ech kim']
transliterator.transliterateParts(['o', 'ʻ', 'zbek'], toCyrillic); // -> ['ў', '', 'збек']
transliterator.transliterateParts(['2026', ' йил'], toLatin); // -> ['2026', '-yil']
```

Joined, the results are always what `transliterate` gives for the whole text. Letters that become one (`oʻ` → `ў`) go to the piece where they start, so the next piece may come back empty. A cut inside an exceptional word lands where the word reads the same as by the rules: `okt` + `abr` gives `окт` + `ябрь`.

### Migrating from 0.x

| 0.x                                              | 1.0                                                                                    |
| ------------------------------------------------ | -------------------------------------------------------------------------------------- |
| `new Transliterator([['oktabr', 'октябрь']])`    | `createTransliterator({ exceptions: [{ latin1995: 'oktabr', cyrillic: 'октябрь' }] })` |
| `t.toCyrillic(text)`, `t.textToCyrillic(text)`   | `t.transliterate(text, { from: 'latin1995', to: 'cyrillic' })`                         |
| `t.toLatin(text)`, `t.textToLatin(text)`         | `t.transliterate(text, { from: 'cyrillic', to: 'latin1995' })`                         |
| `t.toCyrillic(['…', '…'])`                       | `words.map((word) => t.transliterate(word, { from, to }))`                             |
| `t.extendExceptionals(pairs)`                    | `t.addExceptions(words)`                                                               |
| `t.purgeExceptionals()`                          | `t.clearExceptions()`                                                                  |
| `latinToCyrillic(word)`, `cyrillicToLatin(word)` | `createTransliterator().transliterate(word, { from, to })`                             |
| `lotinKirill.default` (UNPKG)                    | `lotinKirill.createTransliterator`                                                     |
