/**
 * Aja Bhūtātman · booking backend (Google Apps Script, bound to one Google Sheet)
 * Sheets used: "Bookings" (every booking row), "Availability" (the times you open).
 * Run setup() once. Then Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 */

// ====== SETTINGS YOU MAY CHANGE ======
var OWNER_EMAIL = 'ajabhutatman@gmail.com';
var SITE_URL = 'https://ajabhutatman.github.io/ajabhutatman/';
var SEND_CLIENT_EMAILS = true;   // emails to the client (request received, approved, confirmed, declined)

// ===== PURE LOGIC START (no Google services below this line until PURE LOGIC END) =====
var TZ_OFFSET_MIN = 330;                       // India time, UTC+5:30, no daylight saving
var GAP_MIN = { Online: 15, Offline: 30 };     // free time kept after a session
var STEP_MIN = 15;                             // start times are offered every 15 minutes
var HORIZON_DAYS = 60;                         // how far ahead dates are offered
var MIN_LEAD_MS = 24 * 3600 * 1000;            // at least 24 hours ahead
var HOLD_MIN = 15;                             // online booking keeps its slot this long while the client pays
var BLOCKING = { 'Awaiting Approval': 1, 'Approved': 1, 'Payment Submitted': 1, 'Confirmed': 1 };
var COMBOS = [['Online', 30], ['Online', 45], ['Online', 60], ['Offline', 30], ['Offline', 45], ['Offline', 60]];
var SERVICE_RULES = {
  'Tarot Reading':     { modes: ['Online', 'Offline'], durs: [30, 45, 60] },
  'Reiki Healing':     { modes: ['Offline'], durs: [45] },
  'Crystal Healing':   { modes: ['Offline'], durs: [45] },
  'Crystal Placement': { modes: ['Offline'], durs: [45] },
  'Energy Check':      { modes: ['Offline'], durs: [45] }
};

function pad2(n) { return (n < 10 ? '0' : '') + n; }
function hhmm(min) { return pad2(Math.floor(min / 60)) + ':' + pad2(min % 60); }
function istMs(dateStr, min) {
  var p = dateStr.split('-');
  return Date.UTC(+p[0], +p[1] - 1, +p[2], 0, min) - TZ_OFFSET_MIN * 60000;
}
function istDateStr(ms) {
  var d = new Date(ms + TZ_OFFSET_MIN * 60000);
  return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate());
}
function parseDateStr(s) {
  s = String(s == null ? '' : s).trim();
  var m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
  if (m) return m[1] + '-' + pad2(+m[2]) + '-' + pad2(+m[3]);
  m = /^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/.exec(s);       // day first, as used in India
  if (m) return m[3] + '-' + pad2(+m[2]) + '-' + pad2(+m[1]);
  return '';
}
function parseTimeStr(s) {                      // "14:30", "2:30 PM", "2pm" -> minutes, or -1
  s = String(s == null ? '' : s).trim();
  var m = /^(\d{1,2})(?::(\d{2}))?(?::\d{2})?\s*([ap])\.?m\.?$/i.exec(s);
  if (m) {
    var h = +m[1], mi = +(m[2] || 0);
    if (h < 1 || h > 12 || mi > 59) return -1;
    if (/p/i.test(m[3]) && h < 12) h += 12;
    if (/a/i.test(m[3]) && h === 12) h = 0;
    return h * 60 + mi;
  }
  m = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(s);
  if (m && +m[1] < 24 && +m[2] < 60) return +m[1] * 60 + +m[2];
  return -1;
}
function gapFor(mode) { return GAP_MIN[mode] != null ? GAP_MIN[mode] : GAP_MIN.Offline; }
function isBlocking(b, nowMs) {
  if (b.status === 'Awaiting Payment') return +b.holdUntil > nowMs;
  return !!BLOCKING[b.status];
}
function busyInterval(b) {                      // [start, end of session + gap)
  var s = istMs(b.date, parseTimeStr(b.start));
  return [s, s + (+b.duration + gapFor(b.mode)) * 60000];
}
/** windows: [{date:'2026-12-10', startMin, endMin, mode:'Online'|'Offline'|'Both'}]
 *  bookings: [{id,status,date,start,duration,mode,holdUntil}] -> {'Online-30': {'2026-12-10': ['14:00', ...]}} */
