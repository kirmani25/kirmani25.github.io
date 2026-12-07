/**
 * Shah ZAK. portfolio contact handler
 * Deploy as a Web App:
 *   Execute as: Me
 *   Who has access: Anyone
 *
 * The public contact form posts URL-encoded fields to this endpoint.
 */
const RECIPIENT = 'kirmanizubair@gmail.com';
const SITE_URL = 'https://kirmani25.github.io/contact.html';

function doPost(e) {
  const p = (e && e.parameter) ? e.parameter : {};

  // Honeypot: silently accept bot submissions without sending mail.
  if (p.website) {
    return page_('Thanks', 'Your message has been received.');
  }

  const name = clean_(p.name, 120);
  const email = clean_(p.email, 254);
  const company = clean_(p.company, 160);
  const enquiry = clean_(p.enquiry_type, 120);
  const message = clean_(p.message, 5000);

  if (!name || !email || !message || !/^\S+@\S+\.\S+$/.test(email)) {
    return page_('Please check your details', 'Some required details appear to be missing or invalid. Please return to the contact page and try again.', true);
  }

  // Basic per-email cooldown to reduce accidental repeat submissions.
  const cache = CacheService.getScriptCache();
  const key = 'contact_' + Utilities.base64EncodeWebSafe(email.toLowerCase());
  if (cache.get(key)) {
    return page_('Message already received', 'A message from this email address was submitted recently. Please wait a minute before trying again.', true);
  }

  const subject = 'Portfolio enquiry: ' + (enquiry || 'General enquiry');
  const body = [
    'New message from your Shah ZAK. portfolio',
    '',
    'Name: ' + name,
    'Email: ' + email,
    'Company: ' + (company || 'Not provided'),
    'Enquiry: ' + (enquiry || 'Not specified'),
    '',
    'Message:',
    message
  ].join('\n');

  try {
    MailApp.sendEmail({
      to: RECIPIENT,
      replyTo: email,
      subject: subject,
      body: body,
      name: 'Shah ZAK. Portfolio Contact Form'
    });
    cache.put(key, '1', 60);
    return page_('Message sent', 'Thank you for getting in touch. Your message has been sent successfully. I will respond as soon as possible.');
  } catch (err) {
    console.error(err);
    return page_('Unable to send right now', 'Something went wrong while sending your message. Please try again later or contact me through LinkedIn.', true);
  }
}

function clean_(value, maxLength) {
  return String(value || '').replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLength);
}

function page_(title, message, isError) {
  const safeTitle = escapeHtml_(title);
  const safeMessage = escapeHtml_(message);
  const color = isError ? '#fca5a5' : '#70e1c1';
  const html = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + safeTitle + ' | Shah ZAK.</title><style>' +
    'body{margin:0;background:#0b1020;color:#f4f7ff;font:16px/1.6 system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;padding:24px;box-sizing:border-box}' +
    'main{max-width:560px;background:#121a2d;border:1px solid #26334d;border-radius:16px;padding:32px}' +
    'h1{color:' + color + ';margin-top:0}p{color:#aab5ca}.btn{display:inline-block;margin-top:16px;padding:11px 18px;background:#70e1c1;color:#07151a;text-decoration:none;border-radius:8px;font-weight:700}' +
    '</style></head><body><main><h1>' + safeTitle + '</h1><p>' + safeMessage + '</p><a class="btn" href="' + SITE_URL + '">Return to portfolio</a></main></body></html>';
  return HtmlService.createHtmlOutput(html).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function escapeHtml_(value) {
  return String(value).replace(/[&<>"']/g, function(c) {
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
}
