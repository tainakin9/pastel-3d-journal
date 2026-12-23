import '@fontsource/vazirmatn/400.css';
import '@fontsource/vazirmatn/600.css';
import '@fontsource/vazirmatn/800.css';
import './styles.css';
import { STRINGS, t, dirFor, fmtNumber, fmtDate, fmtDayMonth } from './i18n.js';
import {
  createStore, makeBook, makePage, makeEntry, uid, isoDay, addDays, weekDays,
  searchAll, habitStreak, COVER_COLORS, STICKERS, seedState,
} from './model.js';

const store = createStore(window.localStorage, (k) => t('fa', k));
const ui = {
  view: 'library', openBookId: null, pageIndex: 0, flip: '',
  plannerMode: 'daily', plannerDate: isoDay(),
  studioBookId: null, search: '', collection: '', selectedLayer: null, layerCtx: null,
  toast: '',
};
const $app = document.getElementById('app');
const lang = () => store.state.lang;
const T = (k) => t(lang(), k);
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const bookById = (id) => store.state.books.find((b) => b.id === id);
function silent(mutator) { mutator(store.state); store.save(); flashSaved(); }
function flashSaved() {
  const el = document.querySelector('.save-state');
  if (el) { el.textContent = `✓ ${T('autosaved')}`; el.classList.add('show'); }
}
function toast(msg) { ui.toast = msg; render(); setTimeout(() => { ui.toast = ''; render(); }, 2200); }

function patternClass(p) { return `pattern-${p || 'none'}`; }
function layerHtml(layer, ctx) {
  const sel = ui.selectedLayer === layer.id && ui.layerCtx === ctx ? ' selected' : '';
  const inner = layer.kind === 'sticker'
    ? `<span class="die-cut">${esc(layer.value)}</span>`
    : `<span class="cover-text-layer">${esc(layer.value)}</span>`;
  return `<div class="layer${sel}" data-layer="${layer.id}" data-ctx="${ctx}" role="button" tabindex="0"
    style="inset-inline-start:${layer.x}%;top:${layer.y}%;font-size:${layer.size}px;transform:rotate(${layer.rotate || 0}deg)">${inner}</div>`;
}
function layerTools(ctx) {
  if (!ui.selectedLayer || ui.layerCtx !== ctx) return '';
  return `<div class="layer-tools">
    <button data-action="layer-bigger">${T('bigger')}</button>
    <button data-action="layer-smaller">${T('smaller')}</button>
    <button data-action="layer-rotate">${T('rotate')}</button>
    <button data-action="layer-remove" class="danger">${T('remove')}</button></div>`;
}
function layersOf(ctx) {
  if (ctx === 'page') { const b = bookById(ui.openBookId); return b?.pages[ui.pageIndex]?.stickers || []; }
  const b = bookById(ui.studioBookId); return b?.coverLayers || [];
}

function book3dHtml(book) {
  const layers = book.coverLayers.map((l) => layerHtml(l, 'shelf')).join('');
  return `<button class="book3d" data-action="open-book" data-id="${book.id}" aria-label="${esc(book.title || T('untitled'))}">
    <span class="book-spine" style="background:${book.color}"><span class="spine-title">${esc(book.title || T('untitled'))}</span></span>
    <span class="book-cover ${patternClass(book.pattern)}" style="background-color:${book.color}">
      <span class="cover-frame"><span class="cover-title">${esc(book.title || T('untitled'))}</span>
      <span class="cover-sub">${esc(book.collection || '')}</span></span>${layers}
    </span>
    <span class="book-pages-edge"></span>
  </button>`;
}

