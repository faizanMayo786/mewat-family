import test from 'node:test';
import assert from 'node:assert/strict';
import { PEOPLE } from '../js/data.js';
import { merge, encode, decode, cleanPerson, Store } from '../js/store.js';
import { S_KEYS } from '../js/i18n.js';

test('every person connects to the tree and ids are unique', () => {
  assert.equal(new Set(PEOPLE.map((p) => p.id)).size, PEOPLE.length);
  assert.equal(merge(PEOPLE, []).size, PEOPLE.length);
  for (const p of PEOPLE) if (p.name) assert.ok(p.name.en && p.name.ur, p.id);
});
test('the published record holds no phone numbers', () => {
  assert.doesNotMatch(JSON.stringify(PEOPLE), /phone|\+92|\b03\d{2}/);
});
test('line from Faizan to the root', () => {
  assert.deepEqual(new Store().line('faizan').map((p) => p.id), ['faizan', 'usman', 'rabia', 'hussain', 'khairati']);
});
test('additions survive a link round trip, with Urdu text', () => {
  const p = cleanPerson({ id: 'n1', sex: 'f', parent: 'usman', name: { en: 'Test', ur: 'ٹیسٹ' }, phone: '+92 300 1234567<b>' });
  assert.equal(p.phone, '+92 300 1234567');
  assert.deepEqual(decode(encode([p])), [p]);
});
test('bad links are refused', () => {
  assert.deepEqual(decode('%%%'), []);
  assert.deepEqual(decode(encode([{ id: '../x', name: { en: 'a' } }, { id: 'ok' }])), []);
});
test('a new father becomes the root', () => {
  const s = new Store();
  s.put({ id: 'nf', sex: 'm', fatherOf: 'khairati', name: { en: 'Father' } });
  assert.equal(s.root, 'nf');
  assert.equal(s.generation('faizan'), 6);
  s.remove('nf');
  assert.equal(s.root, 'khairati');
});
test('naming an unnamed child keeps its place; removing drops descendants', () => {
  const s = new Store();
  s.put({ id: 'hajra-s1', sex: 'm', name: { en: 'Named' } });
  assert.equal(s.get('hajra-s1').parent, 'hajra');
  s.put({ id: 'n2', sex: 'm', parent: 'usman', name: { en: 'A' } });
  s.put({ id: 'n3', sex: 'm', parent: 'n2', name: { en: 'B' } });
  s.remove('n2');
  assert.equal(s.get('n3'), undefined);
  assert.equal(s.all().length, PEOPLE.length);
});
test('orphans and loops cannot break the tree', () => {
  const m = merge(PEOPLE, [{ id: 'a', sex: 'm', parent: 'b', name: { en: 'a', ur: 'a' } }, { id: 'b', sex: 'm', parent: 'a', name: { en: 'b', ur: 'b' } }]);
  assert.equal(m.size, PEOPLE.length);
});
test('English and Urdu have the same strings', () => {
  assert.deepEqual(S_KEYS[0].filter((k) => !S_KEYS[1].includes(k)), []);
});
