/**
 * server/controllers/contactController.js
 */
import ContactMessage from '../models/ContactMessage.js';
import SiteContent from '../models/SiteContent.js';
import { getDatabaseStatus } from '../config/db.js';
import { sendContactEmailNotification } from '../services/emailService.js';
import { isValidEmailFormat, sanitizeText } from '../utils/sanitize.js';

export async function createContactMessage(req, res) {
  try {
    const dbStatus = getDatabaseStatus();
    if (!dbStatus.isMongoConnected) {
      return res.status(503).json({
        success: false,
        message: 'Database is temporarily unavailable. Please try again shortly.'
      });
    }

    const rawBody = req.body || {};
    const name = sanitizeText(rawBody.name, 120);
    const email = sanitizeText(rawBody.email, 160);
    const phone = sanitizeText(rawBody.phone, 25);
    const subject = sanitizeText(rawBody.subject, 200) || 'General Inquiry';
    const message = sanitizeText(rawBody.message, 2000);

    if (!name || !message) {
      return res.status(400).json({ success: false, message: 'Name and message are required.' });
    }

    if (email && !isValidEmailFormat(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }

    const nowMs = Date.now();
    const twoMinAgoIso = new Date(nowMs - 2 * 60 * 1000).toISOString();

    const recentMessages = await ContactMessage.find({ date: { $gte: twoMinAgoIso } }).lean();
    const isDuplicate = recentMessages.some(
      (m) => String(m.name).toLowerCase().trim() === name.toLowerCase() && m.message === message
    );

    if (isDuplicate) {
      return res.json({
        success: true,
        message: 'Your message has already been received! We will respond shortly.',
        duplicate_prevented: true
      });
    }

    const msgData = {
      id: `msg-${nowMs}`,
      name,
      email,
      phone,
      subject,
      message,
      is_read: false,
      status: 'new',
      date: new Date(nowMs).toISOString()
    };

    const created = await ContactMessage.create(msgData);

    // Send Nodemailer email notification asynchronously
    SiteContent.findOne({ key: 'site_content' })
      .lean()
      .then((content) => sendContactEmailNotification(msgData, { adminEmail: content?.contact_settings?.email }))
      .then((emailReport) =>
        ContactMessage.updateOne({ id: created.id }, { $set: { notification_status: { email: emailReport } } })
      )
      .catch((err) => console.error('[CONTACT] Email notification error:', err.message));

    res.json({ success: true, message: 'Message sent successfully.' });
  } catch (err) {
    console.error('[CONTACT] Error processing contact message:', err.message);
    res.status(500).json({ success: false, message: 'Server error processing message.' });
  }
}