function libraryHtml() {
  const s = store.state;
  const results = ui.search ? searchAll(s, ui.search) : [];
  const books = s.books.filter((b) => !ui.collection || b.collection === ui.collection);
  const shelves = [];
  for (let i = 0; i < books.length; i += 4) shelves.push(books.slice(i, i + 4));
  return `<section class="view">
    <div class="toolbar">
      <input class="search" type="search" data-input="search" placeholder="${T('searchPlaceholder')}" value="${esc(ui.search)}" />
      <select data-input="collection-filter" aria-label="${T('collection')}">
        <option value="">${T('allCollections')}</option>
        ${s.collections.map((c) => `<option ${ui.collection === c ? 'selected' : ''} value="${esc(c)}">${esc(c)}</option>`).join('')}
      </select>
      <button class="primary" data-action="new-book">＋ ${T('newBook')}</button>
      <button data-action="new-collection">＋ ${T('newCollection')}</button>
    </div>
    ${ui.search ? `<div class="card"><h3>${T('searchResults')}</h3>
      ${results.length ? results.map((r) => `<button class="row-btn" data-action="search-go" data-book="${r.bookId}" data-page="${r.pageIndex ?? 0}">${r.kind === 'book' ? '📕' : '📄'} ${esc(r.label)}</button>`).join('') : `<p class="muted">${T('noResults')}</p>`}
    </div>` : ''}
    <p class="hint">${T('shelfHint')}</p>
    <div class="bookshelf">
      ${shelves.map((row) => `<div class="shelf"><div class="shelf-books">${row.map(book3dHtml).join('')}</div><div class="shelf-board"></div></div>`).join('') || `<p class="muted">${T('noResults')}</p>`}
    </div>
    <div class="book-list">
      ${books.map((b) => `<div class="card book-row">
        <span class="swatch" style="background:${b.color}"></span>
        <div class="grow"><strong>${esc(b.title || T('untitled'))}</strong>
        <div class="muted">${esc(b.collection || '')} · ${fmtNumber(lang(), b.pages.length)} ${T('pages')}</div></div>
        <button data-action="open-book" data-id="${b.id}">${T('open')}</button>
        <button data-action="rename-book" data-id="${b.id}">${T('rename')}</button>
        <button class="danger" data-action="delete-book" data-id="${b.id}">${T('delete')}</button>
      </div>`).join('')}
    </div>
  </section>`;
}

function editorHtml() {
  const book = bookById(ui.openBookId);
  if (!book) return libraryHtml();
  ui.pageIndex = Math.min(ui.pageIndex, book.pages.length - 1);
  const page = book.pages[ui.pageIndex];
  const done = page.entries.filter((e) => e.done).length;
  return `<section class="view editor">
    <div class="toolbar">
      <button data-action="close-book">← ${T('backToShelf')}</button>
      <strong class="grow">${esc(book.title || T('untitled'))}</strong>
      <span class="save-state">✓ ${T('autosaved')}</span>
    </div>
    <div class="open-book ${ui.flip}" key="${page.id}">
      <div class="hardcover ${patternClass(book.pattern)}" style="background-color:${book.color}">
        <span class="cover-title">${esc(book.title || T('untitled'))}</span>
      </div>
      <div class="paper" data-paper>
        ${page.stickers.map((l) => layerHtml(l, 'page')).join('')}
        <input class="page-title" data-input="page-title" placeholder="${T('pageTitle')}" value="${esc(page.title)}" />
        <textarea class="page-body" data-input="page-body" rows="4" placeholder="${T('writeHere')}">${esc(page.body)}</textarea>
        <ul class="entries">
          ${page.entries.map((e) => `<li class="entry ${e.done ? 'done' : ''}">
            <button class="check" data-action="toggle-entry" data-id="${e.id}" aria-label="${T('doneCount')}">${e.type === 'task' ? (e.done ? '☑' : '☐') : e.type === 'event' ? '○' : '—'}</button>
            <input class="entry-text" data-input="entry-text" data-id="${e.id}" value="${esc(e.text)}" />
            <span class="tag">${T(e.type)}</span>
            <button class="icon danger" data-action="delete-entry" data-id="${e.id}">✕</button>
          </li>`).join('')}
        </ul>
        <div class="muted">${fmtNumber(lang(), page.entries.length)} ${T('entriesCount')} · ${fmtNumber(lang(), done)} ${T('doneCount')}</div>
      </div>
    </div>
    ${layerTools('page')}
    <form class="add-row" data-form="add-entry">
      <select name="type"><option value="task">${T('task')}</option><option value="event">${T('event')}</option><option value="note">${T('note')}</option></select>
      <input name="text" required placeholder="${T('entryPlaceholder')}" />
      <button class="primary">${T('addEntry')}</button>
    </form>
    <div class="card">
      <h3>${T('stickers')}</h3><p class="hint">${T('tapStickerHint')}</p>
      <div class="sticker-grid">${STICKERS.map((s) => `<button class="sticker-btn" data-action="add-sticker" data-value="${s}"><span class="die-cut">${s}</span></button>`).join('')}</div>
    </div>
    <div class="page-nav">
      <button data-action="prev-page" ${ui.pageIndex === 0 ? 'disabled' : ''}>‹ ${T('prevPage')}</button>
      <span>${T('page')} ${fmtNumber(lang(), ui.pageIndex + 1)} / ${fmtNumber(lang(), book.pages.length)}</span>
      <button data-action="next-page" ${ui.pageIndex >= book.pages.length - 1 ? 'disabled' : ''}>${T('nextPage')} ›</button>
      <button data-action="add-page">＋ ${T('addPage')}</button>
      <button class="danger" data-action="delete-page">${T('deletePage')}</button>
    </div>
  </section>`;
}

