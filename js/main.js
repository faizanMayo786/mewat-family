import { Store, encode, decode } from './store.js';
import { t, pick, other, fullName, tagName, lateWord, getLang, setLang } from './i18n.js';

const $ = (id) => document.getElementById(id);
const phone = matchMedia('(max-width: 720px)');
const store = new Store();
let world = null, open = null, listing = false, tags = [], groups = [], gen = 0, projected = null;

// Small element builder. Text always goes in as text, never as markup.
function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat().filter((k) => k != null && k !== false));
  return e;
}
const ICONS = {
  plus: 'M10 3v14M3 10h14', x: 'M4 4l12 12M16 4 4 16',
  place: 'M10 18s6-5.2 6-10A6 6 0 0 0 4 8c0 4.800 6 10 6 10zM10 10.200a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400z',
  work: 'M3 7h14v9H3zM7 7V4h6v3M3 11h14', study: 'M1.500 7.500 10 4l8.500 3.500L10 11zM5 9.500V14c3 2 7 2 10 0V9.500',
  service: 'M10 2.500 16.500 5v5c0 4-3 6.500-6.500 7.800C6.500 16.500 3.500 14 3.500 10V5z', born: 'M3.500 5h13v12h-13zM3.500 9h13M7 3v3.500M13 3v3.500',
};
function icon(name) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  s.setAttribute('viewBox', '0 0 20 20'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', ICONS[name]); s.append(p);
  return s;
}
const names = (p) => (p.name ? fullName(p) : p.sex === 'f' ? t('daughter') : t('son'));

// ---------- fixed labels ----------
function labels() {
  document.documentElement.lang = getLang();
  document.documentElement.dir = getLang() === 'ur' ? 'rtl' : 'ltr';
  document.title = t('title');
  for (const [id, k] of [['title', 'title'], ['tagline', 'tagline'], ['v-tree', 'tree'], ['v-list', 'list'], ['story', 'story'], ['hint', 'hint'], ['lang', 'langBtn'], ['skip', 'skip']]) $(id).textContent = t(k);
  $('lang').lang = getLang() === 'ur' ? 'en' : 'ur';
  $('q').placeholder = t('search'); $('q').setAttribute('aria-label', t('search'));
  $('home').querySelector('span').textContent = t('whole'); $('home').setAttribute('aria-label', t('whole'));
  $('z-in').setAttribute('aria-label', t('zoomIn')); $('z-out').setAttribute('aria-label', t('zoomOut'));
  $('v-tree').setAttribute('aria-pressed', !listing); $('v-list').setAttribute('aria-pressed', listing);
  $('send').hidden = !store.changes.length;
  $('send').textContent = t('pending', store.changes.length);
}

// ---------- names on the tree ----------
// Names appear in family groups: either all the brothers and sisters fit, or their
// parent carries a small count instead. Nobody goes missing without a sign.
const hueOf = (id) => world?.L.nodes.get(store.anchor(id))?.hue.ink || 'var(--green)';

