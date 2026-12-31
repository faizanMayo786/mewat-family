import test from 'node:test';
import assert from 'node:assert/strict';
import { Store } from '../js/store.js';
import { layout } from '../js/layout.js';

function bigStore() {
  const s = new Store(), add = []; let n = 0;
  const grow = (parent, depth) => { for (let i = 0; i < 4; i++) { const id = `z${n++}`; add.push({ id, sex: 'm', parent, name: { en: id, ur: id } }); if (depth > 1 && i < 2) grow(id, depth - 1); } };
  ['rajmal', 'taj', 'shadi', 'wali', 'khalid', 'faizan'].forEach((p) => grow(p, 3));
  s.putMany(add);
  return s;
}
for (const [label, make] of [['today', () => new Store()], ['a much larger family', bigStore]]) for (const portrait of [false, true]) {
  test(`branches stay in order: ${label}, ${portrait ? 'phone' : 'desktop'}`, () => {
    const s = make(), L = layout(s, portrait), list = [...L.nodes.values()].filter((n) => !n.onTrunk);
    assert.equal(L.nodes.size, s.all().filter((p) => !p.spouseOf).length);
    assert.ok(list.every((n) => [n.pos.x, n.pos.y, n.pos.z, n.r].every(Number.isFinite)));
    // families never interleave within a generation
    for (const d of new Set(list.map((n) => n.depth))) {
      const row = list.filter((n) => n.depth === d).sort((a, b) => a.angle - b.angle).map((n) => s.get(n.id).parent);
      const runs = row.filter((p, i) => p !== row[i - 1]);
      assert.equal(runs.length, new Set(runs).size, `generation ${d + 1}`);
    }
    // each generation is further out than its parents
    for (const n of list) { const p = L.nodes.get(s.get(n.id).parent); if (!p.onTrunk) assert.ok(n.pos.distanceTo(L.C) > p.pos.distanceTo(L.C)); }
  });
}
test('colours do not change when someone is added', () => {
  const a = new Store(), before = layout(a, false);
  a.put({ id: 'zz', sex: 'm', parent: 'arif', name: { en: 'New' } });
  const after = layout(a, false);
  for (const [id, n] of before.nodes) assert.equal(after.nodes.get(id).hue, n.hue);
});
