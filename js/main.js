import { Store, encode, decode } from './store.js';
import { Inbox, approved } from './inbox.js';
import { relation } from './kin.js';
import { t, pick, other, fullName, tagName, lateWord, getLang, setLang } from './i18n.js';

// The family files change together. Asking for all of them by the minute keeps a browser from
// mixing an old copy of one with a new copy of another.
const now = Math.floor(Date.now() / 60000);
const data = (file) => import(`../data/${file}.js?${now}`).then((m) => m.default);
const [INDEX, PUBLISHED] = await Promise.all([data('index'), data('published')]);

const $ = (id) => document.getElementById(id);
const phone = matchMedia('(max-width: 720px)');
const params = new URLSearchParams(location.search);
const remember = (k, v) => { try { v === undefined ? 0 : localStorage.setItem(k, v); return localStorage.getItem(k); } catch { return null; } };
const inbox = new Inbox(), loaded = new Map();
let store, me = remember('mewat-family.me.v1'), pair = null;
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
  clan: 'M4 17V4M4 4h11l-2.500 3.500L15 11H4', link: 'M7 5.500a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0zM18 5.500a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0zM4.500 8.500V11h11V8.500M10 11v6.500', tree: 'M10 18v-7M10 14l-4-3M10 13l4-3M10 2.500a5.500 5.500 0 0 1 5.500 6 4 4 0 0 1-3 4.500M10 2.500a5.500 5.500 0 0 0-5.500 6 4 4 0 0 0 3 4.500',
  phone: 'M4 3h3.500l1.500 4-2 1.500a10 10 0 0 0 4.500 4.500l1.500-2 4 1.500V16a1.500 1.500 0 0 1-1.500 1.500C8.500 17.500 2.500 11.500 2.500 4.500A1.500 1.500 0 0 1 4 3z', share: 'M10 12.500V2.500M6 6l4-3.500L14 6M4 10v7h12v-7',
  service: 'M10 2.500 16.500 5v5c0 4-3 6.500-6.500 7.800C6.500 16.500 3.500 14 3.500 10V5z', born: 'M3.500 5h13v12h-13zM3.500 9h13M7 3v3.500M13 3v3.500',
};
function icon(name) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  s.setAttribute('viewBox', '0 0 20 20'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', ICONS[name]); s.append(p);
  return s;
}

// ---------- families ----------
// A family's file is fetched when it is first needed, together with the families joined to it.
async function loadFamily(id, joined = true) {
  const f = INDEX.find((x) => x.id === id);
  if (!f) return;
  if (!loaded.has(id)) loaded.set(id, data(`families/${id}`));
  const file = await loaded.get(id);
  if (store) store.addBase(file.people); else store = new Store(file.people);
  f.story = file.story;
  if (joined) await Promise.all((f.links || []).map((x) => loadFamily(x, false).catch(() => {})));
}
// Someone named in a link may be in any family.
async function findPerson(id) {
  if (!id || !/^[a-z0-9-]{1,40}$/i.test(id)) return false;
  for (const f of INDEX) { if (store.get(id)) break; if (!loaded.has(f.id)) await loadFamily(f.id).catch(() => {}); }
  return !!store.get(id);
}
const address = (id = open, root = store.root) => {
  const q = new URLSearchParams(location.search);
  root === INDEX[0].id ? q.delete('family') : q.set('family', root);
  return `${location.pathname}${q.size ? `?${q}` : ''}${id ? `#${id}` : ''}`;
};
const fileOf = (head) => INDEX.find((f) => loaded.has(f.id) && store.get(f.id) && store.headOf(f.id) === head);
const setAddress = () => history.replaceState(null, '', address());
async function openFamily(id, person) {
  await loadFamily(id).catch(() => {});
  if (!store.get(id)) return;
  store.setView(INDEX.some((f) => f.id === id) && id !== person ? store.headOf(id) : id);
  open = null; pair = null; gen = 0;
  document.body.classList.remove('open');
  $('card').hidden = true;
  setAddress();
  changed();
  if (world) { pad(); world.highlight(null); }
  if (person) select(person); else world?.home();
}
const shareUrl = (id) => `${location.origin}${address(null, id)}`;

