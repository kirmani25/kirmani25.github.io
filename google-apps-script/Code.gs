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
  const success = !isError;
  const payload = JSON.stringify({
    type: 'portfolio-contact-result',
    success: success,
    title: title,
    message: message
  });
  const html = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + safeTitle + ' | Shah ZAK.</title></head><body>' +
    '<script>window.parent.postMessage(' + payload + ', "*");</script>' +
    '<p>' + safeMessage + '</p></body></html>';
  return HtmlService.createHtmlOutput(html).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function escapeHtml_(value) {
  return String(value).replace(/[&<>"']/g, function(c) {
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
}
