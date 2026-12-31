// Turns the family into points in space.
// Every generation sits on its own arc above the last, each family keeps its own
// slice of the arc, and slices never cross. The arcs widen as the family grows.
import { Vector3, CubicBezierCurve3 } from '../vendor/three.js';

const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
export const rng = (seed) => { let a = Math.floor(seed * 4294967296) || 1; return () => { a = (a + 0x6d2b79f5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };

// ink: names and lines (white text reads on it). bloom: leaves and flowers.
export const HUES = [
  ['#0e7490', '#35bfe3'], ['#b3362b', '#ff6b57'], ['#3b7a1e', '#93d64b'], ['#5548c0', '#9189ff'], ['#a83279', '#f071c4'], ['#8d6200', '#fbc42c'],
  ['#2b62b8', '#5c9ff8'], ['#0f766e', '#2bcab6'], ['#b4531a', '#ff9040'], ['#c2365c', '#f8648f'], ['#7a45b0', '#b57ff5'], ['#66701a', '#cbd63f'],
].map(([ink, bloom]) => ({ ink, bloom }));
export const ROOT_HUE = { ink: '#1d6b48', bloom: '#fbc42c' };

export function layout(store, portrait) {
  const nodes = new Map();
  const visit = (id, depth) => {
    const kids = store.children(id).map((p) => p.id);
    const n = { id, kids, depth, named: !!store.get(id).name };
    nodes.set(id, n);
    n.w = kids.length ? kids.reduce((s, k) => s + visit(k, depth + 1), 0) : 1;
    return n.w;
  };
  visit(store.root, 0);
  const at = (id) => nodes.get(id);

  // The oldest ancestors stand one above the other on the trunk.
  const trunk = [store.root];
  while (at(trunk.at(-1)).kids.length === 1 && trunk.length < 12) trunk.push(at(trunk.at(-1)).kids[0]);
  const crown = at(trunk.at(-1));
  // One colour per family branch. A child who carries most of the tree passes
  // the choice on, so their children each start a colour of their own.
  trunk.forEach((id) => { at(id).onTrunk = true; at(id).hue = ROOT_HUE; });
  let next = 0;
  const paint = (id, hue) => { at(id).hue = hue; at(id).kids.forEach((k) => paint(k, hue)); };
  const split = (n) => {
    const big = [];
    for (const k of n.kids) {
      paint(k, HUES[next++ % HUES.length]);
      at(k).head = true;
      if (n === crown && at(k).kids.length > 1 && at(k).w > n.w / 2) big.push(at(k));
    }
    big.forEach(split);
  };
  split(crown);

  // How much of the arc each family needs, from the outermost generation inwards.
  const A = portrait ? 1.62 : 1.72, sx = portrait ? 0.8 : 1.22, sy = portrait ? 1.2 : 0.88;
  const level = (n) => n.depth - crown.depth;
  let grow = 1, radius;
  const need = (n) => {
    const d = level(n), own = (n.named ? (d === 1 ? (portrait ? 3.3 : 2.7) : d === 2 ? 4.4 : 3.6) : 1.25) / radius(d);
    return (n.need = Math.max(own, n.kids.reduce((s, k) => s + need(at(k)), 0) * 1.06));
  };
  let sum;
  for (;;) {
    const g = grow;
    radius = (d) => (d <= 1 ? 6.6 * g ** 0.8 : (6.6 + (d - 1) * 5.1) * g);
    sum = crown.kids.reduce((s, k) => s + need(at(k)), 0);
    if (sum <= 2 * A || grow > 40) break;
    grow *= 1.06;
  }

  // The trunk and boughs thicken with the family, like a real tree.
  const girth = grow ** 0.6, top = 5.6 * grow ** 0.75 + (trunk.length - 1) * 1.7 * girth;
  const C = new Vector3(0, top, 0);
  const trunkAt = (y) => new Vector3(Math.sin(y * 0.5) * 0.16, y, -0.15);
  const trunkR = (y) => (0.85 + 0.35 * (1 - y / top) + 1.2 * Math.exp((-y * 1.5) / girth)) * girth;
  trunk.forEach((id, i) => {
    const n = at(id), y = (2.4 + i * 1.8) * girth;
    Object.assign(n, { onTrunk: true, y, pos: trunkAt(y).add(new Vector3(0, 0, trunkR(y) + 0.35)), out: new Vector3(0, 1, 0) });
  });

  // Largest family in the middle, the rest balanced to either side.
  const arrange = (ids) => {
    const out = [];
    [...ids].sort((a, b) => at(b).need - at(a).need).forEach((id, i) => (i % 2 ? out.push(id) : out.unshift(id)));
    return out;
  };
  const place = (n, from, to) => {
    n.angle = (from + to) / 2;
    const r = radius(level(n)), x = Math.sin(n.angle) * r * sx;
    n.pos = new Vector3(x, C.y + Math.cos(n.angle) * r * sy, 1.2 - (x / (22 * Math.max(1, grow))) ** 2 * 6);
    n.out = new Vector3(Math.sin(n.angle) * sx, Math.cos(n.angle) * sy + 0.25, 0).normalize();
    fill(n, from, to);
  };
  const fill = (n, from, to) => {
    const kids = arrange(n.kids).map(at), used = kids.reduce((s, k) => s + k.need, 0);
    const room = Math.min(to - from, used * 1.35), pad = (to - from - room) / 2;
    let a = from + pad;
    for (const k of kids) { const w = (room * k.need) / used; place(k, a, a + w); a += w; }
  };
  const spread = Math.min(A, Math.max(0.5, sum * 0.62));
  if (crown.kids.length) {
    const kids = arrange(crown.kids).map(at);
    let a = -Math.max(spread, Math.min(A, 1.6));
    const all = -2 * a;
    for (const k of kids) { const w = (all * k.need) / sum; place(k, a, a + w); a += w; }
  }

  // Branches. `t0..t1` is when each one grows during the opening.
  const edges = new Map();
  for (const n of [...nodes.values()].sort((a, b) => a.depth - b.depth)) {
    if (n.onTrunk) continue;
    const parent = at(store.get(n.id).parent), g = level(n);
    let p0, d0, limit;
    if (parent.onTrunk) {
      const y = top - 0.1 - Math.abs(n.angle) * 1.05;
      p0 = trunkAt(y);
      d0 = new Vector3(Math.sin(n.angle), 0.5 + Math.cos(n.angle) * 0.7, 0).normalize();
      limit = trunkR(y) * 0.72;
    } else {
      p0 = parent.pos.clone();
      d0 = n.pos.clone().sub(p0).normalize().lerp(parent.out, 0.5).normalize();
      limit = parent.r;
    }
    const L = p0.distanceTo(n.pos);
    n.r = Math.max(0.08 + 0.095 * Math.sqrt(n.w), g === 1 ? 0.22 : 0) * girth;
    const curve = new CubicBezierCurve3(p0, p0.clone().addScaledVector(d0, L * 0.4), n.pos.clone().addScaledVector(n.out, -L * 0.36), n.pos.clone());
    const s0 = Math.min(0.78, 0.18 + (g - 1) * 0.16);
    edges.set(n.id, { id: n.id, curve, r0: Math.min(limit, n.r * 1.7 + 0.04), r1: n.r, L, seed: hash(n.id), end: !n.kids.length, level: g, t0: s0, t1: Math.min(0.84, s0 + 0.16) });
  }

  const box = { minX: -4, maxX: 4, maxY: top };
  let levels = 0;
  for (const n of nodes.values()) { levels = Math.max(levels, level(n)); box.minX = Math.min(box.minX, n.pos.x); box.maxX = Math.max(box.maxX, n.pos.x); box.maxY = Math.max(box.maxY, n.pos.y); }
  const reach = Math.max(-box.minX, box.maxX);
  box.minX = -reach; box.maxX = reach;

  // The faint arc behind each generation
  const arcs = [];
  for (let d = 1; d <= levels; d++) {
    const on = [...nodes.values()].filter((n) => !n.onTrunk && level(n) === d).map((n) => n.angle);
    const lo = Math.min(...on, -0.25) - 0.1, hi = Math.max(...on, 0.25) + 0.1, r = radius(d);
    arcs.push(Array.from({ length: 73 }, (_, i) => { const a = lo + ((hi - lo) * i) / 72, x = Math.sin(a) * r * sx; return new Vector3(x, C.y + Math.cos(a) * r * sy, 0.5 - (x / (22 * Math.max(1, grow))) ** 2 * 6); }));
  }
  return { nodes, edges, trunk, crown: crown.id, top, trunkAt, trunkR, C, box, arcs, grow, girth };
}