// ---------- fixed labels ----------
function labels() {
  document.documentElement.lang = getLang();
  document.documentElement.dir = getLang() === 'ur' ? 'rtl' : 'ltr';
  document.title = t('title');
  for (const [id, k] of [['title', 'title'], ['v-tree', 'tree'], ['v-list', 'list'], ['story', 'story'], ['hint', 'hint'], ['fams', 'families'], ['history', 'history'], ['lang', 'langBtn'], ['skip', 'skip']]) $(id).textContent = t(k);
  $('lang').lang = getLang() === 'ur' ? 'en' : 'ur';
  $('q').placeholder = t('search'); $('q').setAttribute('aria-label', t('search'));
  $('home').querySelector('span').textContent = t('whole'); $('home').setAttribute('aria-label', t('whole'));
  $('z-in').setAttribute('aria-label', t('zoomIn')); $('z-out').setAttribute('aria-label', t('zoomOut'));
  $('v-tree').setAttribute('aria-pressed', !listing); $('v-list').setAttribute('aria-pressed', listing);
  const root = store.get(store.root), waiting = inbox.waiting(store.changes).length;
  $('fam').querySelector('span').textContent = t('famOf', fullName(root));
  $('up').hidden = !store.part;
  if (store.part) $('up').querySelector('span').textContent = t('famPart', fullName(store.get(store.headOf(store.root))));
  $('story').hidden = !fileOf(store.headOf(store.root))?.story;
  $('send').hidden = !store.changes.length;
  $('send').classList.toggle('wait', waiting > 0);
  $('send').querySelector('span').textContent = t('mine'); $('send').setAttribute('aria-label', t('mine'));
  $('send').querySelector('i').textContent = store.changes.length;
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
      add(`${store.parentOf(n.id)}?`, { id: n.id, e, pos: n.pos, bud: true });
      continue;
    }
    const leaf = !n.kids.length;
    const name = el('button', { class: 'nm', type: 'button', onclick: () => select(n.id) }, el('b', { dir: 'auto' }, tagName(p)));
    const e = el('div', { class: `tag off${kind}${leaf ? ' leaf' : ''}${sp.length ? ' two' : ''}`, dir: document.documentElement.dir, style: `--hue:${n.hue.ink}` },
      // Husband and wife each have their own name to tap. A small branch marks a side that is known.
      sp.length ? el('div', { class: 'nms' }, name, sp.map((s) => el('button', { class: 'nm sp', type: 'button', 'data-id': s.id, onclick: () => select(s.id) }, s.parent && icon('tree'), el('b', { dir: 'auto' }, tagName(s))))) : name,
      leaf && el('button', { class: 'plus', type: 'button', 'aria-label': t('plus', fullName(p)), title: t('plus', fullName(p)), onclick: () => wizard({ to: n.id }) }, icon('plus')),
      !leaf && el('span', { class: 'more', 'aria-hidden': 'true' }, `+${n.kids.length}`));
    // Names on the outer boughs hang outwards, away from the trunk.
    const lean = !n.onTrunk && n.depth === crown + 1 && Math.abs(n.angle) > 0.75 ? Math.sign(n.angle) : 0;
    add(n.onTrunk ? `^${n.id}` : store.parentOf(n.id), { id: n.id, e, pos: n.pos, trunk: n.onTrunk, lean, badgeEl: e.querySelector('.more') });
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
  const who = open ? [open] : pair || [];
  const line = who.flatMap((id) => store.line(id).map((p) => p.id)), ends = who.map((id) => store.anchor(id)), me = open && ends[0];
  for (const g of tags) {
    g.e.classList.toggle('line', !g.bud && line.includes(g.id));
    g.e.classList.toggle('on', !g.bud && ends.includes(g.id));
    g.e.querySelectorAll('.sp').forEach((b) => b.classList.toggle('me', who.includes(b.dataset.id)));
    g.e.classList.toggle('dim', !!gen && world.L.nodes.get(g.id).depth + 1 !== gen);
  }
  const small = phone.matches, mine = me && store.parentOf(me);
  for (const g of groups) {
    const inLine = g.list.some((x) => !x.bud && line.includes(x.id));
    // With a person open: only their line, their children and their brothers and sisters.
    // With two people compared: only the two lines.
    g.use = pair && !open ? inLine : me ? (g.mode === '*' ? false : g.mode === '?' ? g.parent === me : inLine || g.parent === me) : g.mode !== '?';
    g.only = pair && !open ? line : me && inLine && (small || g.parent !== mine) && g.parent !== me ? line : null;
    g.loose = (gen && gen === g.level + 1) || g.level === world.L.nodes.get(world.L.crown).depth + 1 || inLine || g.mode === '?' || g.parent === me || g.list.some((x) => world.L.nodes.get(x.id).head);
    g.rank = g.mode === '^' ? 0 : inLine ? 1 + g.level * 0.01 : g.parent === me ? 2 : 3 + g.level + (g.mode ? 6 : 0) - (gen === g.level + 1 ? 20 : 0);
    if (inLine) g.list.sort((a, b) => line.includes(b.id) - line.includes(a.id));
  }
  groups.sort((a, b) => a.rank - b.rank);
}