function computeSlots(windows, bookings, nowMs, excludeId) {
  var busy = [];
  bookings.forEach(function (b) {
    if (b.id !== excludeId && isBlocking(b, nowMs) && parseTimeStr(b.start) >= 0 && b.date) busy.push(busyInterval(b));
  });
  var earliest = nowMs + MIN_LEAD_MS, latest = nowMs + HORIZON_DAYS * 86400000, out = {};
  COMBOS.forEach(function (c) {
    var mode = c[0], dur = c[1], res = {};
    windows.forEach(function (w) {
      if (w.mode !== 'Both' && w.mode !== mode) return;
      for (var t = w.startMin; t + dur <= w.endMin; t += STEP_MIN) {
        var s = istMs(w.date, t);
        if (s < earliest || s > latest) continue;
        var e = s + (dur + gapFor(mode)) * 60000;
        var clash = busy.some(function (iv) { return s < iv[1] && iv[0] < e; });
        if (!clash) (res[w.date] = res[w.date] || []).push(hhmm(t));
      }
    });
    Object.keys(res).forEach(function (d) {
      res[d] = res[d].filter(function (x, i, a) { return a.indexOf(x) === i; }).sort();
    });
    out[c[0] + '-' + c[1]] = res;
  });
  return out;
}
/** picks: [{service,mode,duration,date,start}] -> {ok, error, taken:[indexes]} */
function validatePicks(picks, windows, bookings, nowMs, excludeId) {
  var slots = computeSlots(windows, bookings, nowMs, excludeId), taken = [];
  for (var i = 0; i < picks.length; i++) {
    var p = picks[i], rule = SERVICE_RULES[p.service];
    if (!rule || rule.modes.indexOf(p.mode) < 0 || rule.durs.indexOf(+p.duration) < 0 || !p.date || parseTimeStr(p.start) < 0) return { ok: false, error: 'bad_request', taken: [] };
    var list = (slots[p.mode + '-' + p.duration] || {})[p.date] || [];
    if (list.indexOf(hhmm(parseTimeStr(p.start))) < 0) taken.push(i);
  }
  for (var a = 0; a < picks.length; a++) for (var b = a + 1; b < picks.length; b++) {
    if (taken.indexOf(b) >= 0) continue;
    var x = busyInterval({ date: picks[a].date, start: picks[a].start, duration: +picks[a].duration, mode: picks[a].mode });
    var y = busyInterval({ date: picks[b].date, start: picks[b].start, duration: +picks[b].duration, mode: picks[b].mode });
    if (x[0] < y[1] && y[0] < x[1]) taken.push(b);
  }
  return taken.length ? { ok: false, error: 'slot_taken', taken: taken } : { ok: true };
}
// ===== PURE LOGIC END =====

// ====== SHEET LAYOUT ======
var BK = 'Bookings', AV = 'Availability', HELP = 'How to use';
var COLS = ['Booking ID', 'Created (IST)', 'Status', 'Service', 'Mode', 'Date', 'Start (IST)', 'Duration (min)',
  'Name', 'Email', 'Phone', 'Date of birth', 'Time of birth', 'Place of birth', 'Signs', 'Country', 'State', 'City', 'Area',
  'Question area', 'Offline place', 'Payment ref', 'Hold until (code)', 'Zoom link', 'Your note', 'City check link'];
var C = {}; COLS.forEach(function (n, i) { C[n] = i; });
var STATUSES = ['Awaiting Payment', 'Awaiting Approval', 'Approved', 'Payment Submitted', 'Confirmed', 'Rejected', 'Cancelled', 'Expired'];