function planListHtml(iso) {
  const items = store.state.planner[iso] || [];
  if (!items.length) return `<p class="muted">${T('noPlans')}</p>`;
  return `<ul class="entries">${items.map((p) => `<li class="entry ${p.done ? 'done' : ''}">
    <button class="check" data-action="toggle-plan" data-date="${iso}" data-id="${p.id}">${p.done ? '☑' : '☐'}</button>
    <span class="grow">${esc(p.text)}</span>
    <button class="icon danger" data-action="delete-plan" data-date="${iso}" data-id="${p.id}">✕</button></li>`).join('')}</ul>`;
}
function plannerHtml() {
  const iso = ui.plannerDate;
  const date = new Date(`${iso}T12:00:00`);
  let body = '';
  if (ui.plannerMode === 'daily') {
    body = `<div class="card"><h3>${fmtDate(lang(), date)}</h3>${planListHtml(iso)}
      <form class="add-row" data-form="add-plan"><input name="text" required placeholder="${T('plannerPlaceholder')}" />
      <button class="primary">${T('addEntry')}</button></form></div>`;
  } else if (ui.plannerMode === 'weekly') {
    body = `<p class="hint">${T('weekOf')} ${fmtDayMonth(lang(), new Date(`${weekDays(iso)[0]}T12:00:00`))}</p>
      <div class="week-grid">${weekDays(iso).map((d) => `<div class="card day-card ${d === isoDay() ? 'is-today' : ''}">
        <button class="day-head" data-action="goto-day" data-date="${d}">${fmtDate(lang(), new Date(`${d}T12:00:00`), { weekday: 'short', day: 'numeric', month: 'short' })}</button>
        ${planListHtml(d)}</div>`).join('')}</div>`;
  } else {
    const first = new Date(date.getFullYear(), date.getMonth(), 1, 12);
    const daysInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    const offset = (first.getDay() + 6) % 7;
    const cells = [];
    for (let i = 0; i < offset; i++) cells.push('<span></span>');
    for (let d = 1; d <= daysInMonth; d++) {
      const cellIso = isoDay(new Date(date.getFullYear(), date.getMonth(), d, 12));
      const count = (store.state.planner[cellIso] || []).length;
      cells.push(`<button class="cal-cell ${cellIso === isoDay() ? 'is-today' : ''} ${cellIso === iso ? 'selected' : ''}" data-action="goto-day" data-date="${cellIso}">
        ${fmtNumber(lang(), d)}${count ? `<span class="dots">${'•'.repeat(Math.min(count, 3))}</span>` : ''}</button>`);
    }
    body = `<div class="card"><h3>${fmtDate(lang(), date, { month: 'long', year: 'numeric' })}</h3>
      <div class="cal-grid">${cells.join('')}</div></div>`;
  }
  return `<section class="view">
    <div class="segmented">
      ${['daily', 'weekly', 'monthly'].map((m) => `<button class="${ui.plannerMode === m ? 'active' : ''}" data-action="planner-mode" data-mode="${m}">${T(m)}</button>`).join('')}
    </div>
    <div class="toolbar">
      <button data-action="planner-shift" data-days="-7">‹‹</button>
      <button data-action="planner-shift" data-days="-1">‹</button>
      <button data-action="planner-today">${T('today')}</button>
      <input type="date" data-input="planner-date" value="${iso}" />
      <button data-action="planner-shift" data-days="1">›</button>
      <button data-action="planner-shift" data-days="7">››</button>
    </div>${body}</section>`;
}

