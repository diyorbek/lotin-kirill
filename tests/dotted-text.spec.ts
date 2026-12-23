import { describe, expect, test } from 'vitest';
import { createTransliterator } from '../src/index';

const t = createTransliterator();

describe('dotted Uzbek words', () => {
  test.each([
    ['J.Joʻrayev', 'Ж.Жўраев'],
    ['B.Toʻychiyev', 'Б.Тўйчиев'],
    ['ishladi.Toʻgʻri', 'ишлади.Тўғри'],
    ["J.Jo'rayev", 'Ж.Жўраев'],
    ['J. Joʻrayev', 'Ж. Жўраев'],
  ])('transliterates %s to Cyrillic', (text, expected) => {
    expect(t.transliterate(text, { from: 'latin1995', to: 'cyrillic' })).toBe(
      expected,
    );
  });

  test('transliterates a dotted Cyrillic name through to Latin 2026', () => {
    expect(
      t.transliterate('А.Мўминжон', { from: 'cyrillic', to: 'latin2026' }),
    ).toBe('A.Möminjon');
  });

  test.each([
    "'example.com'",
    'https://example.com/joʻrayev',
    'example.com/joʻrayev',
    "mailto:jo'rayev@example.com",
  ])('keeps the URL or email %s unchanged', (text) => {
    expect(t.transliterate(text, { from: 'latin1995', to: 'cyrillic' })).toBe(
      text,
    );
  });
});