function ss_() { return SpreadsheetApp.getActive(); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function nowIst_(ms) { return Utilities.formatDate(new Date(ms), 'Asia/Kolkata', 'yyyy-MM-dd HH:mm'); }
function newId_() {
  var a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', s = '';
  for (var i = 0; i < 12; i++) s += a.charAt(Math.floor(Math.random() * a.length));
  return s;
}
function readBookings_() {
  var sh = ss_().getSheetByName(BK), n = sh.getLastRow() - 1;
  if (n < 1) return [];
  var vals = sh.getRange(2, 1, n, COLS.length).getDisplayValues(), out = [];
  vals.forEach(function (r, i) {
    if (!r[C['Booking ID']]) return;
    out.push({
      row: i + 2, id: r[C['Booking ID']], status: r[C['Status']], service: r[C['Service']], mode: r[C['Mode']],
      date: parseDateStr(r[C['Date']]), start: hhmm(Math.max(0, parseTimeStr(r[C['Start (IST)']]))), duration: +r[C['Duration (min)']] || 0,
      name: r[C['Name']], email: r[C['Email']], holdUntil: +r[C['Hold until (code)']] || 0,
      zoom: r[C['Zoom link']], note: r[C['Your note']], place: r[C['Offline place']]
    });
  });
  return out;
}
function readWindows_() {
  var sh = ss_().getSheetByName(AV), n = sh.getLastRow() - 1, out = [];
  if (n < 1) return out;
  sh.getRange(2, 1, n, 4).getDisplayValues().forEach(function (r) {
    var d = parseDateStr(r[0]), s = parseTimeStr(r[1]), e = parseTimeStr(r[2]), m = String(r[3]).trim().toLowerCase();
    if (!d || s < 0 || e <= s) return;
    out.push({ date: d, startMin: s, endMin: e, mode: m === 'online' ? 'Online' : m === 'offline' ? 'Offline' : 'Both' });
  });
  return out;
}
function markExpired_(bookings, nowMs) {
  var sh = ss_().getSheetByName(BK);
  bookings.forEach(function (b) {
    if (b.status === 'Awaiting Payment' && b.holdUntil && b.holdUntil <= nowMs) {
      sh.getRange(b.row, C['Status'] + 1).setValue('Expired'); b.status = 'Expired';
    }
  });
}

// ====== WEB APP ======
function doGet(e) {
  try {
    var p = (e && e.parameter) || {}, now = Date.now();
    if (p.action === 'slots') {
      var bk = readBookings_();
      return json_({ ok: true, tz: 'Asia/Kolkata', slots: computeSlots(readWindows_(), bk, now, null) });
    }
    if (p.action === 'booking') {
      var rows = readBookings_().filter(function (b) { return b.id === String(p.id || ''); });
      if (!rows.length) return json_({ ok: false, error: 'not_found' });
      var status = rows[0].status;
      return json_({
        ok: true, status: status, name: String(rows[0].name).split(' ')[0],
        holdUntil: rows[0].holdUntil || null, zoom: status === 'Confirmed' ? rows[0].zoom : '',
        rows: rows.map(function (b) { return { service: b.service, mode: b.mode, date: b.date, start: b.start, duration: b.duration }; })
      });
    }
    return json_({ ok: false, error: 'unknown_action' });
  } catch (err) { return json_({ ok: false, error: 'server', message: 'Something went wrong. Please try again.' }); }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.website) return json_({ ok: false, error: 'rejected' });      // hidden field filled by bots
    lock.waitLock(25000);
    var res = d.action === 'create' ? create_(d) : d.action === 'pay' ? pay_(d) : { ok: false, error: 'unknown_action' };
    lock.releaseLock();
    if (res._after) { var f = res._after; delete res._after; try { f(); } catch (x) { } }
    return json_(res);
  } catch (err) {
    try { lock.releaseLock(); } catch (x) { }
    return json_({ ok: false, error: 'server', message: 'Something went wrong. Please try again or message us on WhatsApp.' });
  }
}

function cut_(v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n); }