const STEPS = [[0, 0], [0.55, 0], [-0.55, 0], [1.05, 0], [-1.05, 0]], FAR = [[1.6, 0], [-1.6, 0], [2.15, 0], [-2.15, 0]];
function placeTags() {
  if (listing) return;
  const focused = open || pair;
  const { nodes, edges } = world.L, ready = world.u.grow.value, taken = [], small = phone.matches;
  const free = { l: world.pad.left + 3, r: world.w - world.pad.right - 3, t: open ? 8 : small ? headH + 42 : headH + 2, b: world.h - world.pad.bottom - (small && open ? 4 : 64) };
  const clash = (g, m, list) => list.some((o) => g.x < o.x + o.w + m && g.x + g.w + m > o.x && g.y < o.y + o.h + m && g.y + g.h + m > o.y);
  const visible = new Set();
  for (const f of groups) {
    if (!f.use) continue;
    // Children are named only once their parent is.
    if (!focused && !gen && f.mode !== '^' && ![...visible].some((g) => g.id === f.parent)) continue;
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
        return g.x >= free.l && g.x + g.w <= free.r && g.y >= free.t && g.y + g.h <= free.b && !clash(g, g.shown ? 6 : 10, taken) && !clash(g, g.shown ? 6 : 10, here);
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
    const hidden = pair ? 0 : open && seen ? 0 : kids.length - seen;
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

// ---------- pals and gots ----------
// Names come from the history page's list, as suggestions only: a family writes what it knows.
let clans = [];
async function loadClans() {
  if (!clans.length) try { const h = await import('./history-data.js'); clans = [...h.PALS, ...h.GOTS].map(({ id, en, ur, also = [] }) => ({ id, en, ur, also })); } catch { return; }
  $('clans').replaceChildren(...clans.map((c) => el('option', { value: getLang() === 'ur' ? c.ur : c.en })));
}
const clanOf = (name) => { const q = plain(name.trim()); return clans.find((c) => [c.en, c.ur, ...c.also].some((n) => plain(n) === q)); };

// ---------- person card ----------
const chip = (p) => el('button', { class: `chip${p.name ? '' : ' bud'}`, type: 'button', onclick: () => (p.name ? select(p.id) : wizard({ edit: p.id })) }, p.name ? fullName(p) : `+ ${tagName(p)}`);
function kin(label, people) { return people.length ? el('div', {}, el('dt', {}, label), el('dd', {}, people.map(chip))) : null; }

function select(id, { fly = true } = {}) {
  const p = store.get(id);
  if (!p) return;
  if (!p.name) return wizard({ edit: id });
  if (!store.inView(id)) return void openFamily(store.headOf(id), id);
  open = id; gen = 0; pair = null;
  document.body.classList.add('open');
  setAddress();
  renderCard();
  $('card').scrollTop = 0;
  if (world) { pad(); world.highlight(id); markLine(); buildGens(); if (fly && !listing) world.focus(id); }
  hintDone();
}

function closeCard() {
  open = null;
  document.body.classList.remove('open');
  $('card').hidden = true;
  setAddress();
  if (world) { world.highlight(null); pad(); markLine(); world.home(); }
}

// Everyone has two sides. What is known opens; what is missing says so and can be added.
function sides(p, parents) {
  const plus = (label, to, as) => el('button', { class: 'chip bud', type: 'button', onclick: () => wizard({ to, as }) }, `+ ${label}`);
  const short = (q) => pick(q.short || q.name), row = (label, ...what) => el('div', {}, el('dt', {}, label), el('dd', {}, ...what));
  const own = p.spouseOf || store.spouses(p.id).length ? t('ownSide', short(p)) : t('goBack', short(p));
  if (!parents.length) return [el('h3', {}, own), el('p', { class: 'note', style: 'margin-bottom:10px' }, t('sideUnknown', short(p))), el('dl', { class: 'kin', style: 'margin:0' }, el('div', {}, el('dd', {}, plus(t('father'), p.id, 'father'), plus(t('mother'), p.id, 'mother'))))];
  const side = (label, sex) => {
    const q = parents.find((x) => x.sex === sex);
    if (!q) return row(label, plus(t(sex === 'f' ? 'mother' : 'father'), parents[0].id, sex === 'f' ? 'wife' : 'husband'));
    const top = store.get(store.headOf(q.id));
    return row(label, top !== q && el('button', { class: 'chip', type: 'button', onclick: () => openFamily(top.id) }, t('famOf', short(top)), el('small', {}, t('through', short(q)))),
      top === q && el('button', { class: 'chip', type: 'button', onclick: () => select(q.id) }, short(q)), top === q && plus(t('fatherOfN', short(q)), q.id, 'father'));
  };
  return [el('h3', {}, t('sides')), el('dl', { class: 'kin two', style: 'margin:0' }, side(t('fatherSide'), 'm'), side(t('motherSide'), 'f'))];
}

function renderCard() {
  if (store.get(open).clan && !clans.length) loadClans().then(() => clans.length && open && renderCard());
  const p = store.get(open), c = $('card'), at = store.get(store.anchor(open));
  const sp = store.spouses(p.id), kids = store.kidsOf(p.id), sibs = store.siblings(p.id), parents = store.parents(p.id);
  const head = store.headOf(p.id), married = at !== p, change = store.changes.find((q) => q.id === p.id);
  let deep = 0;
  for (let row = kids; row.length && deep < 4; deep++) row = row.flatMap((k) => store.kidsOf(k.id));
  const rel = me && me !== p.id && store.get(me) && relation(store, me, p.id, getLang());
  const facts = [...(p.facts || []).map((f) => [f.k, pick(f)])];
  if (p.born) facts.push(['born', p.born]);
  if (p.clan) facts.push(['clan', p.clan]);
  if (p.place) facts.push(['place', p.place]);
  if (p.work) facts.push(['work', p.work]);
  const line = store.line(open), alt = other(p.name);
  const digits = (p.phone || '').replace(/\D/g, '').replace(/^00/, '').replace(/^0(?=3\d{9}$)/, '92');
  let sure = false;
  c.replaceChildren(...[
    el('button', { class: 'x', type: 'button', 'aria-label': t('close'), onclick: closeCard }, icon('x')),
    el('h2', { tabindex: -1, id: 'who' }, fullName(p)),
    alt && alt !== fullName(p) && el('p', { class: `alt ${getLang() === 'en' ? 'ur' : 'lat'}`, lang: getLang() === 'en' ? 'ur' : 'en', style: 'text-align:end' }, alt),
    el('p', { class: 'meta' }, el('span', {}, married ? t('marriedInto', fullName(at)) : t('gen', store.generation(open))), p.late && el('span', {}, lateWord(p)), ),
    me === p.id && el('p', { class: 'rel' }, t('isYou')),
    rel && el('button', { class: 'rel', type: 'button', onclick: () => relateDialog(open) }, t('isYour', pick(p.short || p.name), rel.text)),
    change && el('p', { class: `state ${inbox.status(change)}` }, t('local')[inbox.status(change)]),
    p.story && el('p', { class: 'txt' }, pick(p.story)),
    p.note && el('p', { class: 'txt' }, p.note),
    facts.length > 0 && el('ul', { class: 'facts' }, facts.map(([k, v]) => el('li', {}, icon(ICONS[k] ? k : 'work'), k === 'clan' && clanOf(v) ? el('a', { href: `history.html#${clanOf(v).id}` }, v) : el('span', {}, v)))),
    p.confirm && el('p', { class: 'warn' }, el('b', {}, t('confirm')), pick(p.confirm)),
    el('div', { class: 'tools' },
      !rel && me !== p.id && el('button', { type: 'button', onclick: () => relateDialog(open) }, icon('link'), t('related')),
      kids.length > 0 && !married && store.root !== p.id && el('button', { type: 'button', onclick: () => openFamily(p.id, p.id) }, icon('tree'), t('onlyThis')),
      store.root === p.id && store.part && el('button', { type: 'button', onclick: () => openFamily(head, p.id) }, icon('tree'), t('wholeOf', pick(store.get(head).name))),
      married && p.parent && el('button', { type: 'button', onclick: () => openFamily(head, p.id) }, icon('tree'), t('wholeOf', pick(store.get(head).name))),
      !p.late && !digits && deep < 3 && me !== p.id && el('button', { type: 'button', onclick: () => contactDialog(p) }, icon('phone'), t('askContact')),
      store.published(p.id) && el('button', { type: 'button', onclick: () => share(fullName(p), `${location.origin}${address(p.id)}`) }, icon('share'), t('shareFam'))),
    line.length > 1 && el('h3', {}, t('lineTitle', pick(at.short || at.name))),
    line.length > 1 && el('ol', { class: 'line' }, line.map((q, i) => {
      const s = store.spouses(q.id).filter((v) => v.name).map(fullName);
      const label = fullName(q) + (s.length ? ` ${t('and')} ${s.join(', ')}` : '');
      return el('li', {}, i ? el('button', { type: 'button', onclick: () => select(q.id) }, label) : el('span', {}, label));
    })),
    ...sides(p, parents),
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
        const next = p.added ? p.parent || p.spouseOf || p.fatherOf : p.id, before = store.changes.map((q) => q.id);
        store.remove(p.id);
        const now = new Set(store.changes.map((q) => q.id));
        inbox.withdraw(before.filter((x) => !now.has(x))).then(() => deliver());
        changed();
        store.get(next)?.name ? select(next) : openFamily(store.root);
      } }, t('undo'))),
  ].filter(Boolean));
  c.style.setProperty('--hue', hueOf(open));
  c.hidden = false;
}

