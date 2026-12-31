import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SOURCES, CHAPTERS, BANS, PALS, GOTS, OLD_GOTS, TIMELINE } from '../js/history-data.js';

const entries = CHAPTERS.flatMap((c) => c.entries);
const ids = [...CHAPTERS, ...entries, ...PALS, ...GOTS].map((x) => x.id);

test('every id on the history page is unique', () => assert.equal(new Set(ids).size, ids.length));
test('every entry has a status, text and at least one known source', () => {
  for (const e of entries) {
    assert.ok(['documented', 'tradition', 'disputed'].includes(e.status), e.id);
    assert.ok(e.title && e.text && e.src.length, e.id);
    for (const s of e.src) assert.ok(SOURCES[s]?.url.startsWith('http'), `${e.id}: ${s}`);
  }
});
test('nothing is called documented on community pages or Wikipedia alone', () => {
  for (const e of entries.filter((x) => x.status === 'documented')) assert.ok(e.src.some((s) => !['community', 'encyclopedia'].includes(SOURCES[s].kind) || s === 'dimaggio'), e.id);
});
test('pals, gots and dates point at things that exist', () => {
  for (const p of PALS) assert.ok(BANS.some((b) => b.id === p.ban), p.id);
  for (const g of GOTS) assert.ok(g.pal === null || PALS.some((p) => p.id === g.pal), g.id);
  for (const t of TIMELINE) assert.ok(ids.includes(t.to), t.to);
});
test('data/clans.json lists the same clans under the same ids', () => {
  const list = JSON.parse(readFileSync(new URL('../data/clans.json', import.meta.url)));
  assert.deepEqual(list.map((x) => x.id).sort(), [...PALS, ...GOTS].map((x) => x.id).sort());
  for (const x of list) assert.ok(x.name.en && x.name.ur, x.id);
});
test('the 1911 table has 52 rows that link to clans on the page, and its village counts match the printed total', () => {
  assert.equal(OLD_GOTS.length, 52);
  for (const g of OLD_GOTS) assert.ok(g.maybe || ids.includes(g.id), g.en);
  assert.equal(PALS.reduce((n, p) => n + p.counts.rose, 0), 3039);
  for (const p of PALS) assert.ok(p.story.en && p.story.ur, p.id);
});
