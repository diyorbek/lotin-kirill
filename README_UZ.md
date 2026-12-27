# Lotin-Kirill

[![](https://github.com/diyorbek/lotin-kirill/workflows/Build/badge.svg?branch=main)](https://github.com/diyorbek/lotin-kirill/actions)
[![](https://codecov.io/gh/diyorbek/lotin-kirill/branch/main/graph/badge.svg)](https://codecov.io/gh/diyorbek/lotin-kirill)
[![](https://img.shields.io/npm/v/lotin-kirill)](https://npmjs.com/lotin-kirill)
[![](https://img.shields.io/npm/types/lotin-kirill)](https://npmjs.com/lotin-kirill)
[![](https://img.shields.io/bundlephobia/minzip/lotin-kirill)](https://bundlephobia.com/result?p=lotin-kirill)
[![](https://img.shields.io/npm/l/lotin-kirill)](https://npmjs.com/lotin-kirill)

Oʻzbek tilidagi soʻzlarni yuqori aniqlikda transliteratsiya qiluvchi kutubxona. Soʻzlarni 1995 va 2026 yilgi lotin alifbolari hamda kirill alifbosi oʻrtasida oʻgirish.

### [Read in English](https://github.com/diyorbek/lotin-kirill/blob/master/README.md)

## Oʻrnatish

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

## Foydalanish

```js
import { createTransliterator } from 'lotin-kirill';

const transliterator = createTransliterator();

transliterator.transliterate('Salom', { from: 'latin1995', to: 'cyrillic' }); // -> 'Салом'
transliterator.transliterate('Тошкент', { from: 'cyrillic', to: 'latin2026' }); // -> 'Toşkent'
```

Alifbolar:

| Nomi        | Alifbo                                                                    |
| ----------- | ------------------------------------------------------------------------- |
| `latin1995` | 1995-yildan beri qoʻllanilayotgan lotin alifbosi (`sh`, `ch`, `oʻ`, `gʻ`) |
| `latin2026` | 2026-yilgi lotin alifbosi (`ş`, `ç`, `ö`, `ğ`)                            |
| `cyrillic`  | kirill alifbosi                                                           |

Istalgan yoʻnalishda oʻgirish mumkin, masalan `{ from: 'latin2026', to: 'cyrillic' }`.

Kutubxona `oʻ` va `gʻ` harflarini `ʻ` (U+02BB), tutuq belgisini esa `ʼ` (U+02BC) bilan yozadi, imlo qoidalari shuni talab qiladi. Kiritilgan matnda ularga oʻxshash istalgan belgi boʻlishi mumkin: `'`, `‘`, `’`, `` ` ``.

Sanalar lotinchada chiziqcha bilan, kirillchada boʻsh joy bilan yoziladi: `25-mart` ⇄ `25 март`, `1991-yil` ⇄ `1991 йил`, `1990-yillar` ⇄ `1990 йиллар`. Boshqa sonlar oʻzgarmaydi: `5 yil` (besh yil) ⇄ `5 йил`.

Ikki soʻzni “va” kabi bogʻlagan `-u` (unlidan keyin `-yu`) lotinchada chiziqcha bilan, kirillchada birinchi soʻzga qoʻshib yoziladi: `sen-u men` ⇄ `сену мен`, `katta-yu kichik` ⇄ `каттаю кичик`. Feʼldan keyingi yuklama ikkala yozuvda ham chiziqcha bilan yoziladi: `dedim-u, …` ⇄ `дедим-у, …`. Kirillchadan oʻgirishda bu soʻzning oxiriga va bosh harfiga qarab aniqlanadi: bosh harf bilan yozilgan soʻz gap ichida (`пойтахти Могадишу катта`) va bosh harf bilan yozilgan boshqa soʻzdan oldin (`Арзу Гейбулла`) chiziqchasiz qoladi. Gap boshida esa oʻzi `у` bilan tugaydigan ism baribir chiziqcha oladi (`Могадишу шаҳри` → `Mogadish-u shahri`), kichik harf bilan yozilgan chet soʻz ham olishi mumkin; juft ismlar (`Фарҳоду Ширин`) esa chiziqchasiz qoladi. Gap boshidagi bunday soʻzlarni [`analyze`](#ikki-xil-oʻqiladigan-soʻzlar) koʻrsatadi. Bunday soʻzni [istisno](#istisno-soʻzlar) sifatida qoʻshing: chiziqchasiz (`Mogadishu`) yoki chiziqchasi bilan (`Farhod-u`).

Birinchi qismi -dan qoʻshimchali takror soʻzlar kirillchada chiziqcha bilan, lotinchada ajratib yoziladi: `тўғридан-тўғри` ⇄ `toʻgʻridan toʻgʻri`, `йилдан-йилга` ⇄ `yildan yilga`. Oʻzagi boshqa-boshqa juft soʻzlar chiziqchani saqlaydi: `ундан-бундан` ⇄ `undan-bundan`. Lotinchada soʻz birikmasi ham ajratib yoziladi, shuning uchun lotinchadan qoʻshimchasiz takror faqat shunday juft hosil qiladigan oʻzaklarda chiziqcha oladi, masalan `koʻp`, `toʻgʻri`, `yangi`: `gapdan gap chiqdi` ⇄ `гапдан гап чиқди`. -ga bilan esa har qanday oʻzak oladi: `darsdan darsga` ⇄ `дарсдан-дарсга`.

Rim raqamlari oʻzgarmaydi: `XX asr` ⇄ `XX аср`, `IV. Bob` ⇄ `IV. Боб`. Lotindan kirillga oʻgirishda nuqtali bitta harf ismning bosh harfi hisoblanadi: `V. I. Lenin` → `В. И. Ленин`. Faqat qator boshidagi `I.`, `V.` va `X.` dan keyin bosh harf kelmasa, ular raqam boʻladi: `I. bob` → `I. боб`. `I. Kirish` kabi sarlavha `I. Karimov` bilan bir xil koʻrinadi, shuning uchun u `И. Кириш` boʻladi; [`analyze`](#ikki-xil-oʻqiladigan-soʻzlar) ikkalasini ham koʻrsatadi.

Hech bir qoida qator oxiridan oʻtib oʻqimaydi, shuning uchun uzun matnni qatorma-qator yoki qator oxirida tugaydigan boʻlaklarda oʻgirish mumkin: natija butun matnni oʻgirgandagi bilan bir xil boʻladi.

### Alifboni aniqlash

`from: 'auto'` berilsa, har bir soʻz oʻzi yozilgan alifbodan oʻgiriladi:

```js
transliterator.transliterate('Çoy ichdik', { from: 'auto', to: 'cyrillic' }); // -> 'Чой ичдик'
```

Soʻz oʻz alifbosini faqat oʻsha alifboda bor harflar orqali koʻrsatadi: istalgan kirill harfi; `latin2026` uchun `ş`, `ç`, `ö`, `ğ`; `latin1995` uchun `sh`, `ch`, `oʻ`, `gʻ`. Bunday harflari yoʻq soʻz, masalan `kitob`, ikkala lotin alifbosida bir xil yoziladi. Umuman harfi yoʻq qator oʻzgarmaydi. Bitta noaniqlik qoladi: `latin2026` da `sh` `s` + `h` ham boʻlishi mumkin, shuning uchun `Ishoq` kabi soʻzlar uchun manba alifboni koʻrsating:

```js
transliterator.transliterate('Ishoq', { from: 'auto', to: 'cyrillic' }); // -> 'Ишоқ'
transliterator.transliterate('Ishoq', { from: 'latin2026', to: 'cyrillic' }); // -> 'Исҳоқ'
```

`detect` matn qaysi alifboda yozilganini, buni koʻrsatadigan soʻzlar boʻyicha aniqlaydi:

```js
transliterator.detect('Men bugun kitob öqidim'); // -> 'latin2026'
transliterator.detect('Салом'); // -> 'cyrillic'
transliterator.detect('Salom'); // -> 'latin1995', ikkala lotin alifbosida bir xil
transliterator.detect('2026'); // -> undefined
```

CommonJS:

```js
const { createTransliterator } = require('lotin-kirill');
```

UNPKG orqali ulaganda:

```html
<script src="https://unpkg.com/lotin-kirill/dist/index.umd.js"></script>
<script>
  const transliterator = lotinKirill.createTransliterator();

  transliterator.transliterate('Salom', { from: 'latin1995', to: 'cyrillic' }); // -> 'Салом'
</script>
```

### Istisno soʻzlar

Baʼzi soʻzlar, asosan oʻzlashma soʻzlar, qoidalarga boʻysunmaydi. Kutubxonada shunday 1100 ga yaqin soʻz roʻyxati bor, ular asosan imlo lugʻatidan olingan. Asosiy toʻplam kichik qolishi uchun roʻyxat alohida import qilinadi (gzip bilan 12 KB):

```js
import { createTransliterator } from 'lotin-kirill';
import { exceptions } from 'lotin-kirill/exceptions';

const transliterator = createTransliterator({ exceptions });

transliterator.transliterate('litsey', { from: 'latin1995', to: 'cyrillic' }); // -> 'лицей' ('литсей' emas)
```

UNPKG bilan `<script src="https://unpkg.com/lotin-kirill/dist/exceptions.umd.js"></script>` ni qoʻshing va `lotinKirill.exceptions` dan foydalaning.

Roʻyxatda izofali birikmalarning birinchi soʻzlari ham bor. Lotin yozuvida unli bilan tugagan soʻzga izofa `-yi` shaklida qoʻshiladi: `нуқтаи назар` → `nuqtayi nazar`, `дуои бад` → `duoyi bad`.

Oʻz soʻzlaringiz ham xuddi shunday qoʻshiladi, roʻyxat bilan yoki usiz. Har bir soʻz kamida ikki alifbodagi yozilishi bilan beriladi:

```js
import { createTransliterator } from 'lotin-kirill';

const transliterator = createTransliterator({
  exceptions: [
    { latin1995: 'oktabr', cyrillic: 'октябрь' },
    { latin1995: 'Chrome', cyrillic: 'Chrome', latin2026: 'Chrome' },
  ],
});

transliterator.transliterate('oktabr', { from: 'latin1995', to: 'cyrillic' }); // -> 'октябрь' ('октабр' emas)
```

Bitta yozuv ikkala yoʻnalish uchun yetarli:

```js
transliterator.transliterate('октябрь', { from: 'cyrillic', to: 'latin1995' }); // -> 'oktabr' ('oktyabr' emas)
```

Ikki alifboda bir xil yoziladigan soʻz ular orasida oʻgirilmaydi:

```js
transliterator.transliterate('Chrome', { from: 'latin1995', to: 'latin2026' }); // -> 'Chrome' ('Çrome' emas)
```

Istisno soʻzlar qoʻshimcha qoʻshilgan holatda ham toʻgʻri oʻgiriladi.

**Faqat old qoʻshimchalar bundan mustasno!** Soʻzning old qoʻshimcha qoʻshilgan varianti alohida istisno sifatida qoʻshilishi kerak.

```js
transliterator.transliterate('октябрда', { from: 'cyrillic', to: 'latin1995' }); // -> 'oktabrda' ('oktyabrda' emas)
```

Istisnolarni keyinroq qoʻshish yoki hammasini oʻchirish mumkin:

```js
transliterator.addExceptions([{ latin1995: 'nol', cyrillic: 'ноль' }]);
transliterator.clearExceptions();
```

### Ikki xil oʻqiladigan soʻzlar

Baʼzi soʻzlar bir alifboda bir xil, ikkinchisida har xil yoziladi va qaysi biri ekanini faqat maʼnosi koʻrsatadi: `tush` — `туш` (tush payti, uyqudagi tush) yoki `тушь` (siyoh). `transliterate` ulardan birini tanlaydi. `analyze` xuddi shu matnni beradi va bunday soʻzlarni sanab oʻtadi, ularni odam tekshirishi mumkin:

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

`sourceIndex` — soʻz berilgan matnda, `resultIndex` — natijada boshlangan joy. Quyidagi soʻzlar koʻrsatiladi:

| Yoʻnalish | Soʻzlar                                                                                | Misol                                             |
| --------- | -------------------------------------------------------------------------------------- | ------------------------------------------------- |
| kirillga  | `tush`, `tol`, shuningdek `yod` (qoʻshimcha bilan ham)                                 | `yodni` → `ёдни` yoki `йодни`                     |
| kirillga  | qator boshida, bosh harfdan oldin kelgan `I.`, `V.`, `X.`                              | `I. Kirish` → `И. Кириш` yoki `I. Кириш`          |
| kirillga  | boshqa soʻzdan oldin kelgan, `-sa` bilan tugab `-yu` olgan soʻz                        | `madrasa-yu masjid` → `мадраса-ю` yoki `мадрасаю` |
| lotinga   | `ёққан`, `йиққан`, `сиққан`, `оққан`, `соққан` kabi feʼl shakllari                     | `ёққан` → `yoqqan` yoki `yogʻgan`                 |
| lotinga   | gap boshida, boshqa soʻzdan oldin kelgan, bosh harfli va `-у`, `-ю` bilan tugagan soʻz | `Могадишу шаҳри` → `Mogadish-u` yoki `Mogadishu`  |

Bu roʻyxat hamma xatoni koʻrsatmaydi: kutubxona bilmaydigan chet soʻz unga kirmaydi. [Istisno](#istisno-soʻzlar) sifatida qoʻshilgan soʻz aniq hisoblanadi va endi koʻrsatilmaydi. `analyze` matnni ikki marta oʻqiydi, shuning uchun `transliterate` dan taxminan ikki barobar sekin.

### Boʻlaklarga boʻlingan matn

Word, PowerPoint yoki Excel fayli xatboshini bir necha boʻlakda saqlaydi va formatlash oʻzgargan joyda, hatto soʻz oʻrtasida ham, yangi boʻlak boshlaydi. Boʻlaklar alohida oʻgirilsa, har biri oʻz chetini soʻz cheti deb oʻqiydi: qalin `Ҳ` va undan keyingi `еч ким` `Hyech kim` boʻlib qoladi. `transliterateParts` boʻlaklarni bitta matn sifatida oʻqiydi va har bir boʻlakka oʻz harflaridan chiqqan natijani beradi, shunda har bir natijani boʻlagi olingan joyga qaytarish mumkin:

```js
const toLatin = { from: 'cyrillic', to: 'latin1995' };
const toCyrillic = { from: 'latin1995', to: 'cyrillic' };

transliterator.transliterateParts(['Ҳ', 'еч ким'], toLatin); // -> ['H', 'ech kim']
transliterator.transliterateParts(['o', 'ʻ', 'zbek'], toCyrillic); // -> ['ў', '', 'збек']
transliterator.transliterateParts(['2026', ' йил'], toLatin); // -> ['2026', '-yil']
```

Natijalar birlashtirilsa, doim butun matn uchun `transliterate` beradigan natija chiqadi. Bitta harfga aylanadigan harflar (`oʻ` → `ў`) ular boshlangan boʻlakka tushadi, shuning uchun keyingi boʻlak boʻsh qaytishi mumkin. Istisno soʻz ichidagi chegara soʻz qoidalar boʻyicha oʻgirilgandagi bilan bir xil oʻqiladigan joyga tushadi: `okt` + `abr` → `окт` + `ябрь`.

### 0.x versiyadan oʻtish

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
