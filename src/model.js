// Pure data model + persistence helpers (no DOM) so it is unit-testable.
export const STORAGE_KEY = 'pastel-3d-journal:v1';
export const COVER_COLORS = ['#f7a8b8', '#a8d8c8', '#a8c8ec', '#cdb4e8', '#f9d976', '#f4b183', '#9fd8df', '#e8a2c0'];
export const STICKERS = ['🌸','⭐','🦋','🐧','🌙','☁️','🍓','🧸','🎀','🌈','💖','🍀','🐱','🌻','✨','🫧','🍰','🎨','📚','🕯️','🌿','🦄','💌','🍉'];

let counter = 0;
export function uid(prefix = 'id') {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}-${counter.toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
export const isoDay = (d = new Date()) => {
  const x = new Date(d); x.setHours(12, 0, 0, 0);
  return x.toISOString().slice(0, 10);
};
export function addDays(iso, n) {
  const d = new Date(`${iso}T12:00:00`); d.setDate(d.getDate() + n); return isoDay(d);
}
export function weekDays(iso) {
  const d = new Date(`${iso}T12:00:00`);
  const mondayOffset = (d.getDay() + 6) % 7;
  const monday = addDays(iso, -mondayOffset);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

export function makePage(title = '', entries = []) {
  return { id: uid('page'), title, body: '', entries, stickers: [] };
}
export function makeEntry(text, type = 'task') {
  return { id: uid('entry'), text, type, done: false };
}
export function makeBook({ title, collection = '', color = COVER_COLORS[0], pattern = 'dots' } = {}) {
  return {
    id: uid('book'), title: title || '', collection, color, pattern,
    coverLayers: [], pages: [makePage('')], createdAt: Date.now(),
  };
}

export function seedState(t) {
  const cols = [t('seedCol1'), t('seedCol2'), t('seedCol3')];
  const books = [
    makeBook({ title: t('seedBook1'), collection: cols[0], color: COVER_COLORS[0], pattern: 'dots' }),
    makeBook({ title: t('seedBook2'), collection: cols[0], color: COVER_COLORS[3], pattern: 'stars' }),
    makeBook({ title: t('seedBook3'), collection: cols[1], color: COVER_COLORS[2], pattern: 'grid' }),
    makeBook({ title: t('seedBook4'), collection: cols[2], color: COVER_COLORS[1], pattern: 'waves' }),
    makeBook({ title: t('seedBook5'), collection: cols[0], color: COVER_COLORS[4], pattern: 'dots' }),
    makeBook({ title: t('seedBook6'), collection: cols[1], color: COVER_COLORS[5], pattern: 'stars' }),
  ];
  books[0].pages = [
    { ...makePage(t('seedPage1')), entries: [makeEntry(t('seedEntry1')), makeEntry(t('seedEntry2')), makeEntry(t('seedEntry3'), 'note')] },
    makePage(''), makePage(''),
  ];
  books[0].coverLayers = [{ id: uid('layer'), kind: 'sticker', value: '🌸', x: 62, y: 18, size: 44, rotate: -8 }];
  books[1].coverLayers = [{ id: uid('layer'), kind: 'sticker', value: '🌙', x: 60, y: 16, size: 42, rotate: 6 }];
  const today = isoDay();
  return {
    version: 1, lang: 'fa', theme: 'rose', onboarded: false,
    collections: cols, books,
    planner: { [today]: [{ id: uid('plan'), text: t('seedEntry1'), done: false }] },
    habits: [t('seedHabit1'), t('seedHabit2'), t('seedHabit3')].map((name) => ({ id: uid('habit'), name, days: {} })),
    moods: {},
  };
}

export function normalizeState(raw, t) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.books)) return seedState(t);
  const base = seedState(t);
  return {
    ...base, ...raw,
    books: raw.books.map((b) => ({
      ...makeBook({}), ...b,
      pages: Array.isArray(b.pages) && b.pages.length ? b.pages.map((p) => ({ ...makePage(''), ...p, entries: p.entries || [], stickers: p.stickers || [] })) : [makePage('')],
      coverLayers: b.coverLayers || [],
    })),
    collections: Array.isArray(raw.collections) ? raw.collections : base.collections,
    planner: raw.planner || {}, habits: raw.habits || [], moods: raw.moods || {},
  };
}

export function searchAll(state, query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const out = [];
  for (const book of state.books) {
    if (book.title.toLowerCase().includes(q)) out.push({ kind: 'book', bookId: book.id, label: book.title });
    book.pages.forEach((page, i) => {
      const hay = [page.title, page.body, ...page.entries.map((e) => e.text)].join(' ').toLowerCase();
      if (hay.includes(q)) out.push({ kind: 'page', bookId: book.id, pageIndex: i, label: `${book.title} — ${page.title || `#${i + 1}`}` });
    });
  }
  return out.slice(0, 30);
}

export function habitStreak(habit, todayIso) {
  let streak = 0; let cursor = todayIso;
  if (!habit.days[cursor]) cursor = addDays(cursor, -1); // today not done yet doesn't break streak
  while (habit.days[cursor]) { streak += 1; cursor = addDays(cursor, -1); }
  return streak;
}

export function createStore(storage, t) {
  let state;
  try { state = normalizeState(JSON.parse(storage.getItem(STORAGE_KEY)), t); }
  catch { state = seedState(t); }
  const listeners = new Set();
  const save = () => { try { storage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* quota */ } };
  return {
    get state() { return state; },
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    update(mutator) { mutator(state); save(); listeners.forEach((fn) => fn(state)); },
    replace(next) { state = normalizeState(next, t); save(); listeners.forEach((fn) => fn(state)); },
    save,
  };
}