function buildTags() {
  $('tags').replaceChildren();
  tags = []; groups = [];
  if (!world) return;
  const { nodes } = world.L, crown = nodes.get(world.L.crown).depth, byParent = new Map();
  const add = (parent, tag) => { (byParent.get(parent) || byParent.set(parent, []).get(parent)).push(tag); tags.push(tag); $('tags').append(tag.e); };
  for (const n of nodes.values()) {
    const p = store.get(n.id), sp = store.spouses(n.id), kind = n.id === store.root ? ' root' : n.head ? ' head' : '';
    if (!p.name) {
      const e = el('div', { class: 'tag off bud', style: `--hue:${n.hue.ink}` }, el('button', { class: 'nm', type: 'button', dir: 'auto', onclick: () => wizard({ edit: n.id }) }, `+ ${t(p.sex === 'f' ? 'daughter' : 'son')}`));
      add(`${p.parent}?`, { id: n.id, e, pos: n.pos, bud: true });
      continue;
    }
    const leaf = !n.kids.length;
    const name = el('button', { class: 'nm', type: 'button', onclick: () => select(n.id) }, el('b', { dir: 'auto' }, tagName(p)), sp.length > 0 && el('small', { dir: 'auto' }, `${t('and')} ${sp.map((s) => pick(s.short || s.name)).join(', ')}`));
    const e = el('div', { class: `tag off${kind}${leaf ? ' leaf' : ''}`, dir: document.documentElement.dir, style: `--hue:${n.hue.ink}` }, name,
      leaf && el('button', { class: 'plus', type: 'button', 'aria-label': t('plus', fullName(p)), title: t('plus', fullName(p)), onclick: () => wizard({ to: n.id }) }, icon('plus')),
      !leaf && el('span', { class: 'more', 'aria-hidden': 'true' }, `+${n.kids.length}`));
    // Names on the outer boughs hang outwards, away from the trunk.
    const lean = !n.onTrunk && n.depth === crown + 1 && Math.abs(n.angle) > 0.75 ? Math.sign(n.angle) : 0;
    add(n.onTrunk ? `^${n.id}` : p.parent, { id: n.id, e, pos: n.pos, trunk: n.onTrunk, lean, badgeEl: e.querySelector('.more') });
  }
  // One quiet label stands for all the children whose names are still missing.
  for (const n of nodes.values()) {
    const buds = n.kids.map((k) => nodes.get(k)).filter((k) => !k.named);
    if (!buds.length) continue;
    const mid = buds[Math.floor((buds.length - 1) / 2)];
    const e = el('div', { class: 'tag off bud', style: `--hue:${mid.hue.ink}` }, el('button', { class: 'nm', type: 'button', dir: 'auto', onclick: () => select(n.id) }, t('missing', buds.length)));
    add(`${n.id}*`, { id: mid.id, e, pos: mid.pos.clone().lerp(buds.at(-1).pos, 0.25), bud: true, count: buds.length });
  }
  for (const g of tags) { g.w = g.e.offsetWidth; g.h = g.e.offsetHeight; g.shown = false; }
  for (const [key, list] of byParent) groups.push({ key, parent: key.replace(/[?*^]/g, ''), mode: /[?*^]/.exec(key)?.[0] || '', list, level: nodes.get(list[0].id).depth });
  markLine();
  buildGens();
}

function markLine() {
  const line = open ? store.line(open).map((p) => p.id) : [], me = open && store.anchor(open);
  for (const g of tags) {
    g.e.classList.toggle('line', !g.bud && line.includes(g.id));
    g.e.classList.toggle('on', !g.bud && g.id === me);
    g.e.classList.toggle('dim', !!gen && world.L.nodes.get(g.id).depth + 1 !== gen);
  }
  const small = phone.matches, mine = me && store.get(me).parent;
  for (const g of groups) {
    const inLine = g.list.some((x) => !x.bud && line.includes(x.id));
    // With a person open: only their line, their children and their brothers and sisters.
    g.use = me ? (g.mode === '*' ? false : g.mode === '?' ? g.parent === me : inLine || g.parent === me) : g.mode !== '?';
    g.only = me && inLine && (small || g.parent !== mine) && g.parent !== me ? line : null;
    g.loose = (gen && gen === g.level + 1) || g.level === world.L.nodes.get(world.L.crown).depth + 1 || inLine || g.mode === '?' || g.parent === me || g.list.some((x) => world.L.nodes.get(x.id).head);
    g.rank = g.mode === '^' ? 0 : inLine ? 1 + g.level * 0.01 : g.parent === me ? 2 : 3 + g.level + (g.mode ? 6 : 0) - (gen === g.level + 1 ? 20 : 0);
    if (inLine) g.list.sort((a, b) => line.includes(b.id) - line.includes(a.id));
  }
  groups.sort((a, b) => a.rank - b.rank);
}