function create_(d) {
  var now = Date.now();
  var name = cut_(d.name, 60), email = cut_(d.email, 120), phone = cut_(d.phone, 30);
  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || phone.length < 7 || !/^\d{4}-\d{2}-\d{2}$/.test(String(d.dob || '')))
    return { ok: false, error: 'bad_request', message: 'Please check your details and try again.' };
  var list = d.services;
  if (!Array.isArray(list) || list.length < 1 || list.length > 5) return { ok: false, error: 'bad_request', message: 'Please choose your services again.' };
  var seen = {}, picks = [];
  for (var i = 0; i < list.length; i++) {
    var s = list[i];
    if (!SERVICE_RULES[s.service] || seen[s.service]) return { ok: false, error: 'bad_request', message: 'Please choose your services again.' };
    seen[s.service] = 1;
    picks.push({ service: s.service, mode: s.mode, duration: +s.duration, date: parseDateStr(s.date), start: String(s.start || '') });
    if (s.mode === 'Offline' && cut_(s.place, 300).length < 8) return { ok: false, error: 'bad_request', message: 'Please tell us where the offline session will take place.' };
    if (s.mode === 'Offline' && !d.offlineTermsAgreed) return { ok: false, error: 'bad_request', message: 'Please agree to the offline terms.' };
  }
  var cache = CacheService.getScriptCache(), key = 'rl:' + email.toLowerCase(), cnt = +(cache.get(key) || 0);
  if (cnt >= 5) return { ok: false, error: 'rate', message: 'Too many requests. Please try again later or message us on WhatsApp.' };
  cache.put(key, String(cnt + 1), 3600);

  var bookings = readBookings_();
  markExpired_(bookings, now);
  var v = validatePicks(picks, readWindows_(), bookings, now, null);
  if (!v.ok) return v.error === 'slot_taken' ? { ok: false, error: 'slot_taken', taken: v.taken } : { ok: false, error: 'bad_request', message: 'Please choose your times again.' };

  var offline = picks.some(function (p) { return p.mode === 'Offline'; });
  var status = offline ? 'Awaiting Approval' : 'Awaiting Payment';
  var hold = offline ? '' : now + HOLD_MIN * 60000, id = newId_();
  var signs = Array.isArray(d.signs) ? d.signs.map(function (x) { return cut_(x, 160); }).join('\n') : '';
  var rows = picks.map(function (p, i) {
    var r = new Array(COLS.length).fill('');
    r[C['Booking ID']] = id; r[C['Created (IST)']] = nowIst_(now); r[C['Status']] = status;
    r[C['Service']] = p.service; r[C['Mode']] = p.mode; r[C['Date']] = p.date; r[C['Start (IST)']] = hhmm(parseTimeStr(p.start)); r[C['Duration (min)']] = p.duration;
    r[C['Name']] = name; r[C['Email']] = email; r[C['Phone']] = phone;
    r[C['Date of birth']] = cut_(d.dob, 10); r[C['Time of birth']] = cut_(d.tob, 5); r[C['Place of birth']] = cut_(d.pob, 80); r[C['Signs']] = signs;
    r[C['Country']] = cut_(d.country, 60); r[C['State']] = cut_(d.state, 60); r[C['City']] = cut_(d.city, 60); r[C['Area']] = cut_(d.area, 80);
    r[C['Question area']] = p.service === 'Tarot Reading' ? cut_(d.questionArea, 60) : '';
    r[C['Offline place']] = p.mode === 'Offline' ? cut_(list[i].place, 300) : '';
    r[C['Hold until (code)']] = hold;
    r[C['City check link']] = cut_(d.cityCheck, 300);
    return r;
  });
  var sh = ss_().getSheetByName(BK), first = sh.getLastRow() + 1;
  if (first + rows.length > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), rows.length + 50);
  var rg = sh.getRange(first, 1, rows.length, COLS.length);
  rg.setNumberFormat('@'); rg.setValues(rows); SpreadsheetApp.flush();

  var recs = rows.map(function (r) { return { service: r[C['Service']], mode: r[C['Mode']], date: r[C['Date']], start: r[C['Start (IST)']], duration: r[C['Duration (min)']], place: r[C['Offline place']] }; });
  return {
    ok: true, id: id, status: status, holdUntil: hold || null,
    _after: function () { notifyNew_(id, status, name, email, phone, recs, signs); }
  };
}

