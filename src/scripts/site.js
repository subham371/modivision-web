// ModiVision site script: phone menu, "My list" (store, add buttons, slips, drawer, WhatsApp hand-off),
// product filters, works video, hero entrance. No dependencies.

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const saveData = !!(navigator.connection && navigator.connection.saveData);

// ---------- storage (fails quietly in private mode) ----------
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* list still works for this page */ } },
};

// ---------- the list ----------
const SECTOR_ORDER = ['pumps', 'schools', 'hotels', 'industry', 'corporate'];
const idOf = (house, item) => `${house}:${item}`;
let list = store.get('mv-list', []);           // [{ id, item, sector, house, qty }]
let contact = store.get('mv-contact', { name: '', phone: '' });

const save = () => { store.set('mv-list', list); render(); };
const has = id => list.some(l => l.id === id);
const toggle = ({ item, sector, house }) => {
  const id = idOf(house, item);
  if (has(id)) list = list.filter(l => l.id !== id);
  else list.push({ id, item, sector, house, qty: '' });
  save();
  const btn = document.querySelector('.list-btn');
  if (btn && !reduce) { btn.classList.remove('bump'); void btn.offsetWidth; btn.classList.add('bump'); }
};

document.addEventListener('click', e => {
  const b = e.target.closest('[data-add]');
  if (b) { toggle(b.dataset); return; }
  const rm = e.target.closest('[data-remove]');
  if (rm) { list = list.filter(l => l.id !== rm.dataset.remove); save(); return; }
  const q = e.target.closest('[data-quick-sector]');
  if (q) {
    const slip = q.closest('[data-slip]');
    slip.querySelectorAll('[data-quick-sector]').forEach(x => x.setAttribute('aria-pressed', String(x === q)));
    slip.querySelectorAll('[data-quick-list]').forEach(ul => { ul.hidden = ul.dataset.quickList !== q.dataset.quickSector; });
  }
});

const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => (k === 'text' ? (n.textContent = v) : n.setAttribute(k, v)));
  kids.forEach(k => n.append(k));
  return n;
};
const svgUse = id => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'ico'); s.setAttribute('aria-hidden', 'true'); const u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', `#${id}`); s.append(u); return s; };

function render() {
  const n = list.length;
  document.querySelectorAll('[data-list-count]').forEach(c => { c.textContent = n; c.dataset.n = n; c.setAttribute('aria-label', `${n} item${n === 1 ? '' : 's'}`); });
  document.querySelectorAll('[data-add]').forEach(b => b.setAttribute('aria-pressed', String(has(idOf(b.dataset.house, b.dataset.item)))));
  document.querySelectorAll('[data-slip]').forEach(slip => {
    slip.querySelector('[data-slip-count]').textContent = `${n} item${n === 1 ? '' : 's'}`;
    slip.querySelector('[data-slip-empty]').hidden = n > 0;
    const rows = slip.querySelector('[data-slip-rows]');
    const focused = document.activeElement && rows.contains(document.activeElement) ? document.activeElement.dataset.qty : null;
    rows.replaceChildren();
    const groups = [...new Set(list.map(l => l.house))].sort((a, b) => SECTOR_ORDER.indexOf(a) - SECTOR_ORDER.indexOf(b));
    groups.forEach(h => {
      const items = list.filter(l => l.house === h);
      const g = el('div', { class: 'slip-group', 'data-house': h },
        el('h4', {}, el('i', { class: 'mark', 'aria-hidden': 'true' }), items[0].sector));
      items.forEach(l => {
        const qid = `${slip.querySelector('.slip-title').id}-${l.id}`.replace(/[^a-z0-9-]/gi, '-');
        const input = el('input', { id: qid, inputmode: 'numeric', autocomplete: 'off', placeholder: 'Qty', 'data-qty': l.id, value: l.qty || '' });
        const label = el('label', { for: qid, class: 'sr-only', text: `Quantity for ${l.item}` });
        const rm = el('button', { type: 'button', 'data-remove': l.id, 'aria-label': `Remove ${l.item}` }, svgUse('i-x'));
        g.append(el('div', { class: 'slip-row' }, el('span', { text: l.item }), el('div', {}, label, input), rm));
      });
      rows.append(g);
    });
    if (focused) { const f = rows.querySelector(`[data-qty="${CSS.escape(focused)}"]`); if (f) f.focus(); }
    slip.querySelectorAll('[data-sync]').forEach(i => { if (document.activeElement !== i) i.value = contact[i.dataset.sync] || ''; });
  });
}

document.addEventListener('input', e => {
  const q = e.target.closest('[data-qty]');
  if (q) { const l = list.find(x => x.id === q.dataset.qty); if (l) { l.qty = q.value.slice(0, 12); store.set('mv-list', list); } return; }
  const s = e.target.closest('[data-sync]');
  if (s) { contact[s.dataset.sync] = s.value; store.set('mv-contact', contact); }
});

