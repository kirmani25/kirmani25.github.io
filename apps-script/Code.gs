const SPREADSHEET_ID = '1WWZZkKMM63ZU_XPrsVJzDE615JQyB7DhSB_mAwGdYmo';
const SHEET_NAME = 'Feedback';
const HEADERS = ['Timestamp','Client Name','Email (Private)','Service Type','Company','Company Website','Rating / 10','Comments','Publish Consent','Status','Admin Notes'];

function setupFeedbackSheet() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sh.setFrozenRows(1);
    sh.getRange('J2:J').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Pending','Approved','Rejected'], true).setAllowInvalid(false).build());
    sh.setColumnWidth(8, 360);
    sh.setColumnWidth(11, 240);
  }
  return 'Feedback sheet is ready.';
}

function doPost(e) {
  try {
    const p = e && e.parameter ? e.parameter : {};
    if (String(p.website || '').trim()) return result(true);
    const name = clean(p.client_name, 100);
    const email = clean(p.email, 160);
    const service = clean(p.service_type, 100);
    const company = clean(p.company, 140);
    const companyWebsite = cleanUrl(p.company_website);
    const rating = Number(p.rating);
    const comments = clean(p.comments, 2000);
    const consent = String(p.publish_consent || '') === 'yes';
    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !service ||
        !Number.isInteger(rating) || rating < 1 || rating > 10 || comments.length < 10 || !consent) {
      return result(false, 'Please complete all required fields and confirm publication permission.');
    }
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sh = ss.getSheetByName(SHEET_NAME);
    if (!sh) { setupFeedbackSheet(); sh = ss.getSheetByName(SHEET_NAME); }
    sh.appendRow([new Date(), name, email, service, company, companyWebsite, rating, comments, 'Yes', 'Pending', '']);
    return result(true);
  } catch (err) {
    console.error(err);
    return result(false, 'Unable to save feedback right now. Please try again later.');
  }
}

function doGet(e) {
  const callback = String(e && e.parameter && e.parameter.callback || '');
  if (!/^[$A-Z_][0-9A-Z_$]*$/i.test(callback)) return ContentService.createTextOutput('Invalid callback');
  try {
    const sh = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
    const reviews = [];
    if (sh && sh.getLastRow() > 1) {
      sh.getRange(2, 1, sh.getLastRow() - 1, HEADERS.length).getValues().forEach(row => {
        if (String(row[9]).toLowerCase().trim() !== 'approved' || String(row[8]).toLowerCase().trim() !== 'yes') return;
        reviews.push({
          name: clean(row[1], 100),
          service: clean(row[3], 100),
          company: clean(row[4], 140),
          rating: Number(row[6]),
          comments: clean(row[7], 2000)
        });
      });
    }
    return ContentService.createTextOutput(callback + '(' + JSON.stringify({reviews: reviews}) + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  } catch (err) {
    console.error(err);
    return ContentService.createTextOutput(callback + '({reviews:[]});').setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
}

function clean(value, max) {
  return String(value || '').replace(/[<>\u0000-\u001F]/g, '').trim().slice(0, max);
}
function cleanUrl(value) {
  const url = clean(value, 300);
  return /^https?:\/\//i.test(url) ? url : '';
}
function result(success, message) {
  const payload = JSON.stringify({
    type: 'portfolio-feedback-result',
    success: success,
    message: message || (success ? 'Thank you. Your feedback is received and pending review.' : 'Please check your details and try again.')
  });
  const html = '<!doctype html><html><body><script>parent.postMessage(' + payload + ', "*");</script>Submission received.</body></html>';
  return HtmlService.createHtmlOutput(html).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