const STEPS = [[0, 0], [0.55, 0], [-0.55, 0], [1.05, 0], [-1.05, 0]], FAR = [[1.6, 0], [-1.6, 0], [2.15, 0], [-2.15, 0]];
function placeTags() {
  if (listing) return;
  const { nodes, edges } = world.L, ready = world.u.grow.value, taken = [], small = phone.matches;
  const free = { l: world.pad.left + 3, r: world.w - world.pad.right - 3, t: open ? 8 : small ? 168 : 78, b: world.h - world.pad.bottom - (small && open ? 4 : 64) };
  const clash = (g, m, list) => list.some((o) => g.x < o.x + o.w + m && g.x + g.w + m > o.x && g.y < o.y + o.h + m && g.y + g.h + m > o.y);
  const visible = new Set();
  for (const f of groups) {
    if (!f.use) continue;
    // Children are named only once their parent is.
    if (!open && !gen && f.mode !== '^' && ![...visible].some((g) => g.id === f.parent)) continue;
    const here = [];
    let fits = true;
    for (const g of f.list) {
      g.now = false;
      if (f.only && !f.only.includes(g.id)) continue;
      const at = world.project(g.pos, projected);
      if (!at || ready < (g.trunk ? 0.15 : edges.get(g.id).t1)) continue;
      g.x = Math.round(at.x - g.w * (0.5 - (g.lean || 0) * 0.38)); g.y = Math.round(at.y + (g.trunk ? -g.h / 2 : 3));
      if (g.x + g.w < free.l || g.x > free.r || g.y < free.t - 30 || g.y + g.h > free.b + 30) { if (!(g.trunk && !open)) { if (!open) fits = false; continue; } }
      // Near an edge, slide in rather than vanish.
      g.x = Math.max(free.l, Math.min(free.r - g.w, g.x)); g.y = Math.max(free.t, Math.min(free.b - g.h, g.y));
      // If the spot is taken, a small step up or down is still clearly the same leaf.
      const { x, y } = g, side = Math.sign(nodes.get(g.id).angle || 0) * 0.45;
      const steps = [g.step || STEPS[0], ...STEPS, ...STEPS.map(([k]) => [k, side]), ...(f.loose || f.mode === '*' ? FAR : [])];
      const ok = steps.some((k) => {
        g.x = x + Math.round(k[1] * g.w); g.y = y + Math.round(k[0] * g.h); g.step = k;
        return g.x >= free.l && g.x + g.w <= free.r && g.y >= free.t && g.y + g.h <= free.b && !clash(g, g.shown ? 1 : 4, taken) && !clash(g, g.shown ? 1 : 4, here);
      });
      if (!ok) g.step = null;
      if (ok) here.push(g); else fits = false;
    }
    if (!fits && !f.loose) continue;
    for (const g of here) { taken.push(g); visible.add(g); }
  }
  for (const g of tags) {
    const on = visible.has(g);
    if (on) g.e.style.transform = `translate(${g.x}px,${g.y}px)`;
    if (on !== g.shown) { g.shown = on; g.e.classList.toggle('off', !on); }
  }
  for (const g of tags) if (!g.bud) {
    const kids = nodes.get(g.id).kids;
    if (!kids.length) continue;
    let seen = 0;
    for (const f of groups) if (f.parent === g.id) for (const k of f.list) if (k.shown) seen += f.mode === '*' ? k.count : 1;
    const hidden = open && seen ? 0 : kids.length - seen;
    if (g.hidden !== hidden) { g.hidden = hidden; g.e.classList.toggle('closed', hidden > 0); g.badgeEl.textContent = `+${hidden}`; }
  }
}

// ---------- generations ----------
function buildGens() {
  const depth = Math.max(...[...world.L.nodes.values()].map((n) => n.depth)) + 1;
  if (gen > depth) gen = 0;
  $('gens').setAttribute('aria-label', t('gens'));
  $('gens').replaceChildren(...Array.from({ length: depth }, (_, i) => {
    const label = t('genName')[i] || t('gen', i + 1);
    return el('button', { type: 'button', 'aria-pressed': String(gen === i + 1), 'aria-label': `${i + 1}. ${label}`, onclick: () => {
      gen = gen === i + 1 ? 0 : i + 1;
      hintDone();
      buildGens(); markLine(); world.home();
    } }, el('i', {}, String(i + 1)), el('span', {}, label));
  }).reverse());
}