let headH = 78;
function pad() {
  headH = document.querySelector('header').offsetHeight;
  document.documentElement.style.setProperty('--head', `${headH}px`);
  if (!world) return;
  const rtl = getLang() === 'ur';
  if (phone.matches) world.setPad(open ? { top: 60, bottom: innerHeight * 0.56 } : { top: headH + 38, bottom: pair ? 130 : 60 });
  else world.setPad(open ? { [rtl ? 'left' : 'right']: 400, top: 40 } : { top: headH, bottom: pair ? 120 : 56, [rtl ? 'right' : 'left']: innerHeight < 500 ? 0 : 215 });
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
const place = (p) => { const up = store.get(p.parent) || store.get(p.spouseOf); return !up ? '' : p.parent ? t('relOf', t(p.sex === 'f' ? 'daughter' : 'son'), fullName(up)) : t('marriedInto', fullName(up)); };
const lookup = (q, n = 8, ok = () => true) => (plain(q.trim()) ? store.all().filter((p) => p.name && ok(p) && plain(`${p.name.en} ${p.name.ur}`).includes(plain(q.trim()))).slice(0, n) : []);
function find() {
  const q = plain($('q').value.trim()), box = $('hits');
  hits = lookup(q);
  hot = 0;
  box.hidden = !q;
  $('q').setAttribute('aria-expanded', !!q);
  box.replaceChildren(...(hits.length ? hits.map((p, i) => {
    const rel = place(p);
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

function wizard({ to, edit, founder, as }) {
  hintDone();
  if (founder || store.get(edit)?.founder) loadClans();
  const target = store.get(edit || to);
  const before = edit && store.changes.find((c) => c.id === edit);
  const d = edit ? { ...(before || {}), id: edit, sex: target.sex, name: { ...(target.name || { en: '', ur: '' }) }, late: !!target.late, born: target.born, place: target.place, clan: target.clan, work: target.work, note: target.note, phone: target.phone }
    : { id: store.newId(), name: { en: '', ur: '' }, ...(founder && { sex: 'm', founder: true }) };
  const PRESET = { father: { sex: 'm', fatherOf: to }, mother: { sex: 'f', fatherOf: to }, husband: { sex: 'm', spouseOf: to }, wife: { sex: 'f', spouseOf: to } };
  if (as) Object.assign(d, PRESET[as]);
  const adding = [...(as ? [] : ['who']), 'name', 'more', 'contact', 'check'];
  let steps = founder ? ['name', 'more', 'check'] : edit ? ['name', 'more', 'contact', 'check'] : adding;
  let i = 0, err = '', who = inbox.sender || { name: '', phone: '' }, ask = !inbox.sender, linked = null;
  const next = () => { i++; if (steps[i] === 'contact' && d.late) i++; err = ''; draw(); };
  const back = () => {
    if (linked) { linked = null; Object.assign(d, { id: store.newId() }); steps = adding; i = steps.indexOf('name') + 1; }
    i--; if (steps[i] === 'contact' && d.late) i--; err = ''; draw(); };
  const field = (key, label, { area, optional, get = () => d[key] || '', set = (v) => (d[key] = v), ...attrs } = {}) => {
    const input = el(area ? 'textarea' : 'input', { id: `f-${key}`, ...attrs, oninput: (e) => set(e.target.value) });
    input.value = get();
    return el('label', { class: 'fld' }, el('span', {}, label, optional && el('em', {}, ` (${t('optional')})`)), input);
  };
  const views = {
    who: () => {
      const at = store.get(store.anchor(to)), opt = (k, set) => el('button', { type: 'button', onclick: () => { delete d.parent; delete d.spouseOf; delete d.fatherOf; Object.assign(d, set); next(); } }, t(k));
      const canFather = !target.parent;
      return [el('h2', {}, t('who', fullName(target))), el('div', { class: 'opts' },
        opt('son', { sex: 'm', parent: at.id }), opt('daughter', { sex: 'f', parent: at.id }),
        !target.spouseOf && (target.sex === 'f' ? opt('husband', { sex: 'm', spouseOf: to }) : opt('wife', { sex: 'f', spouseOf: to })),
        canFather && opt('father', PRESET.father), canFather && opt('mother', PRESET.mother),
        target.parent && opt('brother', { sex: 'm', parent: target.parent }), target.parent && opt('sister', { sex: 'f', parent: target.parent }))];
    },
    name: () => [el('h2', {}, as ? t('nameOf', t(as), fullName(target)) : t(founder ? 'founderTitle' : 'sName')), founder && el('p', { class: 'note', style: 'margin-bottom:16px' }, t('founderNote')), edit && !target.name && el('p', { class: 'note', style: 'margin-bottom:16px' }, t('unnamedNote')),
      field('en', t('nameEn'), { get: () => d.name.en, set: (v) => (d.name.en = v), maxlength: 60, autocomplete: 'off', dir: 'ltr', autocapitalize: 'words' }),
      field('ur', t('nameUr'), { get: () => d.name.ur, set: (v) => (d.name.ur = v), maxlength: 60, autocomplete: 'off', dir: 'rtl', lang: 'ur', optional: true }),
      (() => { const c = el('input', { type: 'checkbox', id: 'f-late', onchange: (e) => (d.late = e.target.checked) }); c.checked = !!d.late; return el('label', { class: 'chk' }, c, t('isLate')); })(),
      !edit && !founder && el('div', { class: 'same', id: 'same' })],
    more: () => founder ? [el('h2', {}, t('sFounder')), field('place', t('founderPlace'), { optional: true, maxlength: 80 }), field('clan', t('clan'), { optional: true, maxlength: 60, list: 'clans', autocomplete: 'off' }), field('note', t('note'), { optional: true, area: true, maxlength: 400 })]
      : [el('h2', {}, t('sMore')), field('born', t('born'), { optional: true, inputmode: 'numeric', maxlength: 12 }), field('place', t('place'), { optional: true, maxlength: 80 }), field('work', t('work'), { optional: true, maxlength: 120 }), target.founder && field('clan', t('clan'), { optional: true, maxlength: 60, list: 'clans', autocomplete: 'off' }), field('note', t('note'), { optional: true, area: true, maxlength: 400 })],
    contact: () => [el('h2', {}, t('sContact')), field('phone', t('phone'), { optional: true, type: 'tel', inputmode: 'tel', maxlength: 20, dir: 'ltr', placeholder: '+92 300 1234567' }), el('p', { class: 'note' }, t('phoneNote'))],
    check: () => {
      const up = store.get(d.parent || d.spouseOf || d.fatherOf);
      const rel = d.fatherOf ? (d.sex === 'f' ? 'mother' : 'father') : d.parent ? (d.sex === 'f' ? 'daughter' : 'son') : d.sex === 'f' ? 'wife' : 'husband';
      return [el('h2', {}, t('sCheck')), el('div', { class: 'sum' }, el('b', {}, d.name.en || d.name.ur), d.name.en && d.name.ur && el('span', { class: 'ur', style: 'text-align:end' }, d.name.ur),
        up && !edit && el('span', {}, t('relOf', t(rel), fullName(up))), d.late && el('span', {}, lateWord(d)), ...['born', 'place', 'clan', 'work', 'note', !d.late && 'phone'].map((k) => d[k] && el('span', {}, `${t(k)}: `, el('bdi', {}, d[k])))),
        ask ? el('fieldset', { class: 'who' }, el('legend', {}, t('senderTitle')),
          field('sname', t('senderName'), { get: () => who.name, set: (v) => (who = { ...who, name: v }), maxlength: 60, autocomplete: 'name' }),
          field('sphone', t('senderPhone'), { get: () => who.phone, set: (v) => (who = { ...who, phone: v }), optional: true, type: 'tel', inputmode: 'tel', maxlength: 20, dir: 'ltr', autocomplete: 'tel' }),
          el('p', { class: 'note' }, t('senderNote')))
          : el('p', { class: 'note', style: 'margin-top:14px' }, `${t('sendingAs', who.name)} `, el('button', { class: 'txtb', type: 'button', onclick: () => { ask = true; draw(); } }, t('change')))];
    },
  };
  // Someone already on the tree is joined, never written a second time.
  const same = () => {
    const box = $('same');
    if (!box) return;
    const key = d.parent ? 'parent' : d.spouseOf ? 'spouseOf' : 'fatherOf', q = d.name.en.trim().length > 2 ? d.name.en : d.name.ur.trim().length > 2 ? d.name.ur : '';
    const list = lookup(q, 4, (p) => p.sex === d.sex && p.id !== d[key] && !p[key] && (key !== 'fatherOf' || store.headOf(d.fatherOf) !== store.headOf(p.id)));
    box.replaceChildren(...(list.length ? [el('p', { class: 'note' }, t('already')), ...list.map((p) => el('button', { class: 'chip', type: 'button', onclick: () => {
      const old = store.changes.find((c) => c.id === p.id) || {};
      linked = p;
      Object.assign(d, old, { id: p.id, name: { ...p.name }, late: !!p.late, [key]: d[key] });
      steps = [...(as ? [] : ['who']), 'name', 'check']; i = steps.length - 1; err = ''; draw();
    } }, fullName(p), place(p) && el('small', {}, place(p))))] : []));
  };
  const submit = (e) => {
    e.preventDefault();
    const s = steps[i];
    if (s === 'name' && !d.name.en.trim() && !d.name.ur.trim()) { err = t('needName'); return draw(); }
    if (s !== 'check') return next();
    if (ask && !who.name.trim()) { err = t('needSender'); return draw(); }
    if (ask) inbox.setSender(who.name, who.phone);
    if (d.late) delete d.phone;
    const p = store.put(d);
    dlg.close();
    changed();
    if (!p) return;
    founder ? openFamily(p.id, p.id) : select(p.id);
    if (!store.saved) return toast(t('notSaved'), t('otherWay'), sendDialog);
    toast(t('sending', fullName(p)));
    deliver().then((ok) => toast(ok ? t('sentOk', fullName(p)) : t('sentLater', fullName(p)), ok ? t('seeMine') : t('otherWay'), sendDialog));
  };
  const draw = () => {
    const s = steps[i];
    dialog(el('form', { class: 'step', novalidate: true, onsubmit: submit }, xBtn(),
      el('div', { class: 'prog' }, steps.map((_, k) => el('i', { class: k <= i ? 'd' : '' })), el('span', {}, t('step', i + 1, steps.length))),
      ...views[s]().filter(Boolean), err && el('p', { class: 'err', role: 'alert' }, err),
      el('div', { class: 'nav' }, i > 0 && el('button', { class: 'btn sub', type: 'button', onclick: back }, t('back')),
        s !== 'who' && el('button', { class: 'btn main', type: 'submit' }, s === 'check' ? t(edit ? 'saveEdit' : 'save') : t('next')))));
    if (s === 'name') { dlg.querySelectorAll('#f-en,#f-ur').forEach((x) => x.addEventListener('input', same)); same(); }
    (dlg.querySelector('.fld input') || dlg.querySelector('.opts button, .btn.main'))?.focus({ preventScroll: true });
  };
  draw();
}

function sendDialog() {
  const waiting = inbox.waiting(store.changes), url = `${location.origin}${location.pathname}#add=${encode(waiting)}`;
  const link = el('input', { class: 'link', readonly: true, value: url, 'aria-label': t('copy'), onfocus: (e) => e.target.select() });
  const copy = el('button', { class: 'btn sub', type: 'button', onclick: async () => {
    try { await navigator.clipboard.writeText(url); copy.textContent = t('copied'); } catch { copy.textContent = t('copyFail'); link.focus(); }
  } }, t('copy'));
  const again = el('button', { class: 'btn main', type: 'button', onclick: async () => {
    if (!inbox.sender) return senderDialog(sendDialog);
    again.textContent = t('trying'); again.disabled = true;
    await deliver(); sendDialog();
  } }, t('tryAgain'));
  dialog(el('div', { class: 'step' }, xBtn(), el('h2', {}, t('sendTitle')), el('p', {}, t('sendBody')),
    el('ul', { class: 'mine' }, store.changes.map((c) => { const st = inbox.status(c); return el('li', {}, el('button', { type: 'button', onclick: () => { dlg.close(); select(c.id); } }, pick(c.name)), el('span', { class: `state ${st}` }, t('local')[st])); })),
    waiting.length > 0 && el('p', { class: 'warn' }, t('sendWait')),
    waiting.some((c) => c.phone) && el('p', { class: 'note', style: 'margin-top:10px' }, t('hasPhone')),
    waiting.length > 0 && link,
    waiting.length > 0 && el('div', { class: 'acts', style: 'margin-top:16px' }, again, el('a', { class: 'btn green', target: '_blank', rel: 'noopener', href: `https://wa.me/?text=${encodeURIComponent(`${t('waText')}\n${url}`)}` }, t('sendWa')), copy)));
}

const input = (label, id, value, attrs = {}) => { const e = el(attrs.area ? 'textarea' : 'input', { id, ...attrs, area: null }); e.value = value; return [e, el('label', { class: 'fld' }, el('span', {}, label), e)]; };
function senderDialog(then) {
  const s = inbox.sender || { name: '', phone: '' };
  const [n, nf] = input(t('senderName'), 'f-sname', s.name, { maxlength: 60, autocomplete: 'name' }), [ph, pf] = input(`${t('senderPhone')} (${t('optional')})`, 'f-sphone', s.phone, { type: 'tel', maxlength: 20, dir: 'ltr', autocomplete: 'tel' });
  dialog(el('form', { class: 'step', novalidate: true, onsubmit: (e) => { e.preventDefault(); if (!n.value.trim()) return n.focus(); inbox.setSender(n.value, ph.value); then(); } }, xBtn(), el('h2', {}, t('senderTitle')), nf, pf, el('p', { class: 'note' }, t('senderNote')),
    el('div', { class: 'nav' }, el('button', { class: 'btn main', type: 'submit' }, t('next')))));
}

// Hand in whatever has not been handed in yet, then show the new state.
async function deliver() {
  if (!inbox.sender) return false;
  const ok = await inbox.flush(store.changes, (id) => store.published(id));
  labels();
  if (open) renderCard();
  return ok && !inbox.waiting(store.changes).length;
}

function contactDialog(p) {
  const s = inbox.sender || { name: '', phone: '' };
  const [n, nf] = input(t('senderName'), 'f-cname', s.name, { maxlength: 60, autocomplete: 'name' }), [ph, pf] = input(t('senderPhone'), 'f-cphone', s.phone, { type: 'tel', inputmode: 'tel', maxlength: 20, dir: 'ltr', autocomplete: 'tel' });
  const [m, mf] = input(`${t('askMsg')} (${t('optional')})`, 'f-cmsg', '', { area: true, maxlength: 400 }), err = el('p', { class: 'err', role: 'alert' });
  dialog(el('form', { class: 'step', novalidate: true, onsubmit: async (e) => {
    e.preventDefault();
    if (!n.value.trim()) { err.textContent = t('needSender'); return n.focus(); }
    if (ph.value.replace(/\D/g, '').length < 7) { err.textContent = t('needPhone'); return ph.focus(); }
    inbox.setSender(n.value, ph.value);
    const b = dlg.querySelector('.btn.main'); b.disabled = true; b.textContent = t('trying');
    try { await inbox.contact(p, m.value); dlg.close(); toast(t('askSent')); } catch { err.textContent = t('askFail'); b.disabled = false; b.textContent = t('askSend'); }
  } }, xBtn(), el('h2', {}, t('askTitle', fullName(p))), el('p', { class: 'lead' }, t('askBody')), nf, pf, mf, err, el('div', { class: 'nav' }, el('button', { class: 'btn main', type: 'submit' }, t('askSend')))));
}

async function share(name, url) {
  const text = t('shareText', name);
  try { if (navigator.share) return void (await navigator.share({ title: t('title'), text, url })); } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); toast(t('linkCopied')); } catch { dialog(el('div', { class: 'step' }, xBtn(), el('h2', {}, name), el('input', { class: 'link', readonly: true, value: url }))); }
}

// ---------- which family ----------
function familiesDialog() {
  const list = [...INDEX.map((f) => ({ ...f, head: store.get(f.id) ? store.headOf(f.id) : f.id, n: loaded.has(f.id) && store.get(f.id) ? store.size(store.headOf(f.id)) : f.count })),
    ...store.heads().filter((p) => !INDEX.some((f) => store.get(f.id) && store.headOf(f.id) === p.id)).map((p) => ({ id: p.id, head: p.id, name: p.name, place: p.place && { en: p.place, ur: p.place }, n: store.size(p.id) }))];
  const now = store.headOf(store.root), box = el('ul', { class: 'fams' });
  const show = (q) => {
    const on = list.filter((f) => plain(`${f.name.en} ${f.name.ur} ${f.place?.en || ''} ${f.place?.ur || ''}`).includes(plain(q.trim())));
    box.replaceChildren(...(on.length ? on.map((f) => el('li', {}, el('button', { type: 'button', 'aria-current': String(f.head === now), onclick: () => { dlg.close(); openFamily(f.id); } }, el('b', {}, t('famOf', pick(f.name))), f.place && el('span', {}, pick(f.place)), el('em', {}, `${t('people', f.n)}${f.head === now ? ` · ${t('famHere')}` : ''}`))),
      ) : [el('li', { class: 'note' }, t('famNone'))]));
  };
  show('');
  dialog(el('div', { class: 'step' }, xBtn(), el('h2', {}, t('famTitle')), el('p', { class: 'lead' }, t('famBody')),
    list.length > 5 && el('div', { class: 'fld' }, el('input', { type: 'search', placeholder: t('famFind'), 'aria-label': t('famFind'), oninput: (e) => show(e.target.value) })), box,
    el('div', { class: 'acts' }, el('button', { class: 'btn main', type: 'button', onclick: () => wizard({ founder: true }) }, icon('plus'), t('famStart')),
      fileOf(now)?.story && el('button', { class: 'btn sub', type: 'button', onclick: storyDialog }, fileOf(now).story[getLang()].title),
      store.published(store.root) && el('button', { class: 'btn sub', type: 'button', onclick: () => share(t('famOf', fullName(store.get(store.root))), shareUrl(store.root)) }, icon('share'), t('shareFam')))));
}

// ---------- how are we related? ----------
function chooser(title, not, then) {
  const box = el('div', { class: 'picks' });
  const show = (q) => box.replaceChildren(...(q.trim() ? lookup(q, 8, (p) => p.id !== not) : store.all().filter((p) => p.name && p.id !== not && !store.kidsOf(p.id).length).slice(-8)).map((p) => el('button', { class: 'chip', type: 'button', onclick: () => then(p.id) }, fullName(p), place(p) && el('small', {}, place(p)))));
  show('');
  dialog(el('div', { class: 'step' }, xBtn(), el('h2', {}, title), el('div', { class: 'fld' }, el('input', { type: 'search', placeholder: t('search'), 'aria-label': t('search'), autocomplete: 'off', oninput: (e) => show(e.target.value) })), box));
  dlg.querySelector('input').focus({ preventScroll: true });
}
function relateDialog(b, a = me) {
  if (!store.get(a) || a === b) return chooser(t('whoAreYou'), b, (id) => { me = remember('mewat-family.me.v1', id); if (!me) me = id; if (open) renderCard(); relateDialog(b, id); });
  const A = store.get(a), B = store.get(b), r = relation(store, a, b, getLang()), short = (p) => pick(p.short || p.name);
  dialog(el('div', { class: 'step' }, xBtn(), el('p', { class: 'note' }, a === me && t('youAre', fullName(A))),
    el('h2', { class: 'big' }, !r ? t('noLink', short(B), short(A)) : a === me ? t('isYour', short(B), r.text) : t('isOf', short(B), short(A), r.text)),
    r && el('ol', { class: 'path' }, [...new Set(r.ids)].map((id) => el('li', { class: id === r.meet ? 'meet' : id === a || id === b ? 'end' : '' }, el('span', {}, fullName(store.get(id)))))),
    el('div', { class: 'acts' },
      r && world && el('button', { class: 'btn main', type: 'button', onclick: () => { dlg.close(); showPair(a, b, r); } }, t('showPath')),
      el('button', { class: 'btn sub', type: 'button', onclick: () => chooser(t('whoOther'), b, (id) => relateDialog(b, id)) }, t('another')),
      a === me && el('button', { class: 'btn bare', type: 'button', onclick: () => { me = null; relateDialog(b); } }, t('notMe')))));
}
async function showPair(a, b, r) {
  const top = store.headOf(r.meet || a);
  if (!store.inView(a) || !store.inView(b)) await openFamily(top);
  if (listing) view(false);
  open = null; gen = 0; pair = [a, b];
  document.body.classList.remove('open');
  $('card').hidden = true;
  setAddress(); pad(); buildGens();
  world.highlight([a, b]); markLine(); world.home();
  const p = store.get(b), q = store.get(a), short = (x) => pick(x.short || x.name);
  toast(a === me ? t('isYour', short(p), r.text) : t('isOf', short(p), short(q), r.text), t('done'), endPair, 0);
}
function endPair() { if (!pair) return; pair = null; $('toast').hidden = true; if (!world) return; world.highlight(null); pad(); markLine(); }

function incoming(code) {
  setAddress();
  const list = decode(code);
  if (!list.length) return dialog(el('div', { class: 'step' }, xBtn(), el('h2', {}, t('inTitle')), el('p', {}, t('inBad'))));
  dialog(el('div', { class: 'step' }, xBtn(), el('h2', {}, t('inTitle')), el('ul', { class: 'sum' }, list.map((p) => el('li', {}, pick(p.name)))), el('p', { style: 'margin-top:16px' }, t('inBody')),
    el('div', { class: 'nav' }, el('button', { class: 'btn sub', type: 'button', onclick: () => dlg.close() }, t('inNo')), el('button', { class: 'btn main', type: 'button', onclick: () => {
      store.putMany(list); dlg.close(); changed();
      const first = list.find((p) => store.get(p.id)); if (first) select(first.id);
      deliver();
    } }, t('inYes')))));
}

function storyDialog() {
  const s = fileOf(store.headOf(store.root))?.story?.[getLang()];
  if (!s) return;
  dialog(el('div', { class: 'step story' }, xBtn(), el('h2', {}, s.title), s.paras.map((p) => el('p', {}, p)),
    el('blockquote', {}, el('p', {}, s.ask), el('p', {}, s.pray)), el('p', { class: 'by' }, s.by), el('p', { class: 'by' }, s.check)));
}

let toastTimer;
function toast(msg, action, fn, ms = 15000) {
  clearTimeout(toastTimer);
  $('toast').replaceChildren(el('span', {}, msg), action ? el('button', { type: 'button', onclick: () => { $('toast').hidden = true; fn(); } }, action) : '');
  $('toast').hidden = false;
  if (ms) toastTimer = setTimeout(() => ($('toast').hidden = true), ms);
}
const hintDone = () => $('hint').classList.add('gone');
setTimeout(() => hintDone(), 12000);

function changed() {
  world?.build(store);
  buildTags();
  if (listing) renderList();
  labels();
}

// ---------- start ----------
function wire() {
  $('lang').onclick = () => { if (pair) endPair(); $('toast').hidden = true; setLang(getLang() === 'en' ? 'ur' : 'en'); labels(); pad(); buildTags(); if (open) renderCard(); if (listing) renderList(); };
  $('v-tree').onclick = () => view(false);
  $('v-list').onclick = () => view(true);
  $('skip').onclick = (e) => { e.preventDefault(); view(true); $('list').focus(); };
  $('story').onclick = storyDialog;
  $('fam').onclick = $('fams').onclick = familiesDialog;
  $('up').onclick = () => openFamily(store.headOf(store.root));
  $('send').onclick = sendDialog;
  $('home').onclick = () => { endPair(); world?.home(); hintDone(); };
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
  addEventListener('online', deliver);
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
async function route() {
  const h = location.hash.slice(1);
  if (h.startsWith('add=')) incoming(h.slice(4));
  else if (h && h !== open && (await findPerson(h)) && store.get(h).name) select(h);
}

// Entries the owner has approved since the files were last written. The site opens without
// them if the database is slow, and adds them when they come.
const want = params.get('family');
const news = approved().then((list) => list.filter((p) => !PUBLISHED.includes(p.key)), () => []);
await loadFamily(INDEX.some((f) => f.id === want) ? want : INDEX[0].id);
const early = await Promise.race([news, new Promise((r) => setTimeout(r, 2500))]);
if (early) store.approve(early);
if (want && (await findPerson(want))) store.setView(want);
else store.setView(store.headOf(INDEX[0].id));
const from = location.hash.slice(1);
if (from && !from.startsWith('add=') && (await findPerson(from)) && !store.inView(from)) store.setView(store.headOf(from));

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
if (params.has('debug')) window.__app = { world, store, select, inbox, openFamily, relateDialog, dump: () => tags.map((g) => [g.id, g.x, g.y, g.w, g.h, g.shown]) };
if (!early) { const late = await news; if (store.approve(late)) { changed(); route(); } }
// Entries that have since been published are part of the record now; the rest are tried again.
{
  const done = inbox.arrived(store.changes, (id) => store.base.find((p) => p.id === id));
  if (done.length) { store.drop(done); changed(); if (open) renderCard(); }
  inbox.retract();
  if (store.changes.length) deliver();
}