const MOODS = [
  { v: 1, face: '😖', key: 'moodAwful' }, { v: 2, face: '😕', key: 'moodLow' },
  { v: 3, face: '😐', key: 'moodOkay' }, { v: 4, face: '🙂', key: 'moodGood' },
  { v: 5, face: '🤩', key: 'moodGreat' },
];
function trackersHtml() {
  const s = store.state; const today = isoDay(); const week = weekDays(today);
  const history = Array.from({ length: 14 }, (_, i) => addDays(today, i - 13));
  return `<section class="view">
    <div class="card"><h3>${T('habits')}</h3>
      ${s.habits.map((h) => `<div class="habit-row">
        <div class="grow"><strong>${esc(h.name)}</strong>
        <div class="muted">🔥 ${fmtNumber(lang(), habitStreak(h, today))} ${T('streak')}</div></div>
        <div class="habit-days">${week.map((d) => `<button class="habit-day ${h.days[d] ? 'on' : ''} ${d === today ? 'is-today' : ''}"
          data-action="toggle-habit" data-id="${h.id}" data-date="${d}"
          title="${fmtDayMonth(lang(), new Date(`${d}T12:00:00`))}">${fmtNumber(lang(), new Date(`${d}T12:00:00`).getDate())}</button>`).join('')}</div>
        <button class="icon danger" data-action="delete-habit" data-id="${h.id}">✕</button>
      </div>`).join('')}
      <form class="add-row" data-form="add-habit"><input name="name" required placeholder="${T('habitPlaceholder')}" />
      <button class="primary">${T('addHabit')}</button></form>
    </div>
    <div class="card"><h3>${T('mood')}</h3><p>${T('howMood')}</p>
      <div class="mood-row">${MOODS.map((m) => `<button class="mood-btn ${s.moods[today] === m.v ? 'active' : ''}" data-action="set-mood" data-value="${m.v}">
        <span class="mood-face">${m.face}</span><span>${T(m.key)}</span></button>`).join('')}</div>
      <h4>${T('moodHistory')}</h4>
      <div class="mood-chart">${history.map((d) => {
        const v = s.moods[d] || 0;
        return `<div class="mood-bar-wrap" title="${fmtDayMonth(lang(), new Date(`${d}T12:00:00`))}">
          <div class="mood-bar" style="height:${v ? v * 18 : 4}px"></div>
          <span>${fmtNumber(lang(), new Date(`${d}T12:00:00`).getDate())}</span></div>`;
      }).join('')}</div>
    </div></section>`;
}

function studioHtml() {
  const s = store.state;
  if (!ui.studioBookId || !bookById(ui.studioBookId)) ui.studioBookId = s.books[0]?.id;
  const book = bookById(ui.studioBookId);
  if (!book) return `<section class="view"><p class="muted">${T('noResults')}</p></section>`;
  return `<section class="view">
    <label>${T('selectBook')}
      <select data-input="studio-book">${s.books.map((b) => `<option value="${b.id}" ${b.id === book.id ? 'selected' : ''}>${esc(b.title || T('untitled'))}</option>`).join('')}</select>
    </label>
    <div class="studio-grid">
      <div class="cover-preview ${patternClass(book.pattern)}" data-cover style="background-color:${book.color}">
        <div class="cover-frame"><div class="cover-title">${esc(book.title || T('untitled'))}</div>
        <div class="cover-sub">${esc(book.collection || '')}</div></div>
        ${book.coverLayers.map((l) => layerHtml(l, 'cover')).join('')}
      </div>
      <div class="card">
        <label>${T('bookTitle')}<input data-input="studio-title" value="${esc(book.title)}" /></label>
        <label>${T('collection')}
          <select data-input="studio-collection"><option value=""></option>
          ${s.collections.map((c) => `<option ${book.collection === c ? 'selected' : ''} value="${esc(c)}">${esc(c)}</option>`).join('')}</select></label>
        <h4>${T('coverColor')}</h4>
        <div class="swatches">${COVER_COLORS.map((c) => `<button class="swatch big ${book.color === c ? 'active' : ''}" style="background:${c}" data-action="cover-color" data-color="${c}" aria-label="${c}"></button>`).join('')}
          <input type="color" data-input="cover-color-custom" value="${book.color}" aria-label="${T('coverColor')}" /></div>
        <h4>${T('pattern')}</h4>
        <div class="segmented wrap">${['none', 'dots', 'stars', 'waves', 'grid'].map((p) => `<button class="${book.pattern === p ? 'active' : ''}" data-action="cover-pattern" data-pattern="${p}">${T(`pattern${p[0].toUpperCase()}${p.slice(1)}`)}</button>`).join('')}</div>
        <form class="add-row" data-form="add-cover-text"><input name="text" required placeholder="${T('coverText')}" />
          <button class="primary">${T('addText')}</button></form>
        <p class="hint">${T('dragHint')}</p>
        ${layerTools('cover')}
      </div>
    </div>
    <div class="card"><h3>${T('stickers')}</h3>
      <div class="sticker-grid">${STICKERS.map((st) => `<button class="sticker-btn" data-action="add-cover-sticker" data-value="${st}"><span class="die-cut">${st}</span></button>`).join('')}</div>
    </div></section>`;
}

