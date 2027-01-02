import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import INDEX from '../data/index.js';
import { merge, encode, decode, cleanPerson, Store as Base } from '../js/store.js';
import { S_KEYS } from '../js/i18n.js';
import { relation } from '../js/kin.js';
import { Inbox, documents } from '../js/inbox.js';

const FILES = await Promise.all(INDEX.map(async (f) => ({ ...f, people: (await import(`../data/families/${f.id}.js`)).default.people })));
const PEOPLE = FILES.flatMap((f) => f.people);
const OLD = (await import('./fixture.js')).default.people;
class Store extends Base { constructor() { super(OLD); this.setView('khairati'); } }


test('every person connects to the tree and ids are unique', () => {
  assert.equal(new Set(PEOPLE.map((p) => p.id)).size, PEOPLE.length);
  const m = merge(PEOPLE, []);
  assert.equal(m.size, PEOPLE.length);
  // nobody points at someone who is not there
  for (const p of PEOPLE) for (const k of ['parent', 'spouseOf']) assert.equal(m.get(p.id)[k], p[k] || undefined, p.id);
  for (const p of PEOPLE) if (p.name) assert.ok(p.name.en && p.name.ur, p.id);
});
test('the list of families matches the files', () => {
  assert.deepEqual(readdirSync(new URL('../data/families/', import.meta.url)).sort(), INDEX.map((f) => `${f.id}.js`).sort());
  for (const f of FILES) { assert.equal(f.count, f.people.length, f.id); assert.ok(f.people.some((p) => p.id === f.id), f.id); }
});
test('the published record holds no phone numbers', () => {
  assert.doesNotMatch(JSON.stringify(PEOPLE), /"phone"|\+92|\b03\d{2}/);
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
  assert.equal(s.all().length, OLD.length);
});
test('orphans and loops cannot break the tree', () => {
  const m = merge(OLD, [{ id: 'a', sex: 'm', parent: 'b', name: { en: 'a', ur: 'a' } }, { id: 'b', sex: 'm', parent: 'a', name: { en: 'b', ur: 'b' } }]);
  assert.equal(m.size, OLD.length);
});
test('English and Urdu have the same strings', () => {
  assert.deepEqual(S_KEYS[0].filter((k) => !S_KEYS[1].includes(k)), []);
});