document.querySelectorAll('[data-slip]').forEach(slip => slip.addEventListener('submit', e => {
  e.preventDefault();
  const status = slip.querySelector('[data-slip-status]');
  if (!list.length) {
    status.style.color = 'var(--error)';
    status.textContent = 'Your list is empty. Add at least one item, or call us.';
    const first = slip.querySelector('[data-quick-list]:not([hidden]) [data-add]');
    if (first) first.focus();
    return;
  }
  const lines = ['Quote request from modivision.in', ''];
  [...new Set(list.map(l => l.house))].sort((a, b) => SECTOR_ORDER.indexOf(a) - SECTOR_ORDER.indexOf(b)).forEach(h => {
    const items = list.filter(l => l.house === h);
    lines.push(`${items[0].sector}:`);
    items.forEach(l => lines.push(`- ${l.item}${l.qty ? ` × ${l.qty}` : ''}`));
    lines.push('');
  });
  if (contact.name) lines.push(`Name: ${contact.name}`);
  if (contact.phone) lines.push(`Phone: ${contact.phone}`);
  const win = window.open(`https://wa.me/${slip.dataset.whatsapp}?text=${encodeURIComponent(lines.join('\n').trim())}`, '_blank', 'noopener');
  status.style.color = '';
  status.textContent = win === null
    ? 'Your browser blocked WhatsApp from opening. Call or email us using the details on this page.'
    : 'WhatsApp opened with your list. Press send there to reach us.';
}));

// ---------- drawer ----------
const drawer = document.getElementById('list-drawer');
if (drawer && typeof drawer.showModal === 'function') {
  document.querySelectorAll('[data-open-list]').forEach(b => b.addEventListener('click', () => {
    if (!document.getElementById('mmenu').hidden) setMenu(false);
    drawer.showModal();
  }));
  drawer.addEventListener('click', e => { if (e.target === drawer || e.target.closest('[data-close-list]')) drawer.close(); });
  drawer.addEventListener('close', () => document.querySelector('.list-btn')?.focus());
} else {
  // very old browsers: the list button jumps to the inline list instead
  document.querySelectorAll('[data-open-list]').forEach(b => b.addEventListener('click', () => location.hash = 'enquire'));
}

// ---------- phone menu ----------
const menuBtn = document.querySelector('.menu-btn');
const menu = document.getElementById('mmenu');
function setMenu(open) {
  if (!menuBtn || !menu) return;
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.querySelector('.lbl').textContent = open ? 'Close' : 'Menu';
  menu.hidden = !open;
  document.body.classList.toggle('menu-open', open);
  [document.getElementById('main'), document.querySelector('footer'), document.querySelector('.skip')].forEach(n => n && n.toggleAttribute('inert', open));
  if (open) menu.querySelector('a').focus({ preventScroll: true });
}
if (menuBtn && menu) {
  menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); } });
  matchMedia('(min-width: 961px)').addEventListener('change', e => { if (e.matches && !menu.hidden) setMenu(false); });
}

// ---------- product filters (Products page) ----------
const filters = document.querySelector('.filters');
if (filters) {
  const cards = [...document.querySelectorAll('.photos figure[data-sector]')];
  const status = document.getElementById('filter-status');
  const apply = (f, push) => {
    filters.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === f)));
    let n = 0;
    cards.forEach(c => { const show = f === 'all' || c.dataset.sector === f; c.hidden = !show; if (show) n++; });
    if (status) status.textContent = `Showing ${n} products`;
    if (push) { const u = new URL(location.href); f === 'all' ? u.searchParams.delete('filter') : u.searchParams.set('filter', f); history.replaceState(null, '', u); }
  };
  filters.addEventListener('click', e => { const b = e.target.closest('button[data-filter]'); if (b) apply(b.dataset.filter, true); });
  const start = new URLSearchParams(location.search).get('filter');
  if (start && filters.querySelector(`[data-filter="${start}"]`)) apply(start, false);
}

// ---------- works video: loads and plays only while on screen ----------
const vid = document.querySelector('.works video');
if (vid && !reduce && !saveData) {
  const small = matchMedia('(max-width: 700px)').matches;
  const vio = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && !vid.dataset.paused) {
      if (!vid.src) { vid.src = small ? vid.dataset.sm : vid.dataset.lg; vid.addEventListener('playing', () => vid.classList.add('on'), { once: true }); }
      vid.play().catch(() => {});
    } else vid.pause();
  }), { threshold: 0.25 });
  vio.observe(vid);
  const b = vid.parentElement.querySelector('.vid-toggle');
  if (b) {
    b.hidden = false;
    b.addEventListener('click', () => {
      const pause = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(pause));
      b.querySelector('span').textContent = pause ? 'Play video' : 'Pause video';
      b.querySelector('use').setAttribute('href', pause ? '#i-play' : '#i-pause');
      if (pause) { vid.dataset.paused = '1'; vid.pause(); } else { delete vid.dataset.paused; vid.play().catch(() => {}); }
    });
  }
}