function settingsHtml() {
  const s = store.state;
  return `<section class="view">
    <div class="card"><h3>${T('language')}</h3>
      <div class="segmented">
        <button class="${s.lang === 'fa' ? 'active' : ''}" data-action="set-lang" data-lang="fa">${T('persian')}</button>
        <button class="${s.lang === 'en' ? 'active' : ''}" data-action="set-lang" data-lang="en">${T('english')}</button>
      </div></div>
    <div class="card"><h3>${T('theme')}</h3>
      <div class="segmented wrap">${['rose', 'mint', 'sky', 'lavender'].map((th) => `<button class="${s.theme === th ? 'active' : ''}" data-action="set-theme" data-theme="${th}">${T(`theme${th[0].toUpperCase()}${th.slice(1)}`)}</button>`).join('')}</div></div>
    <div class="card"><h3>${T('data')}</h3><p class="muted">${T('about')}</p>
      <div class="toolbar">
        <button data-action="export">${T('exportData')}</button>
        <label class="file-btn">${T('importData')}<input type="file" accept="application/json" data-input="import" hidden /></label>
        <button class="danger" data-action="reset">${T('resetData')}</button>
      </div></div>
    <p class="muted">${T('appName')} · ${T('version')} 1.0.0</p>
  </section>`;
}

function onboardingHtml() {
  return `<div class="overlay"><div class="modal">
    <div class="welcome-books">📕📗📘</div>
    <h2>${T('welcomeTitle')}</h2><p>${T('welcomeBody')}</p>
    <h4>${T('chooseLanguage')}</h4>
    <div class="segmented">
      <button class="${lang() === 'fa' ? 'active' : ''}" data-action="set-lang" data-lang="fa">${T('persian')}</button>
      <button class="${lang() === 'en' ? 'active' : ''}" data-action="set-lang" data-lang="en">${T('english')}</button>
    </div>
    <button class="primary big-btn" data-action="finish-onboarding">${T('start')}</button>
  </div></div>`;
}

function render() {
  const s = store.state;
  document.documentElement.lang = s.lang;
  document.documentElement.dir = dirFor(s.lang);
  document.body.dataset.theme = s.theme;
  document.title = `${T('appName')} — ${T('tagline')}`;
  const views = { library: libraryHtml, planner: plannerHtml, trackers: trackersHtml, studio: studioHtml, settings: settingsHtml };
  const main = ui.openBookId ? editorHtml() : views[ui.view]();
  const nav = [['library', '📚'], ['planner', '🗓️'], ['trackers', '🌱'], ['studio', '🎨'], ['settings', '⚙️']];
  $app.innerHTML = `
    <header class="app-header">
      <div><h1>📚 ${T('appName')}</h1><p>${T('tagline')}</p></div>
      <span class="save-state">✓ ${T('autosaved')}</span>
    </header>
    <main>${main}</main>
    <nav class="bottom-nav">${nav.map(([v, icon]) => `<button class="${ui.view === v && !ui.openBookId ? 'active' : ''}" data-action="nav" data-view="${v}">
      <span class="nav-icon">${icon}</span><span>${T(v)}</span></button>`).join('')}</nav>
    ${ui.toast ? `<div class="toast">${esc(ui.toast)}</div>` : ''}
    ${s.onboarded ? '' : onboardingHtml()}`;
}