// ---------- person card ----------
const chip = (p) => el('button', { class: `chip${p.name ? '' : ' bud'}`, type: 'button', onclick: () => (p.name ? select(p.id) : wizard({ edit: p.id })) }, p.name ? fullName(p) : `+ ${tagName(p)}`);
function kin(label, people) { return people.length ? el('div', {}, el('dt', {}, label), el('dd', {}, people.map(chip))) : null; }

function select(id, { fly = true } = {}) {
  const p = store.get(id);
  if (!p) return;
  if (!p.name) return wizard({ edit: id });
  open = id; gen = 0;
  document.body.classList.add('open');
  history.replaceState(null, '', `#${id}`);
  renderCard();
  $('card').scrollTop = 0;
  if (world) { pad(); world.highlight(id); markLine(); buildGens(); if (fly && !listing) world.focus(id); }
  hintDone();
}

function closeCard() {
  open = null;
  document.body.classList.remove('open');
  $('card').hidden = true;
  history.replaceState(null, '', location.pathname + location.search);
  if (world) { world.highlight(null); pad(); markLine(); world.home(); }
}

function renderCard() {
  const p = store.get(open), c = $('card'), me = store.get(store.anchor(open));
  const sp = p.spouseOf ? [me] : store.spouses(p.id), kids = store.children(me.id), sibs = p.spouseOf ? [] : store.siblings(p.id);
  const parent = p.spouseOf ? null : store.get(p.parent), otherParents = parent ? store.spouses(parent.id) : [];
  const parents = parent ? [parent, ...otherParents] : [];
  const facts = [...(p.facts || []).map((f) => [f.k, pick(f)])];
  if (p.born) facts.push(['born', p.born]);
  if (p.place) facts.push(['place', p.place]);
  if (p.work) facts.push(['work', p.work]);
  const line = store.line(open), alt = other(p.name);
  const digits = (p.phone || '').replace(/\D/g, '').replace(/^00/, '').replace(/^0(?=3\d{9}$)/, '92');
  let sure = false;
  c.replaceChildren(...[
    el('button', { class: 'x', type: 'button', 'aria-label': t('close'), onclick: closeCard }, icon('x')),
    el('h2', { tabindex: -1, id: 'who' }, fullName(p)),
    alt && alt !== fullName(p) && el('p', { class: `alt ${getLang() === 'en' ? 'ur' : 'lat'}`, lang: getLang() === 'en' ? 'ur' : 'en', style: 'text-align:end' }, alt),
    el('p', { class: 'meta' }, el('span', {}, p.spouseOf ? t('marriedInto', fullName(me)) : t('gen', store.generation(open))), p.late && el('span', {}, lateWord(p)), p.local && el('span', {}, t('local'))),
    p.story && el('p', { class: 'txt' }, pick(p.story)),
    p.note && el('p', { class: 'txt' }, p.note),
    facts.length > 0 && el('ul', { class: 'facts' }, facts.map(([k, v]) => el('li', {}, icon(ICONS[k] ? k : 'work'), el('span', {}, v)))),
    p.confirm && el('p', { class: 'warn' }, el('b', {}, t('confirm')), pick(p.confirm)),
    line.length > 1 && el('h3', {}, t('lineTitle', pick(me.short || me.name))),
    line.length > 1 && el('ol', { class: 'line' }, line.map((q, i) => {
      const s = store.spouses(q.id).filter((v) => v.name).map(fullName);
      const label = fullName(q) + (s.length ? ` ${t('and')} ${s.join(', ')}` : '');
      return el('li', {}, i ? el('button', { type: 'button', onclick: () => select(q.id) }, label) : el('span', {}, label));
    })),
    (parents.length || sp.length || sibs.length || kids.length) > 0 && el('h3', {}, t('family')),
    el('dl', { class: 'kin', style: 'margin:0' },
      kin(t('father'), parents.filter((q) => q.sex === 'm')), kin(t('mother'), parents.filter((q) => q.sex === 'f')),
      kin(p.sex === 'f' ? t('husband') : t('wife'), sp),
      kin(t('sons'), kids.filter((q) => q.sex === 'm')), kin(t('daughters'), kids.filter((q) => q.sex === 'f')),
      kin(t('brothers'), sibs.filter((q) => q.sex === 'm')), kin(t('sisters'), sibs.filter((q) => q.sex === 'f'))),
    !p.late && digits.length > 6 && el('h3', {}, t('contact')),
    !p.late && digits.length > 6 && el('p', { class: 'note lat', style: 'margin-bottom:9px;text-align:start' }, p.phone),
    !p.late && digits.length > 6 && el('div', { class: 'row' },
      el('a', { class: 'btn green', href: `https://wa.me/${digits}`, target: '_blank', rel: 'noopener' }, t('whatsapp')),
      el('a', { class: 'btn sub', href: `tel:${p.phone.replace(/[^\d+]/g, '')}` }, t('call'))),
    el('div', { class: 'acts' },
      el('button', { class: 'btn main', type: 'button', onclick: () => wizard({ to: open }) }, icon('plus'), t('add')),
      el('button', { class: 'btn sub', type: 'button', onclick: () => wizard({ edit: open }) }, t('edit')),
      p.local && el('button', { class: 'btn bare', type: 'button', onclick: (ev) => {
        if (!sure) { sure = true; ev.currentTarget.textContent = t('undoSure'); return; }
        const next = p.added ? p.parent || p.spouseOf || p.fatherOf : p.id;
        store.remove(p.id); changed(); store.get(next)?.name ? select(next) : closeCard();
      } }, t('undo'))),
  ].filter(Boolean));
  c.style.setProperty('--hue', hueOf(open));
  c.hidden = false;
}

