/**
 * Google Apps Script — A B Infotech Tools Authentication, Session & Admin Backend
 * Stores all user & firm data strictly in Google Sheet "abinfotooldata" (tab: "Users").
 *
 * DEPLOYMENT NOTE:
 * After pasting this updated code into Extensions -> Apps Script:
 * Click Deploy -> Manage deployments -> Edit (pencil) -> Version: New version -> Deploy.
 */

var SPREADSHEET_ID = '1igXLz1hRtV2hiVSudd7VPemay8HpZ7ZqCtOCNqqckcI';
var SHEET_NAME = 'Users';
var ADMIN_EMAIL = 'abinfodsc@gmail.com';
var ADMIN_DEFAULT_PASS = 'abhi@123';
var SESSION_TTL_MS = 60 * 60 * 1000; // 1 hour automatic session expiry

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
  'Role',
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
  } else {
    // Ensure Role header exists at O1
    var o1 = String(sheet.getRange(1, 15).getValue() || '').trim();
    if (!o1) {
      sheet.getRange(1, 15).setValue('Role').setFontWeight('bold');
    }
  }
  ensureAdminSeeded_(sheet);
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

function hashClientAndSalt_(plainPassword, salt) {
  var clientHash = sha256Hex_('ab-infotech-v1:' + plainPassword);
  return sha256Hex_(salt + ':' + clientHash);
}

function ensureAdminSeeded_(sheet) {
  var idx = findUserRowByEmail_(sheet, ADMIN_EMAIL);
  if (idx === -1) {
    var now = new Date().toISOString();
    var salt = Utilities.getUuid();
    var adminRow = [
      'usr_admin',
      now,
      'Abhishek Sheth (Admin)',
      ADMIN_EMAIL,
      '+91 70167 97720',
      'A B Infotech',
      '24AABFA0000A1Z5',
      'ADMIN-001',
      'Junagadh',
      'Shop No. 4, Lower Ground, Essal Dreamplex, Opposite Sakarbag Zoo, Junagadh, Gujarat – 362001, India',
      'Administrator',
      salt,
      hashClientAndSalt_(ADMIN_DEFAULT_PASS, salt),
      now,
      'admin',
    ];
    sheet.appendRow(adminRow);
    SpreadsheetApp.flush();
  } else {
    var currentRole = String(sheet.getRange(idx, 15).getValue() || '').trim();
    if (currentRole !== 'admin') {
      sheet.getRange(idx, 15).setValue('admin');
      SpreadsheetApp.flush();
    }
  }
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

function findUserRowById_(sheet, id) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  var ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]).trim() === id) {
      return i + 2;
    }
  }
  return -1;
}

function rowToPublicUser_(row) {
  var email = String(row[3] || '').trim().toLowerCase();
  var role = String(row[14] || '').trim().toLowerCase();
  if (email === ADMIN_EMAIL) role = 'admin';
  if (role !== 'admin') role = 'user';
  return {
    id: String(row[0] || ''),
    createdAt: String(row[1] || ''),
    fullName: String(row[2] || ''),
    email: email,
    phone: String(row[4] || ''),
    firmName: String(row[5] || ''),
    frn: String(row[6] || ''),
    membershipOrRegNo: String(row[7] || ''),
    city: String(row[8] || ''),
    address: String(row[9] || ''),
    designation: String(row[10] || ''),
    lastLoginAt: String(row[13] || ''),
    role: role,
  };
}

function createSession_(email, role) {
  var token = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  var expiresAt = new Date().getTime() + SESSION_TTL_MS;
  var props = PropertiesService.getScriptProperties();
  props.setProperty(
    'sess_' + token,
    JSON.stringify({ email: email, role: role, expiresAt: expiresAt })
  );
  return { token: token, expiresAt: expiresAt };
}

function verifySession_(token, requiredRole) {
  if (!token) return null;
  var props = PropertiesService.getScriptProperties();
  var raw = props.getProperty('sess_' + token);
  if (!raw) return null;
  try {
    var data = JSON.parse(raw);
    if (!data || !data.expiresAt || new Date().getTime() > Number(data.expiresAt)) {
      props.deleteProperty('sess_' + token);
      return null;
    }
    if (requiredRole === 'admin') {
      if (data.role !== 'admin' || String(data.email || '').toLowerCase() !== ADMIN_EMAIL) {
        return null;
      }
    }
    return data;
  } catch (e) {
    return null;
  }
}