function openBook(id, pageIndex = 0) {
  ui.openBookId = id; ui.pageIndex = pageIndex; ui.flip = 'flip-open'; ui.selectedLayer = null;
  render(); setTimeout(() => { ui.flip = ''; }, 700);
}
function findLayer() {
  return layersOf(ui.layerCtx).find((l) => l.id === ui.selectedLayer);
}

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el) return;
  const a = el.dataset.action; const s = store.state;
  const book = bookById(ui.openBookId);
  const actions = {
    nav: () => { ui.view = el.dataset.view; ui.openBookId = null; ui.selectedLayer = null; render(); },
    'open-book': () => openBook(el.dataset.id),
    'close-book': () => { ui.openBookId = null; ui.view = 'library'; render(); },
    'search-go': () => openBook(el.dataset.book, Number(el.dataset.page || 0)),
    'new-book': () => {
      const title = prompt(T('bookTitle')); if (title === null) return;
      store.update((st) => st.books.push(makeBook({ title: title.trim(), collection: ui.collection || st.collections[0] || '', color: COVER_COLORS[st.books.length % COVER_COLORS.length] })));
    },
    'new-collection': () => {
      const name = prompt(T('collectionName')); if (!name?.trim()) return;
      store.update((st) => { if (!st.collections.includes(name.trim())) st.collections.push(name.trim()); });
    },
    'rename-book': () => {
      const b = bookById(el.dataset.id); const title = prompt(T('bookTitle'), b.title);
      if (title !== null) store.update(() => { b.title = title.trim(); });
    },
    'delete-book': () => { if (confirm(T('confirmDeleteBook'))) store.update((st) => { st.books = st.books.filter((b) => b.id !== el.dataset.id); }); },
    'add-page': () => { store.update(() => book.pages.push(makePage(''))); ui.pageIndex = book.pages.length - 1; ui.flip = 'flip-next'; render(); },
    'delete-page': () => {
      if (!confirm(T('confirmDeletePage'))) return;
      store.update(() => { book.pages.splice(ui.pageIndex, 1); if (!book.pages.length) book.pages.push(makePage('')); });
      ui.pageIndex = Math.max(0, ui.pageIndex - 1); render();
    },
    'prev-page': () => { ui.pageIndex -= 1; ui.flip = 'flip-prev'; ui.selectedLayer = null; render(); },
    'next-page': () => { ui.pageIndex += 1; ui.flip = 'flip-next'; ui.selectedLayer = null; render(); },
    'toggle-entry': () => store.update(() => { const e = book.pages[ui.pageIndex].entries.find((x) => x.id === el.dataset.id); e.done = !e.done; }),
    'delete-entry': () => store.update(() => { const p = book.pages[ui.pageIndex]; p.entries = p.entries.filter((x) => x.id !== el.dataset.id); }),
    'add-sticker': () => {
      const layer = { id: uid('layer'), kind: 'sticker', value: el.dataset.value, x: 38 + Math.random() * 25, y: 8 + Math.random() * 25, size: 46, rotate: Math.round(Math.random() * 16 - 8) };
      store.update(() => book.pages[ui.pageIndex].stickers.push(layer));
      ui.selectedLayer = layer.id; ui.layerCtx = 'page'; render();
    },
    'add-cover-sticker': () => {
      const b = bookById(ui.studioBookId);
      const layer = { id: uid('layer'), kind: 'sticker', value: el.dataset.value, x: 38 + Math.random() * 25, y: 30 + Math.random() * 30, size: 52, rotate: Math.round(Math.random() * 16 - 8) };
      store.update(() => b.coverLayers.push(layer));
      ui.selectedLayer = layer.id; ui.layerCtx = 'cover'; render();
    },
    'layer-bigger': () => store.update(() => { findLayer().size = Math.min(140, findLayer().size + 8); }),
    'layer-smaller': () => store.update(() => { findLayer().size = Math.max(16, findLayer().size - 8); }),
    'layer-rotate': () => store.update(() => { findLayer().rotate = ((findLayer().rotate || 0) + 15) % 360; }),
    'layer-remove': () => {
      const ctx = ui.layerCtx;
      store.update(() => {
        if (ctx === 'page') { const p = book.pages[ui.pageIndex]; p.stickers = p.stickers.filter((l) => l.id !== ui.selectedLayer); }
        else { const b = bookById(ui.studioBookId); b.coverLayers = b.coverLayers.filter((l) => l.id !== ui.selectedLayer); }
      });
      ui.selectedLayer = null; render();
    },
    'planner-mode': () => { ui.plannerMode = el.dataset.mode; render(); },
    'planner-shift': () => { ui.plannerDate = addDays(ui.plannerDate, Number(el.dataset.days)); render(); },
    'planner-today': () => { ui.plannerDate = isoDay(); render(); },
    'goto-day': () => { ui.plannerDate = el.dataset.date; ui.plannerMode = 'daily'; render(); },
    'toggle-plan': () => store.update((st) => { const p = st.planner[el.dataset.date].find((x) => x.id === el.dataset.id); p.done = !p.done; }),
    'delete-plan': () => store.update((st) => { st.planner[el.dataset.date] = st.planner[el.dataset.date].filter((x) => x.id !== el.dataset.id); }),
    'toggle-habit': () => store.update((st) => { const h = st.habits.find((x) => x.id === el.dataset.id); h.days[el.dataset.date] = !h.days[el.dataset.date]; }),
    'delete-habit': () => store.update((st) => { st.habits = st.habits.filter((x) => x.id !== el.dataset.id); }),
    'set-mood': () => store.update((st) => { st.moods[isoDay()] = Number(el.dataset.value); }),
    'cover-color': () => { store.update(() => { bookById(ui.studioBookId).color = el.dataset.color; }); toast(T('applyCover')); },
    'cover-pattern': () => { store.update(() => { bookById(ui.studioBookId).pattern = el.dataset.pattern; }); toast(T('applyCover')); },
    'set-lang': () => store.update((st) => { st.lang = el.dataset.lang; }),
    'set-theme': () => store.update((st) => { st.theme = el.dataset.theme; }),
    'finish-onboarding': () => store.update((st) => { st.onboarded = true; }),
    export: () => {
      const blob = new Blob([JSON.stringify(s, null, 2)], { type: 'application/json' });
      const aEl = document.createElement('a');
      aEl.href = URL.createObjectURL(blob); aEl.download = 'pastel-journal-backup.json'; aEl.click();
      URL.revokeObjectURL(aEl.href);
    },
    reset: () => { if (confirm(T('resetConfirm'))) { store.replace({ ...seedState((k) => t(s.lang, k)), lang: s.lang, onboarded: true }); ui.openBookId = null; ui.view = 'library'; render(); } },
  };
  actions[a]?.();
});