function pad() {
  if (!world) return;
  const rtl = getLang() === 'ur';
  if (phone.matches) world.setPad(open ? { top: 60, bottom: innerHeight * 0.56 } : { top: 166, bottom: 60 });
  else world.setPad(open ? { [rtl ? 'left' : 'right']: 400, top: 40 } : { top: 70, bottom: 56, [rtl ? 'right' : 'left']: 190 });
}

// ---------- list ----------
function renderList() {
  const row = (p) => {
    const kids = store.children(p.id), sp = store.spouses(p.id);
    return el('li', { style: `--hue:${hueOf(p.id)}` },
      el('div', { class: `rw${p.name ? '' : ' bud'}` },
        el('button', { class: 'p', type: 'button', onclick: () => select(p.id) }, p.name ? fullName(p) : `+ ${tagName(p)}`),
        sp.map((s) => el('button', { class: 'p sp', type: 'button', onclick: () => select(s.id) }, `${t('and')} ${fullName(s)}`)),
        p.name && !kids.length && el('button', { class: 'plus', type: 'button', 'aria-label': t('plus', fullName(p)), onclick: () => wizard({ to: p.id }) }, icon('plus'))),
      kids.length > 0 && el('ul', {}, kids.map(row)));
  };
  $('list').replaceChildren(...(world ? [] : [el('p', { class: 'note', style: 'max-width:760px;margin:0 auto 12px' }, t('noGl'))]), el('ul', {}, row(store.get(store.root))));
}
function view(list) {
  listing = list || !world;
  document.body.classList.toggle('listing', listing);
  $('list').hidden = !listing;
  if (listing) renderList();
  world?.setRunning(!listing);
  labels();
  if (!listing) open ? world.focus(open) : world.home(0);
}

// ---------- search ----------
const plain = (s) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f.]/g, '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک');
let hits = [], hot = 0;
function find() {
  const q = plain($('q').value.trim()), box = $('hits');
  hits = q ? store.all().filter((p) => p.name && plain(`${p.name.en} ${p.name.ur}`).includes(q)).slice(0, 8) : [];
  hot = 0;
  box.hidden = !q;
  $('q').setAttribute('aria-expanded', !!q);
  box.replaceChildren(...(hits.length ? hits.map((p, i) => {
    const up = store.get(p.spouseOf || p.parent);
    const rel = !up ? '' : p.spouseOf ? t('marriedInto', fullName(up)) : t('relOf', t(p.sex === 'f' ? 'daughter' : 'son'), fullName(up));
    return el('li', { role: 'option', id: `hit${i}`, 'aria-selected': String(i === 0), onpointerdown: (e) => { e.preventDefault(); go(p); } }, fullName(p), rel && el('small', {}, rel));
  }) : [el('li', { class: 'none' }, t('noResult'))]));
  paint();
}
function paint() {
  [...$('hits').children].forEach((li, i) => { if (hits.length) li.setAttribute('aria-selected', String(i === hot)); });
  hits.length ? $('q').setAttribute('aria-activedescendant', `hit${hot}`) : $('q').removeAttribute('aria-activedescendant');
}
function go(p) { $('q').value = ''; find(); $('q').blur(); select(p.id); }

