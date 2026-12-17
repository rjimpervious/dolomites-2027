const SHEET_NAME = "Responses";
const OPTIONS = ["A", "B", "C", "D"];
const DATES = ["jun24", "jul08", "jul22", "aug26", "sep02"];
const VOTE_VALUES = ["yes", "maybe", "no"];
const HEADER = ["Updated", "Name"]
  .concat(OPTIONS.map(o => "Option " + o))
  .concat(DATES)
  .concat(["Ferrata", "Transport", "Sleep", "Budget", "Notes"]);

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse(e.postData.contents);
    const name = clean_(data.name, 60);
    if (!name) return json_({ ok: false, error: "name required" });
    const votes = data.votes || {};
    const dates = Array.isArray(data.dates) ? data.dates : [];
    const row = [new Date(), name]
      .concat(OPTIONS.map(o => VOTE_VALUES.indexOf(votes[o]) >= 0 ? votes[o] : ""))
      .concat(DATES.map(d => dates.indexOf(d) >= 0 ? "yes" : ""))
      .concat([
        clean_(data.ferrata, 20),
        clean_(data.transport, 20),
        clean_(data.sleep, 20),
        clean_(data.budget, 20),
        clean_(data.notes, 500)
      ]);
    const sheet = getSheet_();
    const existing = findRowByName_(sheet, name);
    if (existing) {
      sheet.getRange(existing, 1, 1, row.length).setValues([row]);
    } else {
      sheet.appendRow(row);
    }
    return json_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  const sheet = getSheet_();
  const values = sheet.getDataRange().getValues().slice(1);
  const result = { total: values.length, options: {}, dates: {} };
  OPTIONS.forEach((o, i) => {
    const counts = { yes: 0, maybe: 0, no: 0 };
    values.forEach(r => {
      const v = r[2 + i];
      if (counts.hasOwnProperty(v)) counts[v]++;
    });
    result.options[o] = counts;
  });
  DATES.forEach((d, i) => {
    result.dates[d] = values.filter(r => r[2 + OPTIONS.length + i] === "yes").length;
  });
  return json_(result);
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADER);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function findRowByName_(sheet, name) {
  const last = sheet.getLastRow();
  if (last < 2) return 0;
  const names = sheet.getRange(2, 2, last - 1, 1).getValues();
  const key = name.toLowerCase();
  for (let i = 0; i < names.length; i++) {
    if (String(names[i][0]).trim().toLowerCase() === key) return i + 2;
  }
  return 0;
}

function clean_(value, max) {
  let s = String(value == null ? "" : value).trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