document.addEventListener('submit', (ev) => {
  const form = ev.target.closest('[data-form]'); if (!form) return;
  ev.preventDefault();
  const data = new FormData(form); const kind = form.dataset.form;
  if (kind === 'add-entry') {
    const book = bookById(ui.openBookId);
    store.update(() => book.pages[ui.pageIndex].entries.push(makeEntry(String(data.get('text')).trim(), data.get('type'))));
  } else if (kind === 'add-plan') {
    store.update((st) => { (st.planner[ui.plannerDate] ||= []).push({ id: uid('plan'), text: String(data.get('text')).trim(), done: false }); });
  } else if (kind === 'add-habit') {
    store.update((st) => st.habits.push({ id: uid('habit'), name: String(data.get('name')).trim(), days: {} }));
  } else if (kind === 'add-cover-text') {
    const layer = { id: uid('layer'), kind: 'text', value: String(data.get('text')).trim(), x: 30, y: 62, size: 30, rotate: 0 };
    store.update(() => bookById(ui.studioBookId).coverLayers.push(layer));
    ui.selectedLayer = layer.id; ui.layerCtx = 'cover'; render();
  }
  form.reset();
});

document.addEventListener('input', (ev) => {
  const el = ev.target.closest('[data-input]'); if (!el) return;
  const kind = el.dataset.input; const book = bookById(ui.openBookId);
  if (kind === 'search') {
    ui.search = el.value; const pos = el.selectionStart; render();
    const again = document.querySelector('[data-input="search"]');
    again?.focus(); again?.setSelectionRange(pos, pos);
  } else if (kind === 'collection-filter') { ui.collection = el.value; render(); }
  else if (kind === 'page-title') silent(() => { book.pages[ui.pageIndex].title = el.value; });
  else if (kind === 'page-body') silent(() => { book.pages[ui.pageIndex].body = el.value; });
  else if (kind === 'entry-text') silent(() => { book.pages[ui.pageIndex].entries.find((e) => e.id === el.dataset.id).text = el.value; });
  else if (kind === 'planner-date') { ui.plannerDate = el.value || isoDay(); render(); }
  else if (kind === 'studio-book') { ui.studioBookId = el.value; ui.selectedLayer = null; render(); }
  else if (kind === 'studio-title') {
    silent(() => { bookById(ui.studioBookId).title = el.value; });
    const titleEl = document.querySelector('.cover-preview .cover-title');
    if (titleEl) titleEl.textContent = el.value || T('untitled');
  } else if (kind === 'studio-collection') store.update(() => { bookById(ui.studioBookId).collection = el.value; });
  else if (kind === 'cover-color-custom') store.update(() => { bookById(ui.studioBookId).color = el.value; });
  else if (kind === 'import') {
    const file = el.files?.[0]; if (!file) return;
    file.text().then((text) => {
      try { store.replace(JSON.parse(text)); toast(T('importOk')); }
      catch { toast(T('importFail')); }
    });
  }
});

