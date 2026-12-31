// Turns the family into points in space: a fan of branches from the top of the trunk.
import { Vector3, CubicBezierCurve3 } from '../vendor/three.js';

const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
export const rng = (seed) => { let a = Math.floor(seed * 4294967296) || 1; return () => { a = (a + 0x6d2b79f5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };

export function layout(store, portrait) {
  const nodes = new Map();
  const kidsOf = (id) => store.children(id).map((p) => p.id);
  const weigh = (id, depth) => {
    const kids = kidsOf(id);
    const w = kids.length ? kids.reduce((s, k) => s + weigh(k, depth + 1), 0) : 1;
    nodes.set(id, { id, kids, depth, w });
    return w;
  };
  weigh(store.root, 0);

  // The oldest ancestors stand one above the other on the trunk.
  const trunk = [store.root];
  while (nodes.get(trunk.at(-1)).kids.length === 1 && trunk.length < 12) trunk.push(nodes.get(trunk.at(-1)).kids[0]);
  const crown = trunk.at(-1);
  const top = 6.4 + (trunk.length - 1) * 1.7;
  const C = new Vector3(0, top, 0);
  const trunkAt = (y) => new Vector3(Math.sin(y * 0.42) * 0.38, y, Math.cos(y * 0.5) * 0.22 - 0.2);
  const trunkR = (y) => 0.78 + 0.35 * (1 - y / top) + 1.25 * Math.exp(-y * 1.5);
  trunk.forEach((id, i) => {
    const y = 2.5 + i * 1.9;
    const n = nodes.get(id);
    n.onTrunk = true;
    n.y = y;
    n.pos = trunkAt(y).add(new Vector3(0, 0, trunkR(y) + 0.35));
    n.out = new Vector3(0, 1, 0);
  });

  const crownNode = nodes.get(crown);
  const share = (id) => Math.max(nodes.get(id).w, nodes.get(id).depth === crownNode.depth + 1 ? 1.7 : 1);
  const total = crownNode.kids.reduce((s, k) => s + share(k), 0) || 1;
  const A = portrait ? 1.72 : 1.86;
  const grow = Math.max(1, total / 27);
  const R = [0, 7, 10.6, 14, 17].map((r) => r * grow);
  const radius = (d) => (d < R.length ? R[d] : R.at(-1) + (d - R.length + 1) * 2.8 * grow);
  const sx = portrait ? 0.76 : 1.16, sy = portrait ? 1.16 : 0.86;
  let leaf = 0;

  // Big families in the middle, small ones to either side.
  const arrange = (ids) => {
    const out = [];
    [...ids].sort((a, b) => share(b) - share(a)).forEach((id, i) => (i % 2 ? out.push(id) : out.unshift(id)));
    return out;
  };

  const place = (id, from, to) => {
    const n = nodes.get(id);
    const d = n.depth - crownNode.depth;
    const a = (from + to) / 2;
    n.angle = a;
    let cursor = from;
    const kids = arrange(n.kids), sum = kids.reduce((s, k) => s + share(k), 0);
    for (const k of kids) {
      const span = ((to - from) * share(k)) / sum;
      place(k, cursor, cursor + span);
      cursor += span;
    }
    let r = radius(d), z;
    if (n.kids.length) z = (n.kids.reduce((s, k) => s + nodes.get(k).pos.z, 0) / n.kids.length) * 0.6 + (hash(id) - 0.5) * 2;
    else {
      const i = leaf++;
      r += (i % 2 ? 1.25 : -0.9) + (d === 1 ? 2 : 0);
      z = [2.6, -1.6, 0.6, -3, 1.6][i % 5] + (hash(id) - 0.5);
    }
    n.pos = new Vector3(Math.sin(a) * r * sx, C.y + Math.cos(a) * r * sy + 0.4, z);
    n.out = n.pos.clone().sub(C).setZ(z * 0.4).normalize().lerp(new Vector3(0, 1, 0), 0.25).normalize();
  };
  if (crownNode.kids.length) {
    let cursor = -A;
    for (const k of arrange(crownNode.kids)) {
      const span = (2 * A * share(k)) / total;
      place(k, cursor, cursor + span);
      cursor += span;
    }
  }

  // Branches. `t0..t1` is when each one grows during the opening.
  const edges = new Map(), byDepth = [...nodes.values()].sort((a, b) => a.depth - b.depth);
  for (const n of byDepth) {
    if (n.onTrunk) continue;
    const parent = nodes.get(store.get(n.id).parent);
    let p0, d0, limit;
    if (parent.onTrunk) {
      const y = top - 0.15 - Math.abs(n.angle) * 0.95;
      p0 = trunkAt(y);
      d0 = new Vector3(Math.sin(n.angle), 0.55 + Math.cos(n.angle) * 0.6, n.pos.z * 0.08).normalize();
      limit = trunkR(y) * 0.72;
    } else {
      p0 = parent.pos.clone();
      d0 = parent.out.clone();
      limit = parent.r;
    }
    const L = p0.distanceTo(n.pos);
    n.r = Math.max(0.055 + 0.075 * Math.sqrt(n.w), n.depth - crownNode.depth === 1 ? 0.16 : 0);
    const curve = new CubicBezierCurve3(p0, p0.clone().addScaledVector(d0, L * 0.42), n.pos.clone().addScaledVector(n.out, -L * 0.32), n.pos.clone());
    const g = n.depth - crownNode.depth;
    edges.set(n.id, { id: n.id, curve, r0: Math.min(limit, n.r * 1.9 + 0.04), r1: n.r, L, wob: hash(n.id) * 6, t0: 0.18 + (g - 1) * 0.17, t1: 0.18 + g * 0.17 });
  }

  const box = { minX: -4, maxX: 4, maxY: top };
  for (const n of nodes.values()) { box.minX = Math.min(box.minX, n.pos.x); box.maxX = Math.max(box.maxX, n.pos.x); box.maxY = Math.max(box.maxY, n.pos.y); }
  return { nodes, edges, trunk, top, trunkAt, trunkR, C, box };
}
