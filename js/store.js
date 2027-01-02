// Family record + this visitor's own additions (kept in their browser, passed on by link).
const KEY = 'mewat-family.changes.v1';
const ID = /^[a-z0-9-]{1,40}$/i;
const LIMITS = { en: 60, ur: 60, born: 12, place: 80, clan: 60, work: 120, note: 400, phone: 20 };
const MAX_PEOPLE = 500;

const text = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n) : '');

// Everything that arrives by link or from storage passes through here.
export function cleanPerson(raw) {
  if (!raw || typeof raw !== 'object' || !ID.test(raw.id || '')) return null;
  const p = { id: raw.id, sex: raw.sex === 'f' ? 'f' : 'm' };
  const en = text(raw.name?.en, LIMITS.en), ur = text(raw.name?.ur, LIMITS.ur);
  if (!en && !ur) return null;
  p.name = { en: en || ur, ur: ur || en };
  if (ID.test(raw.parent || '')) p.parent = raw.parent;
  if (ID.test(raw.spouseOf || '')) p.spouseOf = raw.spouseOf;
  if (ID.test(raw.fatherOf || '')) p.fatherOf = raw.fatherOf;
  if (raw.late === true) p.late = true;
  if (raw.founder === true) p.founder = true; // the first person of a new family
  for (const k of ['born', 'place', 'clan', 'work', 'note', 'phone']) {
    let v = text(raw[k], LIMITS[k]);
    if (k === 'phone') v = v.replace(/[^\d+ -]/g, '');
    if (v) p[k] = v;
  }
  return p;
}

export function cleanAll(list) {
  if (!Array.isArray(list)) return [];
  return list.slice(0, MAX_PEOPLE).map(cleanPerson).filter(Boolean);
}

const LINKS = ['parent', 'spouseOf', 'fatherOf'];

// Merge the record with a list of changes. A change whose id already exists is an edit.
// An edit may join two families (give a father or a marriage), but never re-hang someone.
export function merge(base, changes) {
  const map = new Map(base.map((p) => [p.id, { ...p }]));
  for (const c of changes) {
    const old = map.get(c.id);
    if (old) {
      const { parent, spouseOf, fatherOf, founder, ...edit } = c;
      const renamed = !old.name || edit.name.en !== old.name.en || edit.name.ur !== old.name.ur;
      const next = { ...old, ...edit, late: !!c.late, short: renamed ? undefined : old.short, local: true };
      if (!old.parent && parent) next.parent = parent;
      if (!old.spouseOf && spouseOf) next.spouseOf = spouseOf;
      if (!old.fatherOf && fatherOf) next.fatherOf = fatherOf;
      map.set(c.id, next);
    } else {
      map.set(c.id, { ...c, local: true, added: true });
    }
  }
  for (const p of map.values()) {
    const child = p.fatherOf && map.get(p.fatherOf);
    if (child && !child.parent && child !== p) child.parent = p.id;
  }
  // Links to nobody, to oneself or round in a circle are dropped.
  for (const p of map.values()) {
    for (const k of ['parent', 'spouseOf']) if (p[k] && (p[k] === p.id || !map.has(p[k]))) delete p[k];
    const seen = new Set([p.id]);
    for (let q = p; q?.parent; q = map.get(q.parent)) { if (seen.has(q.parent)) { delete q.parent; break; } seen.add(q.parent); }
  }
  // Keep only people joined to the published record or to a family started here.
  const near = new Map([...map.keys()].map((id) => [id, []]));
  for (const p of map.values()) for (const k of LINKS) if (map.has(p[k])) { near.get(p.id).push(p[k]); near.get(p[k]).push(p.id); }
  const keep = new Set(), queue = [...base.map((p) => p.id), ...[...map.values()].filter((p) => p.founder).map((p) => p.id)];
  while (queue.length) {
    const id = queue.pop();
    if (keep.has(id)) continue;
    keep.add(id);
    queue.push(...near.get(id));
  }
  for (const id of map.keys()) if (!keep.has(id)) map.delete(id);
  return map;
}

