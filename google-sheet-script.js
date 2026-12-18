/* Zivora orders: paste this whole file into Google Sheets > Extensions > Apps Script.
   It saves website orders to the "Orders" tab and gives the admin panel the order list.
   1. Change ADMIN_KEY below to your own secret password (letters and numbers, 10+ characters).
   2. Deploy > New deployment > Web app > Execute as: Me > Who has access: Anyone > Deploy.
   3. Copy the Web app URL into index.html (ORDERS_URL) and admin.html (ORDERS_URL). */

const ADMIN_KEY = 'change-this-password';
const SHEET = 'Orders';
const HEAD = ['Time', 'Order ID', 'Status', 'Name', 'Phone', 'Address', 'Pincode', 'Items', 'Total', 'Profit', 'Payment', 'UTR', 'Items JSON'];
const STATUSES = ['Awaiting payment', 'Paid - check UTR', 'New', 'Ordered on Meesho', 'Shipped', 'Delivered', 'Cancelled', 'Returned'];

function sheet_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) { sh = ss.insertSheet(SHEET); sh.appendRow(HEAD); sh.setFrozenRows(1); }
  return sh;
}
// Text from customers is stored as plain text, never as a formula.
function clean_(v, max) {
  const s = String(v == null ? '' : v).slice(0, max || 300);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}
function find_(sh, id) {
  const ids = sh.getRange(2, 2, Math.max(sh.getLastRow() - 1, 1), 1).getValues();
  for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 2;
  return 0;
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = sheet_();
    const id = clean_(d.id, 20);
    if (d.action === 'order' && id && !find_(sh, id)) {
      const items = (Array.isArray(d.items) ? d.items : []).slice(0, 30).map(x => ({
        id: clean_(x.id, 60), name: clean_(x.name, 120), size: clean_(x.size, 30),
        qty: Math.max(1, Math.min(50, parseInt(x.qty) || 1)), price: Number(x.price) || 0, profit: Number(x.profit) || 0
      }));
      sh.appendRow([new Date(), id, d.payment === 'UPI' ? 'Awaiting payment' : 'New',
        clean_(d.name, 80), "'" + clean_(d.phone, 20), clean_(d.address, 400), "'" + clean_(d.pincode, 10),
        items.map(x => x.name + (x.size ? ' (' + x.size + ')' : '') + ' x' + x.qty).join('\n'),
        Number(d.total) || 0, Number(d.profit) || 0, d.payment === 'UPI' ? 'UPI' : 'COD', '', JSON.stringify(items)]);
    }
    if (d.action === 'paid' && id) {
      const r = find_(sh, id);
      if (r) { sh.getRange(r, 12).setValue("'" + clean_(d.utr, 30)); sh.getRange(r, 3).setValue('Paid - check UTR'); }
    }
  } finally { lock.releaseLock(); }
  return out_({ ok: true });
}

function doGet(e) {
  const p = e.parameter || {};
  if (p.key !== ADMIN_KEY) return out_({ error: 'Wrong admin key' });
  const sh = sheet_();
  if (p.action === 'status') {
    const r = find_(sh, p.id);
    if (r && STATUSES.indexOf(p.status) >= 0) sh.getRange(r, 3).setValue(p.status);
  }
  const n = sh.getLastRow() - 1;
  const rows = n > 0 ? sh.getRange(2, 1, n, HEAD.length).getValues() : [];
  return out_({ orders: rows.map(r => ({
    time: r[0] instanceof Date ? r[0].toISOString() : String(r[0]), id: r[1], status: r[2], name: r[3], phone: String(r[4]),
    address: r[5], pincode: String(r[6]), total: r[8], profit: r[9], payment: r[10], utr: String(r[11]),
    items: (() => { try { return JSON.parse(r[12]); } catch (x) { return []; } })()
  })) });
}