// ---------- dialogs ----------
const dlg = $('dlg');
function dialog(...kids) { dlg.replaceChildren(...kids.filter(Boolean)); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }
const xBtn = () => el('button', { class: 'x', type: 'button', 'aria-label': t('close'), onclick: () => dlg.close() }, icon('x'));

function wizard({ to, edit }) {
  hintDone();
  const target = store.get(edit || to);
  const before = edit && store.changes.find((c) => c.id === edit);
  const d = edit ? { ...(before || {}), id: edit, sex: target.sex, name: { ...(target.name || { en: '', ur: '' }) }, late: !!target.late, born: target.born, place: target.place, work: target.work, note: target.note, phone: target.phone }
    : { id: store.newId(), name: { en: '', ur: '' } };
  const steps = edit ? ['name', 'more', 'contact', 'check'] : ['who', 'name', 'more', 'contact', 'check'];
  let i = 0, err = '';
  const next = () => { i++; if (steps[i] === 'contact' && d.late) i++; err = ''; draw(); };
  const back = () => { i--; if (steps[i] === 'contact' && d.late) i--; err = ''; draw(); };
  const field = (key, label, { area, optional, get = () => d[key] || '', set = (v) => (d[key] = v), ...attrs } = {}) => {
    const input = el(area ? 'textarea' : 'input', { id: `f-${key}`, ...attrs, oninput: (e) => set(e.target.value) });
    input.value = get();
    return el('label', { class: 'fld' }, el('span', {}, label, optional && el('em', {}, ` (${t('optional')})`)), input);
  };
  const views = {
    who: () => {
      const at = store.get(store.anchor(to)), opt = (k, set) => el('button', { type: 'button', onclick: () => { delete d.parent; delete d.spouseOf; delete d.fatherOf; Object.assign(d, set); next(); } }, t(k));
      const canFather = !at.parent && to === at.id;
      return [el('h2', {}, t('who', fullName(target))), el('div', { class: 'opts' },
        opt('son', { sex: 'm', parent: at.id }), opt('daughter', { sex: 'f', parent: at.id }),
        !target.spouseOf && (target.sex === 'f' ? opt('husband', { sex: 'm', spouseOf: to }) : opt('wife', { sex: 'f', spouseOf: to })),
        canFather && opt('father', { sex: 'm', fatherOf: to }))];
    },
    name: () => [el('h2', {}, t('sName')), !target.name && edit && el('p', { class: 'note', style: 'margin-bottom:16px' }, t('unnamedNote')),
      field('en', t('nameEn'), { get: () => d.name.en, set: (v) => (d.name.en = v), maxlength: 60, autocomplete: 'off', dir: 'ltr', autocapitalize: 'words' }),
      field('ur', t('nameUr'), { get: () => d.name.ur, set: (v) => (d.name.ur = v), maxlength: 60, autocomplete: 'off', dir: 'rtl', lang: 'ur', optional: true }),
      (() => { const c = el('input', { type: 'checkbox', id: 'f-late', onchange: (e) => (d.late = e.target.checked) }); c.checked = !!d.late; return el('label', { class: 'chk' }, c, t('isLate')); })()],
    more: () => [el('h2', {}, t('sMore')), field('born', t('born'), { optional: true, inputmode: 'numeric', maxlength: 12 }), field('place', t('place'), { optional: true, maxlength: 80 }), field('work', t('work'), { optional: true, maxlength: 120 }), field('note', t('note'), { optional: true, area: true, maxlength: 400 })],
    contact: () => [el('h2', {}, t('sContact')), field('phone', t('phone'), { optional: true, type: 'tel', inputmode: 'tel', maxlength: 20, dir: 'ltr', placeholder: '+92 300 1234567' }), el('p', { class: 'note' }, t('phoneNote'))],
    check: () => {
      const up = store.get(d.parent || d.spouseOf || d.fatherOf);
      const rel = d.parent ? (d.sex === 'f' ? 'daughter' : 'son') : d.spouseOf ? (d.sex === 'f' ? 'wife' : 'husband') : 'father';
      return [el('h2', {}, t('sCheck')), el('div', { class: 'sum' }, el('b', {}, d.name.en || d.name.ur), d.name.en && d.name.ur && el('span', { class: 'ur', style: 'text-align:end' }, d.name.ur),
        up && !edit && el('span', {}, t('relOf', t(rel), fullName(up))), d.late && el('span', {}, lateWord(d)), ...['born', 'place', 'work', 'note', !d.late && 'phone'].map((k) => d[k] && el('span', {}, `${t(k)}: `, el('bdi', {}, d[k]))))];
    },
  };
  const submit = (e) => {
    e.preventDefault();
    const s = steps[i];
    if (s === 'name' && !d.name.en.trim() && !d.name.ur.trim()) { err = t('needName'); return draw(); }
    if (s !== 'check') return next();
    if (d.late) delete d.phone;
    const p = store.put(d);
    dlg.close();
    changed();
    if (p) { select(p.id); toast(store.saved ? t('added', fullName(p)) : t('notSaved'), t('sendNow'), sendDialog); }
  };
  const draw = () => {
    const s = steps[i];
    dialog(el('form', { class: 'step', novalidate: true, onsubmit: submit }, xBtn(),
      el('div', { class: 'prog' }, steps.map((_, k) => el('i', { class: k <= i ? 'd' : '' })), el('span', {}, t('step', i + 1, steps.length))),
      ...views[s]().filter(Boolean), err && el('p', { class: 'err', role: 'alert' }, err),
      el('div', { class: 'nav' }, i > 0 && el('button', { class: 'btn sub', type: 'button', onclick: back }, t('back')),
        s !== 'who' && el('button', { class: 'btn main', type: 'submit' }, s === 'check' ? t(edit ? 'saveEdit' : 'save') : t('next')))));
    (dlg.querySelector('.fld input') || dlg.querySelector('.opts button, .btn.main'))?.focus({ preventScroll: true });
  };
  draw();
}

