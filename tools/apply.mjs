// Puts checked submissions into the published record.
//
//   node tools/apply.mjs [people.json] [--dry]
//
// Without a file it takes every entry marked "approved" in the database that is not in the
// files yet, and notes it in data/published.js. Phone numbers are always thrown away here.
import { readFileSync, writeFileSync } from 'node:fs';
import { cleanAll, merge } from '../js/store.js';
import { approved } from '../js/inbox.js';
import published from '../data/published.js';

const root = new URL('../data/', import.meta.url), dry = process.argv.includes('--dry');
const index = (await import('../data/index.js')).default.map((f) => ({ ...f }));
const files = new Map();
for (const f of index) files.set(f.id, structuredClone((await import(`../data/families/${f.id}.js`)).default));

const file = process.argv.slice(2).find((a) => !a.startsWith('--'));
const taken = file ? JSON.parse(readFileSync(file, 'utf8')) : (await approved()).filter((p) => !published.includes(p.key));
const people = cleanAll(taken);
for (const p of people) delete p.phone;

const base = [...files.values()].flatMap((f) => f.people), before = new Map(base.map((p) => [p.id, p]));
const after = merge(base, people), where = new Map(), touched = new Set();
for (const [id, f] of files) for (const p of f.people) where.set(p.id, id);

const tidy = ({ local, added, founder, fatherOf, ...p }) => JSON.parse(JSON.stringify({ ...p, late: p.late || undefined, parent: p.parent || undefined }));
const newFile = (p) => {
  const place = p.place && { en: p.place, ur: p.place };
  index.push({ id: p.id, name: p.name, ...(place && { place }), count: 0, links: [] });
  files.set(p.id, { people: [] });
  return p.id;
};
for (const f of files.values()) f.people = f.people.map((p) => {
  const q = tidy(after.get(p.id));
  if (JSON.stringify(q) !== JSON.stringify(tidy(p))) touched.add(where.get(p.id));
  return q;
});
for (let left = people.filter((p) => !before.has(p.id) && after.has(p.id)); left.length;) {
  const now = left.filter((p) => {
    const child = p.fatherOf && after.get(p.fatherOf);
    let to;
    if (p.founder) to = newFile(p);
    else if (child) { if (!where.has(child.id)) return false; to = child.spouseOf ? newFile(p) : where.get(child.id); }
    else to = where.get(p.parent) || where.get(p.spouseOf);
    if (!to) return false;
    files.get(to).people.push(tidy(after.get(p.id)));
    where.set(p.id, to); touched.add(to);
    return true;
  });
  if (!now.length) { console.error('Not placed:', left.map((p) => p.id).join(', ')); process.exitCode = 1; break; }
  left = left.filter((p) => !now.includes(p));
}
const skipped = people.filter((p) => !after.has(p.id));
if (skipped.length) console.error('Not joined to anyone:', skipped.map((p) => p.id).join(', '));

// Families joined by a marriage or a parent are listed on both sides.
for (const [id, file] of files) for (const p of file.people) for (const k of ['parent', 'spouseOf']) {
  const o = where.get(p[k]);
  if (!o || o === id) continue;
  for (const [a, b] of [[id, o], [o, id]]) { const f = index.find((x) => x.id === a); if (!f.links.includes(b)) f.links.push(b); }
}
for (const f of index) f.count = files.get(f.id).people.length;

const done = taken.filter((p) => p.key && after.has(p.id)).map((p) => p.key);

console.log(`${people.length} read, files changed: ${[...touched].join(', ') || 'none'}`);
if (!dry) {
  if (done.length) { const u = new URL('published.js', root), old = readFileSync(u, 'utf8'); writeFileSync(u, `${old.slice(0, old.indexOf('export default'))}export default ${JSON.stringify([...published, ...done], null, 1)};\n`); }
  const old = readFileSync(new URL('index.js', root), 'utf8');
  writeFileSync(new URL('index.js', root), `${old.slice(0, old.indexOf('export default'))}export default [\n${index.map((f) => `  ${JSON.stringify(f)},`).join('\n')}\n];\n`);
  for (const id of touched) {
    const f = files.get(id);
    writeFileSync(new URL(`families/${id}.js`, root), `// See data/README.md for what each field means.\nexport default {\n${f.story ? `  story: ${JSON.stringify(f.story, null, 2).replace(/\n/g, '\n  ')},\n` : ''}  people: [\n${f.people.map((p) => `    ${JSON.stringify(p)},`).join('\n')}\n  ],\n};\n`);
  }
}
