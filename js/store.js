// Family record + this visitor's own additions (kept in their browser, passed on by link).
import { PEOPLE } from './data.js';

const KEY = 'mewat-family.changes.v1';
const ID = /^[a-z0-9-]{1,40}$/i;
const LIMITS = { en: 60, ur: 60, born: 12, place: 80, work: 120, note: 400, phone: 20 };
const MAX_PEOPLE = 200;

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
  for (const k of ['born', 'place', 'work', 'note', 'phone']) {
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

// Merge the record with a list of changes. A change whose id already exists is an edit.
export function merge(base, changes) {
  const map = new Map(base.map((p) => [p.id, { ...p }]));
  for (const c of changes) {
    const old = map.get(c.id);
    if (old) {
      const { parent, spouseOf, fatherOf, ...edit } = c;
      const renamed = !old.name || edit.name.en !== old.name.en || edit.name.ur !== old.name.ur;
      map.set(c.id, { ...old, ...edit, late: !!c.late, short: renamed ? undefined : old.short, local: true });
    } else {
      map.set(c.id, { ...c, parent: c.parent ?? null, local: true, added: true });
    }
  }
  for (const p of map.values()) {
    const child = p.fatherOf && map.get(p.fatherOf);
    if (child && !child.parent && !child.spouseOf) child.parent = p.id;
  }
  // Keep only people connected to the oldest ancestor.
  const root = findRoot(map);
  const kids = new Map();
  for (const p of map.values()) if (p.parent) (kids.get(p.parent) || kids.set(p.parent, []).get(p.parent)).push(p.id);
  const keep = new Set(), queue = root ? [root] : [];
  while (queue.length) {
    const id = queue.pop();
    if (keep.has(id)) continue;
    keep.add(id);
    queue.push(...(kids.get(id) || []));
  }
  for (const [id, p] of map) if (!keep.has(id) && !keep.has(p.spouseOf)) map.delete(id);
  return map;
}

function findRoot(map) {
  let id = PEOPLE[0].id;
  for (const seen = new Set(); map.get(id)?.parent && map.has(map.get(id).parent) && !seen.has(id);) {
    seen.add(id);
    id = map.get(id).parent;
  }
  return id;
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

export class Store {
  constructor() {
    this.saved = true;
    this.changes = [];
    try { this.changes = cleanAll(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { /* private mode */ }
    this.rebuild();
  }

  rebuild() {
    this.map = merge(PEOPLE, this.changes);
    this.root = findRoot(this.map);
  }

  persist() {
    this.rebuild();
    try { localStorage.setItem(KEY, JSON.stringify(this.changes)); this.saved = true; } catch { this.saved = false; }
  }

  put(raw) {
    const p = cleanPerson(raw);
    if (!p) return null;
    const i = this.changes.findIndex((c) => c.id === p.id);
    if (i >= 0) this.changes[i] = p; else this.changes.push(p);
    this.persist();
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
      const known = new Set([...PEOPLE, ...this.changes].map((p) => p.id));
      this.changes = this.changes.filter((c) => {
        const link = c.parent || c.spouseOf || c.fatherOf;
        return !link || known.has(link);
      });
    }
    this.persist();
  }

  newId() { return 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  get(id) { return this.map.get(id); }
  all() { return [...this.map.values()]; }
  children(id) { return this.all().filter((p) => p.parent === id); }
  spouses(id) { return this.all().filter((p) => p.spouseOf === id); }
  // The person whose leaf this is: themselves, or the one they married into the tree through.
  anchor(id) { return this.get(id)?.spouseOf || id; }
  siblings(id) {
    const p = this.get(id);
    return p?.parent ? this.children(p.parent).filter((s) => s.id !== id) : [];
  }
  line(id) {
    const out = [];
    for (let p = this.get(this.anchor(id)); p && !out.includes(p); p = this.get(p.parent)) out.push(p);
    return out;
  }
  generation(id) { return this.line(id).length; }
}