function sendDialog() {
  const url = `${location.origin}${location.pathname}#add=${encode(store.changes)}`;
  const link = el('input', { class: 'link', readonly: true, value: url, 'aria-label': t('copy'), onfocus: (e) => e.target.select() });
  const copy = el('button', { class: 'btn sub', type: 'button', onclick: async () => {
    try { await navigator.clipboard.writeText(url); copy.textContent = t('copied'); } catch { copy.textContent = t('copyFail'); link.focus(); }
  } }, t('copy'));
  dialog(el('div', { class: 'step' }, xBtn(), el('h2', {}, t('sendTitle')), el('p', {}, t('sendBody')),
    store.changes.some((c) => c.phone) && el('p', { class: 'warn' }, t('hasPhone')), link,
    el('div', { class: 'acts', style: 'margin-top:16px' }, el('a', { class: 'btn green', target: '_blank', rel: 'noopener', href: `https://wa.me/?text=${encodeURIComponent(`${t('waText')}\n${url}`)}` }, t('sendWa')), copy)));
}

function incoming(code) {
  history.replaceState(null, '', location.pathname + location.search);
  const list = decode(code);
  if (!list.length) return dialog(el('div', { class: 'step' }, xBtn(), el('h2', {}, t('inTitle')), el('p', {}, t('inBad'))));
  dialog(el('div', { class: 'step' }, xBtn(), el('h2', {}, t('inTitle')), el('ul', { class: 'sum' }, list.map((p) => el('li', {}, pick(p.name)))), el('p', { style: 'margin-top:16px' }, t('inBody')),
    el('div', { class: 'nav' }, el('button', { class: 'btn sub', type: 'button', onclick: () => dlg.close() }, t('inNo')), el('button', { class: 'btn main', type: 'button', onclick: () => {
      store.putMany(list); dlg.close(); changed();
      const first = list.find((p) => store.get(p.id)); if (first) select(first.id);
    } }, t('inYes')))));
}