const add = (s, ...list) => s.putMany(list.map((p) => cleanPerson({ sex: 'm', name: { en: p.id }, ...p })));
test('two families join through a marriage and each can be shown alone', () => {
  const s = new Store();
  add(s, { id: 'mk-father', fatherOf: 'mkhan' }, { id: 'mk-brother', parent: 'mk-father' });
  assert.equal(s.root, 'khairati');
  assert.equal(s.inView('mk-brother'), false);
  assert.equal(s.headOf('mkhan'), 'mk-father');
  s.setView('mk-father');
  assert.deepEqual(s.line('faizan').map((p) => p.id), ['faizan', 'usman', 'mkhan', 'mk-father']);
  assert.equal(s.inView('wali'), false);
  assert.deepEqual(s.heads().map((p) => p.id), ['khairati', 'mk-father']);
  s.setView('usman');
  assert.deepEqual([...s.tree.keys()], ['usman', 'faizan']);
});
test('an existing person can be married to another without a second copy', () => {
  const s = new Store();
  add(s, { id: 'faizan', spouseOf: 'x1', name: { en: 'Faizan', ur: 'فیضان' } }, { id: 'x0', founder: true }, { id: 'x1', sex: 'f', parent: 'x0' });
  assert.equal(s.get('faizan').parent, 'usman');
  s.setView('x0');
  assert.equal(s.anchor('faizan'), 'x1');
  s.setView('khairati');
  assert.equal(s.anchor('x1'), 'faizan');
});
test('an edit cannot move someone to other parents', () => {
  const s = new Store();
  add(s, { id: 'faizan', parent: 'taj' }, { id: 'khairati', parent: 'faizan' });
  assert.equal(s.get('faizan').parent, 'usman');
  assert.equal(s.headOf('faizan'), s.root);
  assert.ok(s.line('usman').length < 10);
});
test('cousins who marry: their children appear once', () => {
  const s = new Store();
  add(s, { id: 'c1', parent: 'wali' }, { id: 'c2', sex: 'f', parent: 'gulzar', spouseOf: 'c1' }, { id: 'c3', parent: 'c1' });
  assert.equal([...s.tree.values()].flatMap((n) => n.kids).filter((k) => k === 'c3').length, 1);
  assert.equal(s.tree.get('c3').parent, 'c1');
  add(s, { id: 'c4', parent: 'usman' }, { id: 'c5', sex: 'f', parent: 'gulzar', spouseOf: 'c4' }, { id: 'c6', parent: 'c4' });
  assert.equal(s.tree.get('c6').parent, 'c4'); // also when the other parent is nearer the root
  add(s, { id: 'c7', parent: 'c5' }); // added under the mother
  assert.deepEqual(s.siblings('c6').map((p) => p.id), ['c7']);
  assert.equal(s.tree.get('c7').parent, 'c4');
  s.setView('gulzar');
  assert.equal(s.tree.get('c7').parent, 'c5');
  assert.equal(s.tree.get('c6').parent, 'c5');
});
test('relationship words', () => {
  const s = new Store();
  add(s, { id: 'w1', parent: 'wali' }, { id: 'g1', sex: 'f', parent: 'gulzar' }, { id: 'ww', sex: 'f', spouseOf: 'wali' });
  const r = (a, b, l) => relation(s, a, b, l)?.text;
  assert.equal(r('faizan', 'usman'), 'father');
  assert.equal(r('faizan', 'rabia', 'ur'), 'دادی');
  assert.equal(r('usman', 'hussain', 'ur'), 'نانا');
  assert.equal(r('faizan', 'khairati'), 'great-great-grandfather');
  assert.equal(r('usman', 'wali', 'ur'), 'ماموں');
  assert.equal(r('usman', 'wali'), 'mother’s brother');
  assert.equal(r('w1', 'usman', 'ur'), 'پھوپھی زاد بھائی');
  assert.equal(r('w1', 'g1'), 'first cousin');
  assert.equal(r('usman', 'arif'), 'brother');
  assert.equal(r('hussain', 'boori'), 'wife');
  assert.equal(r('usman', 'ww'), 'mother’s brother’s wife');
  assert.equal(r('faizan', 'w1'), 'first cousin, 1 generation apart');
  assert.equal(r('mkhan', 'nooruddin'), undefined);
});
test('the inbox sends once, keeps what failed, and knows what was published', async () => {
  const calls = []; let down = true;
  const box = new Inbox(async (a) => { calls.push(a); if (down) throw new Error('offline'); return `r${calls.length}`; });
  const c = [cleanPerson({ id: 'n1', parent: 'usman', name: { en: 'A' } })];
  assert.equal(await box.flush([]), true);
  assert.equal(await box.flush(c), false);
  assert.equal(box.status(c[0]), 'waiting');
  down = false;
  assert.equal(await box.flush(c), true);
  assert.equal(box.status(c[0]), 'new');
  const n = calls.length;
  await box.flush(c);
  assert.equal(calls.length, n);
  assert.equal(box.status({ ...c[0], late: true }), 'waiting');
  assert.deepEqual(box.arrived(c, () => undefined), []);
  assert.deepEqual(box.arrived(c, () => ({ id: 'n1' })), ['n1']);
  const edit = [cleanPerson({ id: 'arif', name: { en: 'Arif', ur: 'عارف' }, place: 'Lahore' })];
  await box.flush(edit, () => true);
  assert.deepEqual(box.arrived(edit, () => ({ id: 'arif', sex: 'm', name: edit[0].name })), []);
  assert.deepEqual(box.arrived(edit, () => ({ ...edit[0], parent: 'rabia' })), ['arif']);
});
test('phone numbers and the sender never travel with the entry itself', () => {
  const r = 'A'.repeat(20), docs = documents({ act: 'submit', kind: 'people', sender: 'Ali', phone: '0300', entry: [cleanPerson({ id: 'n1', parent: 'usman', name: { en: 'A' }, phone: '0311 1' }), cleanPerson({ id: 'n2', parent: 'usman', name: { en: 'B' } })] }, r);
  assert.deepEqual(docs.map(([p]) => p), [`entries/${r}-0`, `entries/${r}-1`, `private/${r}`]);
  for (const [path, d] of docs.slice(0, 2)) { assert.equal(d.status, 'pending', path); assert.ok(!('phone' in d) && !('sender' in d)); }
  assert.deepEqual(docs[2][1], { sender: 'Ali', phone: '0300', phones: 'A: 0311 1' });
  assert.deepEqual(documents({ act: 'withdraw', id: r }), [[`withdrawn/${r}`, {}]]);
});
test('approved entries count as published, without phone numbers, also when their family loads later', () => {
  const s = new Store(OLD);
  s.approve([{ id: 'n1', sex: 'f', parent: 'usman', name: { en: 'New' }, phone: '0300', status: 'approved' }, { id: 'n2', parent: 'later', name: { en: 'Waits' } }]);
  assert.ok(s.published('n1') && !s.get('n1').phone && !s.get('n1').local);
  assert.ok(!s.get('n2'));
  s.addBase([{ id: 'later', sex: 'm', name: { en: 'L', ur: 'L' } }]);
  assert.ok(s.published('n2') && s.published('n1'));
});
test('a mother can be added before any father, and a father after her', () => {
  const s = new Store(OLD);
  s.put({ id: 'nm', sex: 'f', fatherOf: 'mkhan', name: { en: 'Mum' } });
  assert.deepEqual(s.parents('mkhan').map((p) => p.id), ['nm']);
  s.put({ id: 'nd', sex: 'm', spouseOf: 'nm', name: { en: 'Dad' } });
  assert.deepEqual(s.parents('mkhan').map((p) => p.sex).sort(), ['f', 'm']);
});
