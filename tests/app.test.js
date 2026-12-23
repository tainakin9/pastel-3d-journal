import test from 'node:test';
import assert from 'node:assert/strict';
import { STRINGS, t, dirFor, fmtDate } from '../src/i18n.js';
import { seedState, normalizeState, searchAll, habitStreak, createStore, isoDay, addDays, weekDays } from '../src/model.js';

test('i18n key parity fa/en and no empty strings', () => {
  assert.deepEqual(Object.keys(STRINGS.fa).sort(), Object.keys(STRINGS.en).sort());
  for (const lang of ['fa', 'en']) for (const [k, v] of Object.entries(STRINGS[lang])) {
    assert.equal(typeof v, 'string', `${lang}.${k}`);
    assert.ok(v.trim().length > 0, `${lang}.${k} empty`);
  }
  assert.equal(dirFor('fa'), 'rtl'); assert.equal(dirFor('en'), 'ltr');
  assert.ok(fmtDate('fa', new Date('2026-12-23T12:00:00')).length > 3);
});

test('seed + normalize + search', () => {
  const s = seedState((k) => t('en', k));
  assert.equal(s.books.length, 6);
  assert.ok(s.books[0].pages[0].entries.length >= 3);
  assert.equal(normalizeState(null, (k) => t('en', k)).books.length, 6);
  assert.equal(normalizeState({ books: [{ title: 'X' }] }, (k) => t('en', k)).books[0].pages.length, 1);
  const hits = searchAll(s, 'morning');
  assert.ok(hits.some((h) => h.kind === 'book'));
  assert.equal(searchAll(s, 'zzzz-nope').length, 0);
});

test('store persists to storage and reloads', () => {
  const mem = new Map();
  const storage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  const a = createStore(storage, (k) => t('en', k));
  a.update((s) => { s.lang = 'en'; s.books[0].title = 'Changed'; });
  const b = createStore(storage, (k) => t('en', k));
  assert.equal(b.state.lang, 'en');
  assert.equal(b.state.books[0].title, 'Changed');
});

test('habit streak and week helpers', () => {
  const today = isoDay();
  const habit = { days: { [today]: true, [addDays(today, -1)]: true, [addDays(today, -2)]: true, [addDays(today, -4)]: true } };
  assert.equal(habitStreak(habit, today), 3);
  const notYet = { days: { [addDays(today, -1)]: true, [addDays(today, -2)]: true } };
  assert.equal(habitStreak(notYet, today), 2);
  assert.equal(weekDays(today).length, 7);
});