function storyDialog() {
  dialog(el('div', { class: 'step story' }, xBtn(), el('h2', {}, t('storyTitle')), t('storyParas').map((p) => el('p', {}, p)),
    el('blockquote', {}, el('p', {}, t('storyAsk')), el('p', {}, t('storyPray'))), el('p', { class: 'by' }, t('storyBy')), el('p', { class: 'by' }, t('storyCheck'))));
}

let toastTimer;
function toast(msg, action, fn) {
  clearTimeout(toastTimer);
  $('toast').replaceChildren(el('span', {}, msg), el('button', { type: 'button', onclick: () => { $('toast').hidden = true; fn(); } }, action));
  $('toast').hidden = false;
  toastTimer = setTimeout(() => ($('toast').hidden = true), 15000);
}
const hintDone = () => $('hint').classList.add('gone');

function changed() {
  world?.build(store);
  buildTags();
  if (listing) renderList();
  labels();
}

// ---------- start ----------
function wire() {
  $('lang').onclick = () => { $('toast').hidden = true; setLang(getLang() === 'en' ? 'ur' : 'en'); labels(); pad(); buildTags(); if (open) renderCard(); if (listing) renderList(); };
  $('v-tree').onclick = () => view(false);
  $('v-list').onclick = () => view(true);
  $('skip').onclick = (e) => { e.preventDefault(); view(true); $('list').focus(); };
  $('story').onclick = storyDialog;
  $('send').onclick = sendDialog;
  $('home').onclick = () => { world?.home(); hintDone(); };
  $('z-in').onclick = () => world?.zoom(0.72);
  $('z-out').onclick = () => world?.zoom(1.38);
  $('q').oninput = find;
  $('q').onblur = () => ($('hits').hidden = true);
  $('q').onfocus = () => $('q').value && find();
  $('q').onkeydown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); hot = (hot + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % (hits.length || 1); paint(); }
    else if (e.key === 'Enter' && hits[hot]) go(hits[hot]);
    else if (e.key === 'Escape') { $('q').value = ''; find(); }
  };
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && open && !dlg.open && document.activeElement !== $('q')) closeCard(); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg && !dlg.querySelector('form')) dlg.close(); });
  addEventListener('hashchange', route);
  let down = null;
  $('gl').addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
  $('gl').addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 7) { down = null; return hintDone(); }
    down = null;
    const id = world?.pickAt(e.clientX, e.clientY);
    if (id) select(id);
  });
  $('gl').addEventListener('pointermove', (e) => { if (world && e.pointerType === 'mouse' && !e.buttons) $('gl').style.cursor = world.pickAt(e.clientX, e.clientY) ? 'pointer' : 'grab'; });
  addEventListener('resize', () => { pad(); if (world && world.L !== lastL) buildTags(); });
}
let lastL = null;
function route() {
  const h = location.hash.slice(1);
  if (h.startsWith('add=')) incoming(h.slice(4));
  else if (h && h !== open && store.get(h)?.name) select(h);
}

labels();
wire();
try {
  const [{ World }, { Vector3 }] = await Promise.all([import('./scene.js'), import('../vendor/three.js')]);
  projected = new Vector3();
  world = new World($('gl'));
  pad();
  world.build(store, { animate: !location.hash });
  world.home(0);
  world.onFrame = placeTags;
  const wasBuild = world.build.bind(world);
  world.build = (...a) => { wasBuild(...a); lastL = world.L; };
  lastL = world.L;
  await document.fonts.ready;
  buildTags();
} catch (err) {
  console.error(err);
  world = null;
  view(true);
}
route();
if (location.search.includes('debug')) window.__app = { world, store, select, dump: () => tags.map((g) => [g.id, g.x, g.y, g.w, g.h, g.shown]) };