// Drag layers (stickers / cover text) with pointer events — works for touch + mouse.
let drag = null;
document.addEventListener('pointerdown', (ev) => {
  const el = ev.target.closest('.layer'); if (!el) return;
  const container = el.parentElement.getBoundingClientRect();
  ui.selectedLayer = el.dataset.layer; ui.layerCtx = el.dataset.ctx;
  drag = { el, container, startX: ev.clientX, startY: ev.clientY, layer: findLayer(), moved: false };
  el.setPointerCapture?.(ev.pointerId);
  document.querySelectorAll('.layer').forEach((n) => n.classList.toggle('selected', n === el));
});
document.addEventListener('pointermove', (ev) => {
  if (!drag?.layer) return;
  const dx = ((ev.clientX - drag.startX) / drag.container.width) * 100;
  const dy = ((ev.clientY - drag.startY) / drag.container.height) * 100;
  if (Math.abs(dx) + Math.abs(dy) > 0.5) drag.moved = true;
  const rtl = dirFor(lang()) === 'rtl';
  drag.layer.x = Math.max(0, Math.min(88, (drag.layer.x0 ??= drag.layer.x) + (rtl ? -dx : dx)));
  drag.layer.y = Math.max(0, Math.min(90, (drag.layer.y0 ??= drag.layer.y) + dy));
  drag.el.style.insetInlineStart = `${drag.layer.x}%`;
  drag.el.style.top = `${drag.layer.y}%`;
});
document.addEventListener('pointerup', () => {
  if (!drag) return;
  if (drag.layer) { delete drag.layer.x0; delete drag.layer.y0; }
  store.save(); drag = null; render();
});

// Swipe left/right on the paper to turn pages.
let touchX = null;
document.addEventListener('touchstart', (ev) => {
  if (ev.target.closest('[data-paper]') && !ev.target.closest('.layer')) touchX = ev.touches[0].clientX;
}, { passive: true });
document.addEventListener('touchend', (ev) => {
  if (touchX === null || !ui.openBookId) return;
  const dx = ev.changedTouches[0].clientX - touchX; touchX = null;
  const book = bookById(ui.openBookId); if (!book || Math.abs(dx) < 70) return;
  const forward = dirFor(lang()) === 'rtl' ? dx > 0 : dx < 0;
  if (forward && ui.pageIndex < book.pages.length - 1) { ui.pageIndex += 1; ui.flip = 'flip-next'; render(); }
  if (!forward && ui.pageIndex > 0) { ui.pageIndex -= 1; ui.flip = 'flip-prev'; render(); }
}, { passive: true });

// Android back button (Capacitor) + browser back fallback.
function handleBack() {
  if (ui.openBookId) { ui.openBookId = null; ui.view = 'library'; render(); return true; }
  if (ui.view !== 'library') { ui.view = 'library'; render(); return true; }
  return false;
}
const capApp = window.Capacitor?.Plugins?.App;
if (capApp?.addListener) {
  capApp.addListener('backButton', () => { if (!handleBack()) capApp.exitApp?.(); });
}
window.addEventListener('popstate', () => { handleBack(); });

store.subscribe(render);
render();