// ---------- hero entrance: the weave assembles (text and buttons are visible from the first paint) ----------
document.querySelectorAll('.weave li').forEach((li, i) => li.style.setProperty('--i', i));
const ready = () => document.querySelectorAll('.hero').forEach(h => h.classList.add('ready'));
requestAnimationFrame(() => requestAnimationFrame(ready));
setTimeout(ready, 600);

render();

// =================== v3.1 ===================
// ---------- Sectors dropdown (disclosure) ----------
const dropBtn = document.querySelector('.drop-btn');
const drop = document.getElementById('sectors-menu');
if (dropBtn && drop) {
  const setDrop = open => { dropBtn.setAttribute('aria-expanded', String(open)); drop.hidden = !open; };
  dropBtn.addEventListener('click', () => setDrop(drop.hidden));
  document.addEventListener('click', e => { if (!drop.hidden && !e.target.closest('.has-drop')) setDrop(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !drop.hidden) { setDrop(false); dropBtn.focus(); } });
  dropBtn.closest('.has-drop').addEventListener('focusout', e => { if (!e.currentTarget.contains(e.relatedTarget)) setDrop(false); });
}

// ---------- Supplied to: pause / play ----------
const mq = document.querySelector('[data-marquee]');
const mqBtn = document.querySelector('[data-marquee-toggle]');
if (mq && mqBtn) mqBtn.addEventListener('click', () => {
  const pause = mqBtn.getAttribute('aria-pressed') !== 'true';
  mqBtn.setAttribute('aria-pressed', String(pause));
  mq.classList.toggle('paused', pause);
  mqBtn.querySelector('span').textContent = pause ? 'Play' : 'Pause';
  mqBtn.querySelector('use').setAttribute('href', pause ? '#i-play' : '#i-pause');
});

// ---------- reviews carousel: one review at a time; arrows, dots, keys and swipe ----------
const rail = document.getElementById('rev-rail');
if (rail) {
  const nav = document.querySelector('.rail-nav');
  const [prev, next] = nav.querySelectorAll('button');
  const dots = document.querySelector('.rail-dots');
  const slides = [...rail.children];
  const n = slides.length;
  const count = el('span', { class: 'rail-count', 'aria-live': 'polite' });
  nav.prepend(count);
  slides.forEach((s, i) => { s.setAttribute('aria-roledescription', 'slide'); s.setAttribute('aria-label', `${i + 1} of ${n}`); });
  slides.forEach((_, i) => dots.append(el('button', { type: 'button', 'aria-label': `Review ${i + 1}`, 'data-go': i })));
  const pos = i => slides[i].offsetLeft - slides[0].offsetLeft;
  const current = () => slides.reduce((best, _, i) => Math.abs(pos(i) - rail.scrollLeft) < Math.abs(pos(best) - rail.scrollLeft) ? i : best, 0);
  const go = i => rail.scrollTo({ left: pos(Math.max(0, Math.min(n - 1, i))), behavior: reduce ? 'instant' : 'smooth' });
  const sync = () => {
    const c = Math.max(0, Math.min(n - 1, current()));
    const many = n > 1;
    nav.hidden = !many; dots.hidden = !many;
    prev.disabled = c === 0; next.disabled = c === n - 1;
    count.textContent = `${c + 1} / ${n}`;
    slides.forEach((s, i) => { s.classList.toggle('is-on', i === c); s.toggleAttribute('inert', i !== c); });
    dots.querySelectorAll('button').forEach((d, i) => d.setAttribute('aria-current', String(i === c)));
  };
  nav.addEventListener('click', e => { const b = e.target.closest('[data-rail]'); if (b) go(current() + Number(b.dataset.rail)); });
  dots.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(Number(b.dataset.go)); });
  rail.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(current() + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(current() - 1); } });
  let t; rail.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(sync, 60); }, { passive: true });
  addEventListener('resize', sync);
  sync();
}

// ---------- toast: confirm adds and removes ----------
const toastEl = document.createElement('div');
toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite');
document.body.append(toastEl);
let toastTimer;
const toast = (text, withLink) => {
  toastEl.replaceChildren(svgUse('i-check'), el('span', { text }));
  if (withLink) { const b = el('button', { type: 'button', text: 'View list' }); b.addEventListener('click', () => { toastEl.classList.remove('show'); document.querySelector('[data-open-list]')?.click(); }); toastEl.append(b); }
  toastEl.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3200);
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-add]');
  if (!b || b.closest('dialog')) return;   // inside the open list, the list itself is the feedback
  const added = b.getAttribute('aria-pressed') === 'true';
  toast(added ? `Added to your list: ${b.dataset.item}` : `Removed from your list: ${b.dataset.item}`, added);
});

// ---------- sticky header: shadow once scrolled ----------
const hdr = document.querySelector('.hdr');
if (hdr) {
  const onScroll = () => hdr.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}