function pay_(d) {
  var now = Date.now(), id = cut_(d.id, 20), ref = cut_(d.ref, 40);
  if (!/^[A-Za-z0-9 -]{6,40}$/.test(ref)) return { ok: false, error: 'bad_request', message: 'Please enter a valid payment reference.' };
  var bookings = readBookings_();
  var mine = bookings.filter(function (b) { return b.id === id; });
  if (!mine.length) return { ok: false, error: 'not_found' };
  var st = mine[0].status;
  if (st === 'Awaiting Payment' || st === 'Expired') {
    var stillHeld = st === 'Awaiting Payment' && mine[0].holdUntil > now;
    if (!stillHeld) {
      var picks = mine.map(function (b) { return { service: b.service, mode: b.mode, duration: b.duration, date: b.date, start: b.start }; });
      var v = validatePicks(picks, readWindows_(), bookings, now, id);
      if (!v.ok) return { ok: false, error: 'slot_taken' };
    }
  } else if (st !== 'Approved') {
    return { ok: false, error: 'bad_status', message: 'This booking cannot take a payment now.' };
  }
  var sh = ss_().getSheetByName(BK);
  mine.forEach(function (b) {
    sh.getRange(b.row, C['Status'] + 1).setValue('Payment Submitted');
    sh.getRange(b.row, C['Payment ref'] + 1).setValue(ref);
    sh.getRange(b.row, C['Hold until (code)'] + 1).setValue('');
  });
  SpreadsheetApp.flush();
  var recs = mine.map(function (b) { return { service: b.service, mode: b.mode, date: b.date, start: b.start, duration: b.duration, place: b.place }; });
  return { ok: true, status: 'Payment Submitted', _after: function () {
    mail_(OWNER_EMAIL, 'Payment details received - ' + mine[0].name, 'Payment reference: ' + ref + '\nBooking: ' + id + '\n\n' + describe_(recs) + '\nName: ' + mine[0].name + '\nEmail: ' + mine[0].email + '\n\nCheck the payment, then set Status to Confirmed in the sheet:\n' + ss_().getUrl());
  } };
}

// ====== EMAILS ======
function when_(r) { return Utilities.formatDate(new Date(istMs(r.date, parseTimeStr(r.start))), 'Asia/Kolkata', 'EEE, d MMM yyyy, h:mm a') + ' IST'; }
function describe_(recs) {
  return recs.map(function (r) { return '- ' + r.service + ' (' + (r.mode === 'Online' ? 'Online, Zoom' : 'Offline, in person') + '), ' + when_(r) + ', ' + r.duration + ' min' + (r.place ? '\n  Place: ' + r.place : ''); }).join('\n') + '\n';
}
function mail_(to, subject, body) {
  try { MailApp.sendEmail({ to: to, subject: subject, body: body, name: 'Aja Bhūtātman' }); } catch (e) { }
}
function payLink_(id) { return SITE_URL + 'pay.html?id=' + id; }
function notifyNew_(id, status, name, email, phone, recs, signs) {
  mail_(OWNER_EMAIL, 'New booking request - ' + name,
    'Status: ' + status + '\nName: ' + name + '\nEmail: ' + email + '\nPhone: ' + phone + '\n\n' + describe_(recs) + (signs ? '\nSigns:\n' + signs + '\n' : '') +
    (status === 'Awaiting Approval' ? '\nTo accept: set Status to Approved in the sheet (the client then gets the payment link). To decline: set Status to Rejected.\n' : '\nThe client is shown the payment QR now.\n') + '\n' + ss_().getUrl());
  if (SEND_CLIENT_EMAILS) {
    mail_(email, 'Your booking request - Aja Bhūtātman',
      'Hello ' + name.split(' ')[0] + ',\n\nThank you. We received your booking request:\n\n' + describe_(recs) + '\n' +
      (status === 'Awaiting Approval'
        ? 'Aja Bhūtātman will review your request. After approval you will get an email with the payment details.\n'
        : 'To complete your booking, please pay and submit your payment reference here:\n' + payLink_(id) + '\n') +
      '\nAll sessions are paid. Payment in advance confirms your slot.\n\nAncient wisdom, modern clarity');
  }
}
/** Installable edit trigger: runs when you change Status in the Bookings sheet. */
function onSheetEdit(e) {
  try {
    var sh = e.range.getSheet();
    if (sh.getName() !== BK || e.range.getColumn() !== C['Status'] + 1 || e.range.getNumRows() !== 1 || e.range.getRow() < 2) return;
    var status = String(e.value || '').trim(), id = sh.getRange(e.range.getRow(), 1).getValue();
    if (!id || STATUSES.indexOf(status) < 0) return;
    var mine = readBookings_().filter(function (b) { return b.id === id; });
    mine.forEach(function (b) { if (b.row !== e.range.getRow()) sh.getRange(b.row, C['Status'] + 1).setValue(status); });
    if (!SEND_CLIENT_EMAILS || !mine.length) return;
    var first = mine[0], recs = mine.map(function (b) { return { service: b.service, mode: b.mode, date: b.date, start: b.start, duration: b.duration, place: b.place }; });
    var hi = 'Hello ' + String(first.name).split(' ')[0] + ',\n\n', note = first.note ? '\nNote: ' + first.note + '\n' : '';
    if (status === 'Approved') mail_(first.email, 'Your booking is approved - Aja Bhūtātman', hi + 'Your booking request is approved:\n\n' + describe_(recs) + '\nPlease pay and submit your payment reference here:\n' + payLink_(id) + '\n' + note + '\nAncient wisdom, modern clarity');
    else if (status === 'Confirmed') {
      var zoom = mine.map(function (b) { return b.zoom; }).filter(String)[0];
      mail_(first.email, 'Your booking is confirmed - Aja Bhūtātman', hi + 'Your booking is confirmed:\n\n' + describe_(recs) + (zoom ? '\nZoom link: ' + zoom + '\n' : '') + note + '\nAncient wisdom, modern clarity');
    } else if (status === 'Rejected') mail_(first.email, 'About your booking request - Aja Bhūtātman', hi + 'Thank you for your request. Unfortunately it could not be accepted this time.\n' + note + '\nIf you made a payment, please reply to this email or message on WhatsApp.\n\nAncient wisdom, modern clarity');
  } catch (err) { }
}

