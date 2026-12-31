/**
 * The family's private inbox. This runs inside a Google Sheet that only its owner can open.
 * It can only touch that one sheet. Visitors can hand something in or take their own entry
 * back; nobody can read the sheet through it.
 * @OnlyCurrentDoc
 */
var PER_DAY = 1000, MAX = 40000;

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var body = e.postData.contents;
    if (body.length > MAX) throw 'too long';
    var a = JSON.parse(body), sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(['id', 'received', 'kind', 'sender', 'phone', 'status', 'entry']);
    if (a.act === 'withdraw') {
      var hit = sheet.getRange('A:A').createTextFinder(String(a.id)).matchEntireCell(true).findNext();
      if (hit && String(a.id).length === 36) sheet.getRange(hit.getRow(), 6).setValue('withdrawn');
      return reply({ ok: true });
    }
    if (a.act !== 'submit' || ['people', 'contact'].indexOf(a.kind) < 0) throw 'bad kind';
    if (a.kind === 'people' && !(Array.isArray(a.entry) && a.entry.length > 0 && a.entry.length <= 60)) throw 'bad entry';
    var props = PropertiesService.getScriptProperties(), day = new Date().toISOString().slice(0, 10), used = JSON.parse(props.getProperty('used') || '{}');
    if (used.day !== day) used = { day: day, n: 0 };
    if (used.n >= PER_DAY) throw 'full for today';
    used.n++; props.setProperty('used', JSON.stringify(used));
    var id = Utilities.getUuid(), row = sheet.getLastRow() + 1;
    // Stored as plain text, so nothing typed by a visitor can act as a formula.
    sheet.getRange(row, 1, 1, 7).setNumberFormat('@').setValues([[id, new Date().toISOString(), a.kind, text(a.sender, 60), text(a.phone, 20), 'new', JSON.stringify(a.entry)]]);
    return reply({ ok: true, id: id });
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
function doGet() { return reply({ ok: true, inbox: 'mewat-family' }); }
function text(v, n) { return String(v || '').slice(0, n).replace(/^[=+@-]+(?=\D)/, ''); }
function reply(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
