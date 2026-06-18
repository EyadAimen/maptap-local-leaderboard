// MapTap Leaderboard — Apps Script Web App
// Deploy as: Execute as "Me", Who has access "Anyone"
//
// Sheet layout: one column per user
//   Row 1: username
//   Row 2+: "YYYY-MM-DD|dateLabel|finalScore|r1,r2,r3,..."

var SHEET_NAME = 'Scores';

function getSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  return sheet;
}

// Returns the column index (1-based) for a username, or -1 if not found
function findUserCol(sheet, username) {
  var lastCol = sheet.getLastColumn();
  if (lastCol === 0) return -1;
  var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  for (var i = 0; i < headers.length; i++) {
    if (headers[i] === username) return i + 1;
  }
  return -1;
}

function doGet(e) {
  var action = e.parameter.action;
  var sheet = getSheet();

  if (action === 'getAll') {
    return jsonResponse(getAllPlayers(sheet));
  }

  if (action === 'getUser') {
    var username = e.parameter.username;
    var col = findUserCol(sheet, username);
    if (col === -1) return jsonResponse({ rows: [] });
    return jsonResponse({ rows: getUserRows(sheet, col) });
  }

  return jsonResponse({ error: 'Unknown action' });
}

function doPost(e) {
  var body = JSON.parse(e.postData.contents);
  var action = body.action;
  var sheet = getSheet();

  if (action === 'registerUser') {
    registerUser(sheet, body.username);
    return jsonResponse({ ok: true });
  }

  if (action === 'submitScore') {
    var col = findUserCol(sheet, body.username);
    if (col === -1) {
      col = registerUser(sheet, body.username);
    }
    var row = body.dateKey + '|' + body.dateLabel + '|' + body.finalScore + '|' + body.roundScores.join(',');
    appendOrUpdateRow(sheet, col, body.dateKey, row);
    return jsonResponse({ ok: true });
  }

  return jsonResponse({ error: 'Unknown action' });
}

function registerUser(sheet, username) {
  var col = findUserCol(sheet, username);
  if (col !== -1) return col;
  var newCol = sheet.getLastColumn() + 1;
  sheet.getRange(1, newCol).setValue(username);
  return newCol;
}

function getUserRows(sheet, col) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  var values = sheet.getRange(2, col, lastRow - 1, 1).getValues();
  return values.map(function(r) { return r[0]; }).filter(function(v) { return v !== ''; });
}

function appendOrUpdateRow(sheet, col, dateKey, rowStr) {
  // Find the last used row in THIS column only (not the whole sheet)
  var colValues = sheet.getRange(2, col, sheet.getMaxRows() - 1, 1).getValues();
  var lastUsedRow = 1; // row 1 is the header
  for (var i = 0; i < colValues.length; i++) {
    if (colValues[i][0] !== '') {
      // Check if this row already has today's entry → update in place
      if (String(colValues[i][0]).startsWith(dateKey)) {
        sheet.getRange(i + 2, col).setValue(rowStr);
        return;
      }
      lastUsedRow = i + 2;
    }
  }
  // Write to the next empty row in this column
  sheet.getRange(lastUsedRow + 1, col).setValue(rowStr);
}

function getAllPlayers(sheet) {
  var lastCol = sheet.getLastColumn();
  var lastRow = sheet.getLastRow();
  if (lastCol === 0) return { players: [] };

  var players = [];
  for (var col = 1; col <= lastCol; col++) {
    var username = sheet.getRange(1, col).getValue();
    if (!username) continue;
    var rows = lastRow >= 2
      ? sheet.getRange(2, col, lastRow - 1, 1).getValues().map(function(r) { return r[0]; }).filter(function(v) { return v !== ''; })
      : [];
    players.push({ username: username, rows: rows });
  }
  return { players: players };
}

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