// ====== ONE-TIME SETUP ======
function setup() {
  var ss = ss_();
  ss.setSpreadsheetTimeZone('Asia/Kolkata');
  var bk = ss.getSheetByName(BK) || ss.insertSheet(BK);
  bk.getRange(1, 1, 1, COLS.length).setValues([COLS]).setFontWeight('bold').setBackground('#ded3ee');
  bk.setFrozenRows(1);
  bk.getRange(2, 1, bk.getMaxRows() - 1, COLS.length).setNumberFormat('@');
  bk.getRange(2, C['Status'] + 1, bk.getMaxRows() - 1, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).setAllowInvalid(false).build());
  bk.hideColumns(C['Hold until (code)'] + 1);
  bk.setColumnWidths(1, COLS.length, 130);
  var av = ss.getSheetByName(AV) || ss.insertSheet(AV);
  av.getRange(1, 1, 1, 5).setValues([['Date (yyyy-mm-dd)', 'Start', 'End', 'Mode (Online / Offline / Both)', 'Note (for you)']]).setFontWeight('bold').setBackground('#ded3ee');
  av.setFrozenRows(1);
  av.getRange(2, 1, av.getMaxRows() - 1, 1).setNumberFormat('yyyy-mm-dd');
  av.getRange(2, 2, av.getMaxRows() - 1, 2).setNumberFormat('HH:mm');
  av.getRange(2, 4, av.getMaxRows() - 1, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Online', 'Offline', 'Both'], true).setAllowInvalid(true).build());
  av.setColumnWidths(1, 5, 150);
  var help = ss.getSheetByName(HELP) || ss.insertSheet(HELP);
  help.clear();
  help.getRange(1, 1, 12, 1).setValues([
    ['HOW TO USE'],
    ['1. Availability sheet: add one row for each time you are free. Example: 2026-12-10 | 14:00 | 18:00 | Both. Clients only see times you add.'],
    ['2. Mode: Online, Offline or Both. After each online session 15 minutes stay free, after each offline session 30 minutes stay free.'],
    ['3. Bookings sheet: every booking appears here, one row per service. The Status column has a drop-down.'],
    ['4. Offline booking: Status starts as "Awaiting Approval". Choose "Approved" to send the client the payment link, or "Rejected" to decline.'],
    ['5. Online booking: the client sees the payment QR at once. After paying, the Status becomes "Payment Submitted". Check your bank, then choose "Confirmed".'],
    ['6. Confirmed: for online sessions paste your Zoom link in the "Zoom link" column BEFORE choosing Confirmed. The client gets it by email.'],
    ['7. To free a time again, set Status to Cancelled or Rejected. Do not delete rows.'],
    ['8. Changing Status on one row changes every row of the same Booking ID and emails the client automatically.'],
    ['9. Never type in the hidden column "Hold until (code)".'],
    ['10. All times are India time (IST).'],
    ['']
  ]);
  help.setColumnWidth(1, 900);
  var def = ss.getSheetByName('Sheet1'); if (def && ss.getSheets().length > 1 && def.getLastRow() === 0) ss.deleteSheet(def);
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'onSheetEdit') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('onSheetEdit').forSpreadsheet(ss).onEdit().create();
  SpreadsheetApp.getUi && Logger.log('Setup done. Now: Deploy > New deployment > Web app.');
}
