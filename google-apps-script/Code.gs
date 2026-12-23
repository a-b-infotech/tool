/**
 * Google Apps Script — A B Infotech Tools Authentication & Profile Backend
 * Stores all user & firm data strictly in Google Sheet "abinfotooldata" (tab: "Users").
 *
 * SETUP:
 * 1. Open sheet: https://docs.google.com/spreadsheets/d/1igXLz1hRtV2hiVSudd7VPemay8HpZ7ZqCtOCNqqckcI/edit
 * 2. Extensions -> Apps Script -> paste this entire file -> Save.
 * 3. Deploy -> New deployment -> Type: Web app | Execute as: Me | Who has access: Anyone.
 * 4. Copy the /exec Web app URL and paste into src/data/brand.ts (or VITE_GSHEET_WEBAPP_URL).
 */

var SPREADSHEET_ID = '1igXLz1hRtV2hiVSudd7VPemay8HpZ7ZqCtOCNqqckcI';
var SHEET_NAME = 'Users';
var HEADERS = [
  'ID',
  'CreatedAt',
  'FullName',
  'Email',
  'Phone',
  'FirmName',
  'FRN',
  'RegNo',
  'City',
  'Address',
  'Designation',
  'Salt',
  'PasswordHash',
  'LastLoginAt',
];

function getOrCreateSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById(SPREADSHEET_ID);
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function sha256Hex_(input) {
  var raw = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, input, Utilities.Charset.UTF_8);
  var out = [];
  for (var i = 0; i < raw.length; i++) {
    var b = (raw[i] + 256) % 256;
    var h = b.toString(16);
    if (h.length === 1) h = '0' + h;
    out.push(h);
  }
  return out.join('');
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function findUserRowByEmail_(sheet, email) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  var emails = sheet.getRange(2, 4, lastRow - 1, 1).getValues();
  for (var i = 0; i < emails.length; i++) {
    if (String(emails[i][0]).trim().toLowerCase() === email) {
      return i + 2;
    }
  }
  return -1;
}

function rowToPublicUser_(row) {
  return {
    id: String(row[0]),
    createdAt: String(row[1]),
    fullName: String(row[2]),
    email: String(row[3]),
    phone: String(row[4]),
    firmName: String(row[5]),
    frn: String(row[6]),
    membershipOrRegNo: String(row[7]),
    city: String(row[8]),
    address: String(row[9]),
    designation: String(row[10]),
  };
}

function doGet() {
  return jsonResponse_({
    ok: true,
    service: 'A B Infotech Tools Google Sheets Auth Backend (abinfotooldata)',
    spreadsheetId: SPREADSHEET_ID,
    timestamp: new Date().toISOString(),
  });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var action = String(body.action || '');
    var sheet = getOrCreateSheet_();

    if (action === 'signup') {
      var email = String(body.email || '').trim().toLowerCase();
      var fullName = String(body.fullName || '').trim();
      var clientHash = String(body.passwordHash || '').trim();

      if (!fullName) return jsonResponse_({ ok: false, error: 'Full name is required.' });
      if (!email || email.indexOf('@') === -1) return jsonResponse_({ ok: false, error: 'Valid email is required.' });
      if (!clientHash) return jsonResponse_({ ok: false, error: 'Password is required.' });

      if (findUserRowByEmail_(sheet, email) !== -1) {
        return jsonResponse_({ ok: false, error: 'An account with this email already exists. Please log in.' });
      }

      var id = 'usr_' + new Date().getTime();
      var now = new Date().toISOString();
      var salt = Utilities.getUuid();
      var finalHash = sha256Hex_(salt + ':' + clientHash);

      var newRow = [
        id,
        now,
        fullName,
        email,
        String(body.phone || '').trim(),
        String(body.firmName || fullName).trim(),
        String(body.frn || '').trim(),
        String(body.membershipOrRegNo || '').trim(),
        String(body.city || '').trim(),
        String(body.address || '').trim(),
        String(body.designation || 'Proprietor / Partner').trim(),
        salt,
        finalHash,
        now,
      ];

      sheet.appendRow(newRow);
      SpreadsheetApp.flush();
      return jsonResponse_({ ok: true, user: rowToPublicUser_(newRow) });
    }

    if (action === 'login') {
      var loginEmail = String(body.email || '').trim().toLowerCase();
      var loginHash = String(body.passwordHash || '').trim();
      if (!loginEmail || !loginHash) {
        return jsonResponse_({ ok: false, error: 'Email and password are required.' });
      }

      var rowIndex = findUserRowByEmail_(sheet, loginEmail);
      if (rowIndex === -1) {
        return jsonResponse_({ ok: false, error: 'Invalid email or password.' });
      }

      var row = sheet.getRange(rowIndex, 1, 1, HEADERS.length).getValues()[0];
      var storedSalt = String(row[11]);
      var storedHash = String(row[12]);
      var computed = sha256Hex_(storedSalt + ':' + loginHash);

      if (computed !== storedHash) {
        return jsonResponse_({ ok: false, error: 'Invalid email or password.' });
      }

      sheet.getRange(rowIndex, 14).setValue(new Date().toISOString());
      SpreadsheetApp.flush();
      return jsonResponse_({ ok: true, user: rowToPublicUser_(row) });
    }

    if (action === 'getProfile') {
      var queryEmail = String(body.email || '').trim().toLowerCase();
      if (!queryEmail) return jsonResponse_({ ok: false, error: 'Email is required.' });
      var pIdx = findUserRowByEmail_(sheet, queryEmail);
      if (pIdx === -1) {
        return jsonResponse_({ ok: false, error: 'Account not found in Google Sheet.' });
      }
      var pRow = sheet.getRange(pIdx, 1, 1, HEADERS.length).getValues()[0];
      return jsonResponse_({ ok: true, user: rowToPublicUser_(pRow) });
    }

    if (action === 'updateProfile') {
      var updEmail = String(body.email || '').trim().toLowerCase();
      var idx = findUserRowByEmail_(sheet, updEmail);
      if (idx === -1) {
        return jsonResponse_({ ok: false, error: 'User not found in Google Sheet.' });
      }
      var current = sheet.getRange(idx, 1, 1, HEADERS.length).getValues()[0];
      current[2] = String(body.memberName || current[2]);
      current[4] = String(body.phone || current[4]);
      current[5] = String(body.firmName || current[5]);
      current[6] = String(body.frn !== undefined ? body.frn : current[6]);
      current[7] = String(body.membershipNo !== undefined ? body.membershipNo : current[7]);
      current[8] = String(body.city !== undefined ? body.city : current[8]);
      current[9] = String(body.address !== undefined ? body.address : current[9]);
      current[10] = String(body.designation || current[10]);
      sheet.getRange(idx, 1, 1, HEADERS.length).setValues([current]);
      SpreadsheetApp.flush();
      return jsonResponse_({ ok: true, user: rowToPublicUser_(current) });
    }

    return jsonResponse_({ ok: false, error: 'Unsupported action.' });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err && err.message ? err.message : 'Server error' });
  } finally {
    lock.releaseLock();
  }
}
