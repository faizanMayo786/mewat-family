// Hands what visitors enter to the family's database (Firebase, free plan). The rules in
// tools/firestore.rules let a visitor hand something in, and nothing else: no changing, no
// removing, no looking. Entries wait as "pending" until the owner marks them "approved".
export const ADDRESS = 'https://firestore.googleapis.com/v1/projects/mewat-family/databases/(default)/documents';
const BOX = 'mewat-family.sent.v1', ME = 'mewat-family.sender.v1';
const PLACE = ADDRESS.slice(ADDRESS.indexOf('projects/'));

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };

// Firestore's way of writing values, limited to what a person's entry is made of.
const wrap = (v) => (typeof v === 'boolean' ? { booleanValue: v } : typeof v === 'object' ? { mapValue: { fields: wrapAll(v) } } : { stringValue: String(v) });
const wrapAll = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => [k, wrap(v)]));
const unwrap = (v) => ('mapValue' in v ? unwrapAll(v.mapValue.fields || {}) : v.stringValue ?? v.booleanValue ?? v.timestampValue);
const unwrapAll = (f) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, unwrap(v)]));

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(20)), (n) => LETTERS[n % 62]).join('');
const ask = async (path, body, ms) => {
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), ms);
  try { return await fetch(ADDRESS + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: stop.signal }); } finally { clearTimeout(timer); }
};

// One hand-in becomes one document per person, so that each can be approved on its own.
// Phone numbers and the sender go to a separate place that the website can never read.
export function documents({ act, kind, id, entry, sender, phone }, receipt) {
  if (act === 'withdraw') return [[`withdrawn/${id}`, {}]];
  if (kind === 'contact') return [[`contacts/${receipt}`, { ...entry, sender, phone }]];
  const phones = entry.filter((p) => p.phone).map((p) => `${p.name.en}: ${p.phone}`).join('\n');
  return [...entry.map(({ phone: _, ...p }, i) => [`entries/${receipt}-${i}`, { status: 'pending', ...p }]), [`private/${receipt}`, { sender, phone, phones }]];
}
async function post(args) {
  const receipt = newId();
  const writes = documents(args, receipt).map(([path, data]) => ({
    update: { name: `${PLACE}/${path}`, fields: wrapAll(data) },
    updateTransforms: [{ fieldPath: 'sent', setToServerValue: 'REQUEST_TIME' }],
    currentDocument: { exists: false },
  }));
  const r = await ask(':commit', { writes }, 25000);
  if (!r.ok) throw Object.assign(new Error(`the database said ${r.status}`), { refused: [400, 403, 409].includes(r.status) });
  return receipt;
}

// Everything the owner has approved, oldest first.
export async function approved() {
  const where = { fieldFilter: { field: { fieldPath: 'status' }, op: 'EQUAL', value: { stringValue: 'approved' } } };
  const r = await ask(':runQuery', { structuredQuery: { from: [{ collectionId: 'entries' }], where, limit: 500 } }, 8000);
  if (!r.ok) throw new Error(`the database said ${r.status}`);
  return (await r.json()).filter((x) => x.document).map((x) => ({ ...unwrapAll(x.document.fields), key: x.document.name.split('/').pop() })).sort((a, b) => (a.sent < b.sent ? -1 : a.sent > b.sent ? 1 : 0));
}

export class Inbox {
  constructor(call = post) {
    this.call = call;
    this.sent = read(BOX, {}); // person id -> { receipt, sig, fresh }
    this.sender = read(ME, null);
    this.busy = null;
  }
  setSender(name, phone) { this.sender = { name: name.trim().slice(0, 60), phone: phone.replace(/[^\d+ -]/g, '').trim().slice(0, 20) }; write(ME, this.sender); }
  save() { write(BOX, this.sent); }

  // 'waiting' (not sent yet) | 'new' (sent, being checked)
  status(c) { const s = this.sent[c.id]; return s && s.sig === JSON.stringify(c) ? 'new' : 'waiting'; }
  waiting(changes) { return changes.filter((c) => this.status(c) === 'waiting'); }

  // Send everything not yet sent. Resolves true when nothing is left behind.
  flush(changes, published = () => false) {
    return (this.busy ||= (async () => {
      await null; // so that `busy` is set before it can be cleared
      try {
        const list = this.waiting(changes);
        for (let i = 0; i < list.length;) {
          const part = [];
          let size = 0;
          while (i < list.length && part.length < 40) {
            const n = new TextEncoder().encode(JSON.stringify(list[i])).length;
            if (part.length && size + n > 30000) break;
            size += n; part.push(list[i++]);
          }
          const receipt = await this.call({ act: 'submit', kind: 'people', entry: part, sender: this.sender?.name || '', phone: this.sender?.phone || '' });
          for (const c of part) this.sent[c.id] = { receipt, sig: JSON.stringify(c), fresh: !published(c.id) };
          this.save();
        }
        return true;
      } catch { return false; } finally { this.busy = null; }
    })());
  }

  // Entries that have reached the published record. `get` finds a published person.
  arrived(changes, get) {
    return changes.filter((c) => {
      const p = get(c.id);
      if (!p || this.status(c) === 'waiting') return false;
      const same = (k) => JSON.stringify(c[k]) === JSON.stringify(p[k]);
      return this.sent[c.id].fresh || Object.keys(c).filter((k) => !['phone', 'fatherOf', 'founder'].includes(k)).every(same);
    }).map((c) => c.id);
  }

  // Take back people the visitor removed. Others in the same envelope are sent again.
  async withdraw(ids) {
    const gone = new Set(ids.map((id) => this.sent[id]).filter(Boolean).map((s) => s.receipt));
    for (const id of ids) delete this.sent[id];
    for (const [id, s] of Object.entries(this.sent)) if (gone.has(s.receipt)) delete this.sent[id];
    this.save();
    const left = read(`${BOX}.back`, []).concat([...gone]);
    write(`${BOX}.back`, left);
    await this.retract();
  }
  async retract() {
    const left = read(`${BOX}.back`, []);
    while (left.length) {
      try { await this.call({ act: 'withdraw', id: left[0] }); } catch (e) { if (!e.refused) return; }
      left.shift(); write(`${BOX}.back`, left);
    }
  }

  contact(person, message) {
    return this.call({ act: 'submit', kind: 'contact', entry: { person: person.id, name: person.name.en, message: message.slice(0, 400) }, sender: this.sender.name, phone: this.sender.phone });
  }
}