function doGet() {
  getOrCreateSheet_();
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
      if (email === ADMIN_EMAIL) {
        return jsonResponse_({ ok: false, error: 'This email is reserved for administrator login.' });
      }
      if (!clientHash) return jsonResponse_({ ok: false, error: 'Password is required.' });

      if (findUserRowByEmail_(sheet, email) !== -1) {
        return jsonResponse_({ ok: false, error: 'An account with this email already exists. Please log in.' });
      }

      var id = 'usr_' + new Date().getTime();
      var now = new Date().toISOString();
      var salt = Utilities.getUuid();
      var finalHash = sha256Hex_(salt + ':' + clientHash);

      // Sign-up ALWAYS creates a standard 'user' role (never admin)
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
        'user',
      ];

      sheet.appendRow(newRow);
      SpreadsheetApp.flush();
      var sess = createSession_(email, 'user');
      return jsonResponse_({
        ok: true,
        user: rowToPublicUser_(newRow),
        sessionToken: sess.token,
        expiresAt: sess.expiresAt,
      });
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

      var loginNow = new Date().toISOString();
      sheet.getRange(rowIndex, 14).setValue(loginNow);
      row[13] = loginNow;
      SpreadsheetApp.flush();

      var pub = rowToPublicUser_(row);
      var loginSess = createSession_(pub.email, pub.role);
      return jsonResponse_({
        ok: true,
        user: pub,
        sessionToken: loginSess.token,
        expiresAt: loginSess.expiresAt,
      });
    }

    if (action === 'logout') {
      var outToken = String(body.sessionToken || '').trim();
      if (outToken) {
        PropertiesService.getScriptProperties().deleteProperty('sess_' + outToken);
      }
      return jsonResponse_({ ok: true });
    }

    if (action === 'getProfile') {
      var sessGet = verifySession_(String(body.sessionToken || ''), 'user');
      if (!sessGet) {
        return jsonResponse_({ ok: false, code: 'SESSION_EXPIRED', error: 'Session expired. Please log in again.' });
      }
      var pIdx = findUserRowByEmail_(sheet, sessGet.email);
      if (pIdx === -1) {
        return jsonResponse_({ ok: false, error: 'Account not found in Google Sheet.' });
      }
      var pRow = sheet.getRange(pIdx, 1, 1, HEADERS.length).getValues()[0];
      return jsonResponse_({
        ok: true,
        user: rowToPublicUser_(pRow),
        expiresAt: sessGet.expiresAt,
      });
    }

    if (action === 'updateProfile') {
      var sessUpd = verifySession_(String(body.sessionToken || ''), 'user');
      if (!sessUpd) {
        return jsonResponse_({ ok: false, code: 'SESSION_EXPIRED', error: 'Session expired. Please log in again.' });
      }
      var idx = findUserRowByEmail_(sheet, sessUpd.email);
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

    // ==================== ADMIN PANEL ENDPOINTS ====================
    if (action === 'adminListUsers') {
      var adminSess = verifySession_(String(body.sessionToken || ''), 'admin');
      if (!adminSess) {
        return jsonResponse_({ ok: false, code: 'SESSION_EXPIRED', error: 'Admin session expired or unauthorized.' });
      }
      var last = sheet.getLastRow();
      var users = [];
      if (last >= 2) {
        var allRows = sheet.getRange(2, 1, last - 1, HEADERS.length).getValues();
        for (var r = 0; r < allRows.length; r++) {
          if (String(allRows[r][3] || '').trim()) {
            users.push(rowToPublicUser_(allRows[r]));
          }
        }
      }
      return jsonResponse_({ ok: true, users: users });
    }

    if (action === 'adminInsertUser') {
      var adminSessIns = verifySession_(String(body.sessionToken || ''), 'admin');
      if (!adminSessIns) {
        return jsonResponse_({ ok: false, code: 'SESSION_EXPIRED', error: 'Admin session expired or unauthorized.' });
      }
      var insEmail = String(body.email || '').trim().toLowerCase();
      var insName = String(body.fullName || '').trim();
      var insPassword = String(body.password || '').trim();
      if (!insName || !insEmail || insEmail.indexOf('@') === -1) {
        return jsonResponse_({ ok: false, error: 'Valid Full Name and Email are required.' });
      }
      if (!insPassword || insPassword.length < 6) {
        return jsonResponse_({ ok: false, error: 'Password must be at least 6 characters.' });
      }
      if (insEmail === ADMIN_EMAIL || findUserRowByEmail_(sheet, insEmail) !== -1) {
        return jsonResponse_({ ok: false, error: 'Email already exists in the sheet.' });
      }

      var insId = 'usr_' + new Date().getTime();
      var insNow = new Date().toISOString();
      var insSalt = Utilities.getUuid();
      var insHash = hashClientAndSalt_(insPassword, insSalt);

      var insRow = [
        insId,
        insNow,
        insName,
        insEmail,
        String(body.phone || '').trim(),
        String(body.firmName || insName).trim(),
        String(body.frn || '').trim(),
        String(body.membershipOrRegNo || '').trim(),
        String(body.city || '').trim(),
        String(body.address || '').trim(),
        String(body.designation || 'Proprietor / Partner').trim(),
        insSalt,
        insHash,
        '',
        'user',
      ];
      sheet.appendRow(insRow);
      SpreadsheetApp.flush();
      return jsonResponse_({ ok: true, user: rowToPublicUser_(insRow) });
    }

    if (action === 'adminUpdateUser') {
      var adminSessUpd = verifySession_(String(body.sessionToken || ''), 'admin');
      if (!adminSessUpd) {
        return jsonResponse_({ ok: false, code: 'SESSION_EXPIRED', error: 'Admin session expired or unauthorized.' });
      }
      var targetId = String(body.id || '').trim();
      var tIdx = findUserRowById_(sheet, targetId);
      if (tIdx === -1) {
        return jsonResponse_({ ok: false, error: 'User row not found.' });
      }
      var tRow = sheet.getRange(tIdx, 1, 1, HEADERS.length).getValues()[0];
      var newEmail = String(body.email || tRow[3]).trim().toLowerCase();
      if (String(tRow[3]).toLowerCase() === ADMIN_EMAIL) {
        newEmail = ADMIN_EMAIL; // Keep primary admin email protected
      } else if (newEmail !== String(tRow[3]).toLowerCase() && findUserRowByEmail_(sheet, newEmail) !== -1) {
        return jsonResponse_({ ok: false, error: 'Another account already uses that email.' });
      }

      tRow[2] = String(body.fullName !== undefined ? body.fullName : tRow[2]).trim();
      tRow[3] = newEmail;
      tRow[4] = String(body.phone !== undefined ? body.phone : tRow[4]).trim();
      tRow[5] = String(body.firmName !== undefined ? body.firmName : tRow[5]).trim();
      tRow[6] = String(body.frn !== undefined ? body.frn : tRow[6]).trim();
      tRow[7] = String(body.membershipOrRegNo !== undefined ? body.membershipOrRegNo : tRow[7]).trim();
      tRow[8] = String(body.city !== undefined ? body.city : tRow[8]).trim();
      tRow[9] = String(body.address !== undefined ? body.address : tRow[9]).trim();
      tRow[10] = String(body.designation !== undefined ? body.designation : tRow[10]).trim();
      if (body.newPassword && String(body.newPassword).length >= 6) {
        var newSalt = Utilities.getUuid();
        tRow[11] = newSalt;
        tRow[12] = hashClientAndSalt_(String(body.newPassword), newSalt);
      }
      tRow[14] = newEmail === ADMIN_EMAIL ? 'admin' : 'user';

      sheet.getRange(tIdx, 1, 1, HEADERS.length).setValues([tRow]);
      SpreadsheetApp.flush();
      return jsonResponse_({ ok: true, user: rowToPublicUser_(tRow) });
    }

    if (action === 'adminDeleteUser') {
      var adminSessDel = verifySession_(String(body.sessionToken || ''), 'admin');
      if (!adminSessDel) {
        return jsonResponse_({ ok: false, code: 'SESSION_EXPIRED', error: 'Admin session expired or unauthorized.' });
      }
      var delId = String(body.id || '').trim();
      var dIdx = findUserRowById_(sheet, delId);
      if (dIdx === -1) {
        return jsonResponse_({ ok: false, error: 'User row not found.' });
      }
      var delEmail = String(sheet.getRange(dIdx, 4).getValue() || '').trim().toLowerCase();
      if (delEmail === ADMIN_EMAIL) {
        return jsonResponse_({ ok: false, error: 'The primary admin account cannot be deleted.' });
      }
      sheet.deleteRow(dIdx);
      SpreadsheetApp.flush();
      return jsonResponse_({ ok: true });
    }

    return jsonResponse_({ ok: false, error: 'Unsupported action.' });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err && err.message ? err.message : 'Server error' });
  } finally {
    lock.releaseLock();
  }
}