export const encode = (list) => {
  const bytes = new TextEncoder().encode(JSON.stringify(list));
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
export const decode = (str) => {
  try {
    const s = atob(str.replace(/-/g, '+').replace(/_/g, '/'));
    return cleanAll(JSON.parse(new TextDecoder().decode(Uint8Array.from(s, (c) => c.charCodeAt(0)))));
  } catch { return []; }
};

// `base` is the published record, one array of people per family file.
export class Store {
  constructor(base = []) {
    this.saved = true;
    this.changes = [];
    this.base = base;
    try { this.changes = cleanAll(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { /* private mode */ }
    this.rebuild();
    this.setView(base[0]?.id || this.heads()[0]?.id);
  }

  // More families can arrive later; nobody is taken twice.
  addBase(people) {
    const have = new Set(this.base.map((p) => p.id));
    this.base = [...this.base, ...people.filter((p) => !have.has(p.id))];
    if (this.okayed) this.approve(this.okayed); else this.rebuild();
  }

  // Entries the owner has approved count as published from that moment on.
  approve(list) {
    this.okayed = list; // someone may belong to a family that is not loaded yet
    const people = cleanAll(list).map(({ phone, ...p }) => p);
    if (!people.length) return false;
    this.base = [...merge(this.base, people).values()].map(({ local, added, ...p }) => p);
    this.rebuild();
    return true;
  }

  rebuild() {
    this.map = merge(this.base, this.changes);
    this.byParent = new Map();
    this.wed = new Map();
    const push = (m, k, v) => { const l = m.get(k) || m.set(k, []).get(k); if (!l.includes(v)) l.push(v); };
    for (const p of this.map.values()) if (p.spouseOf) { push(this.wed, p.spouseOf, p.id); push(this.wed, p.id, p.spouseOf); }
    // When husband and wife are both born into the same tree, a child added under the wife
    // belongs on the husband's branch, so that brothers and sisters always stand together.
    for (const p of this.map.values()) {
      const up = this.get(p.parent), men = up?.sex === 'f' ? this.spouses(up.id).filter((s) => s.sex === 'm') : [];
      if (men.length === 1 && this.headOf(men[0].id) === this.headOf(up.id) && !this.under(men[0].id, p.id)) p.parent = men[0].id;
    }
    for (const p of this.map.values()) if (p.parent) push(this.byParent, p.parent, p.id);
    if (this.root) this.setView(this.map.has(this.root) ? (this.part ? this.root : this.headOf(this.root)) : this.heads()[0]?.id);
  }

  // Whether the line of parents leads from this person up to the given one.
  under(id, top) {
    for (let p = this.get(id); p; p = this.get(p.parent)) if (p.id === top) return true;
    return false;
  }

  // Any person can be the root of the tree on screen: everyone below them is shown.
  setView(id) {
    if (!this.map.has(id)) return;
    this.root = id;
    this.part = !!this.get(id).parent;
    this.tree = new Map([[id, { parent: null, kids: [] }]]);
    for (const queue = [id]; queue.length;) {
      const at = queue.shift();
      for (const k of this.kidsOf(at)) {
        // Cousins who married: their children hang once, on their father's branch if it is in view.
        if (this.tree.has(k.id) || (k.parent !== at && this.under(k.parent, id))) continue;
        this.tree.set(k.id, { parent: at, kids: [] });
        this.tree.get(at).kids.push(k.id);
        queue.push(k.id);
      }
    }
  }

  persist() {
    this.rebuild();
    try { localStorage.setItem(KEY, JSON.stringify(this.changes)); this.saved = true; } catch { this.saved = false; }
  }

  put(raw) {
    const p = cleanPerson(raw);
    if (!p) return null;
    this.putMany([p]);
    return this.map.get(p.id);
  }

  putMany(list) {
    for (const p of list) {
      const i = this.changes.findIndex((c) => c.id === p.id);
      if (i >= 0) this.changes[i] = p; else this.changes.push(p);
    }
    this.persist();
  }

  // Undo one change; anyone added beneath a removed person goes with them.
  remove(id) {
    this.changes = this.changes.filter((c) => c.id !== id);
    for (let n = -1; n !== this.changes.length;) {
      n = this.changes.length;
      const known = new Set([...this.base, ...this.changes].map((p) => p.id));
      this.changes = this.changes.filter((c) => LINKS.every((k) => !c[k] || known.has(c[k])));
    }
    this.persist();
  }
  // Changes that are now part of the published record are no longer ours to keep.
  drop(ids) { this.changes = this.changes.filter((c) => !ids.includes(c.id)); this.persist(); }

  newId() { return 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  get(id) { return this.map.get(id); }
  all() { return [...this.map.values()]; }
  published(id) { return this.base.some((p) => p.id === id); }

  // ---------- the tree on screen ----------
  children(id) { return (this.tree.get(id)?.kids || []).map((k) => this.get(k)); }
  parentOf(id) { return this.tree.get(id)?.parent || null; }
  // The person whose leaf this is: themselves, or the one they married into this tree through.
  anchor(id) { return this.tree.has(id) ? id : this.spouses(id).find((s) => this.tree.has(s.id))?.id || id; }
  inView(id) { return this.tree.has(this.anchor(id)); }
  line(id) {
    const out = [];
    for (let at = this.anchor(id); at && this.tree.has(at); at = this.parentOf(at)) out.push(this.get(at));
    return out;
  }
  generation(id) { return this.line(id).length; }

  // ---------- the family, whichever part of it is on screen ----------
  spouses(id) { return (this.wed.get(id) || []).map((s) => this.get(s)); }
  kidsOf(id) { return [id, ...(this.wed.get(id) || [])].flatMap((x) => this.byParent.get(x) || []).map((k) => this.get(k)); }
  parents(id) { const p = this.get(this.get(id)?.parent); return p ? [p, ...this.spouses(p.id)] : []; }
  siblings(id) { const p = this.get(id)?.parent; return p ? this.kidsOf(p).filter((s) => s.id !== id) : []; }
  headOf(id) {
    let p = this.get(id);
    while (p?.parent) p = this.get(p.parent);
    return p?.id;
  }
  // The oldest known person of every family.
  heads() { return this.all().filter((p) => !p.parent && (!p.spouseOf || p.founder)); }
  size(id) {
    const seen = new Set(), queue = [id];
    while (queue.length) {
      const at = queue.pop();
      if (seen.has(at)) continue;
      seen.add(at);
      this.spouses(at).forEach((s) => seen.add(s.id));
      queue.push(...this.kidsOf(at).map((k) => k.id));
    }
    return seen.size;
  }
}
