/**
 * server/controllers/enquiryController.js
 */
import Enquiry from '../models/Enquiry.js';
import ContactMessage from '../models/ContactMessage.js';
import SiteContent from '../models/SiteContent.js';
import { getDatabaseStatus } from '../config/db.js';
import { sendEnquiryEmailNotification } from '../services/emailService.js';
import { isValidEmailFormat, sanitizeText } from '../utils/sanitize.js';

function normalizeChannelStatus(raw) {
  if (raw === 'sent' || raw === 'delivered') return 'sent';
  if (raw === 'pending' || raw === 'queued') return 'pending';
  return 'failed';
}

async function getDefaultAdminEmail() {
  try {
    const content = await SiteContent.findOne({ key: 'site_content' }).lean();
    return content?.contact_settings?.email || '';
  } catch {
    return '';
  }
}

export async function createEnquiry(req, res) {
  try {
    const dbStatus = getDatabaseStatus();
    if (!dbStatus.isMongoConnected) {
      return res.status(503).json({
        success: false,
        message: 'Database is temporarily unavailable. Please try again shortly.'
      });
    }

    const rawBody = req.body || {};
    const parentName = sanitizeText(rawBody.parentName, 120);
    const studentName = sanitizeText(rawBody.studentName, 120);
    const classApply = sanitizeText(rawBody.classApply, 40);
    const admissionType = sanitizeText(rawBody.admissionType, 50) || 'Day Scholar';
    const email = sanitizeText(rawBody.email, 160);
    const message = sanitizeText(rawBody.message, 1500);
    const rawPhone =
      typeof rawBody.phoneNumber === 'string' || typeof rawBody.phoneNumber === 'number'
        ? String(rawBody.phoneNumber)
        : '';

    if (!parentName || !studentName || !rawPhone || !classApply) {
      return res.status(400).json({ success: false, message: 'All required fields must be filled.' });
    }

    if (email && !isValidEmailFormat(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }

    const cleanPhone = rawPhone.replace(/[^0-9]/g, '');
    if (!/^[0-9]{10}$/.test(cleanPhone)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid 10-digit mobile number.' });
    }

    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const threeMinAgoIso = new Date(nowMs - 3 * 60 * 1000).toISOString();

    const duplicate = await Enquiry.findOne({
      phone: cleanPhone,
      date: { $gte: threeMinAgoIso }
    }).lean();

    if (
      duplicate &&
      String(duplicate.student_name).toLowerCase().trim() === studentName.toLowerCase()
    ) {
      return res.json({
        success: true,
        message: 'Your admission enquiry has already been received! Our admissions desk will contact you shortly.',
        duplicate_prevented: true
      });
    }

    const newEnquiryData = {
      id: `enq-${nowMs}`,
      parent_name: parentName,
      student_name: studentName,
      phone: cleanPhone,
      email,
      class_apply: classApply,
      admission_type: admissionType,
      message,
      status: 'new',
      date: nowIso,
      follow_up_date: null,
      notes: [],
      history: [
        {
          action: 'created',
          status: 'new',
          note: 'Enquiry submitted via website form',
          date: nowIso
        }
      ],
      notification_status: {
        timestamp: nowIso,
        email: {
          status: 'pending',
          provider: 'smtp',
          recipient: null,
          messageId: null,
          error: null,
          updatedAt: nowIso
        }
      },
      notification_history: []
    };

    const created = await Enquiry.create(newEnquiryData);
    const adminEmailFallback = await getDefaultAdminEmail();

    // Await Nodemailer alert before returning so serverless runtimes (Vercel) never kill SMTP mid-flight
    let emailReport;
    try {
      emailReport = await sendEnquiryEmailNotification(
        newEnquiryData,
        { adminEmail: adminEmailFallback },
        { sendParentAck: true }
      );
    } catch (err) {
      console.error('[ENQUIRY] Email notification error:', err.message);
      emailReport = {
        success: false,
        status: 'failed',
        provider: 'smtp',
        recipient: adminEmailFallback || 'unconfigured',
        messageId: null,
        errorCode: err?.code || 'SMTP_ERROR',
        error: err?.message || 'Failed to dispatch email notification.',
        updatedAt: new Date().toISOString()
      };
    }

    const attempt = {
      id: `ntf-email-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      channel: 'email',
      status: emailReport.status,
      provider: emailReport.provider,
      recipient: emailReport.recipient,
      messageId: emailReport.messageId || null,
      errorCode: emailReport.errorCode || null,
      error: emailReport.error || null,
      trigger: 'auto',
      by: 'system',
      timestamp: emailReport.updatedAt || new Date().toISOString()
    };

    await Enquiry.updateOne(
      { id: created.id },
      {
        $set: {
          'notification_status.timestamp': attempt.timestamp,
          'notification_status.email': emailReport
        },
        $push: {
          notification_history: { $each: [attempt], $position: 0 }
        }
      }
    );

    res.json({
      success: true,
      enquiryId: created.id,
      emailSent: Boolean(emailReport.success),
      emailStatus: emailReport.status,
      emailError: emailReport.error || null,
      message: 'Enquiry submitted successfully. Our admissions desk will contact you shortly.'
    });
  } catch (err) {
    console.error('[ENQUIRY] Error processing enquiry:', err.message);
    res.status(500).json({ success: false, message: 'Server error processing admission enquiry.' });
  }
}

export async function addEnquiryNote(req, res) {
  try {
    const { id, noteText, followUpDate, status } = req.body || {};
    if (!id) {
      return res.status(400).json({ success: false, message: 'Enquiry ID is required.' });
    }

    const enquiry = await Enquiry.findOne({ id });
    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found.' });
    }

    const now = new Date().toISOString();
    const adminUser = req.user?.username || 'Admin';

    if (typeof noteText === 'string' && noteText.trim()) {
      const cleanNote = sanitizeText(noteText, 1500);
      enquiry.notes.push({ text: cleanNote, author: adminUser, date: now });
      enquiry.history.push({ action: 'note_added', note: cleanNote, by: adminUser, date: now });
    }

    if (followUpDate !== undefined) {
      enquiry.follow_up_date = followUpDate;
      enquiry.history.push({ action: 'follow_up_date_set', date_set: followUpDate, by: adminUser, date: now });
    }

    if (status && enquiry.status !== status) {
      const oldStatus = enquiry.status;
      enquiry.status = status;
      enquiry.history.push({
        action: 'status_change',
        from: oldStatus,
        to: status,
        by: adminUser,
        date: now
      });
    }

    await enquiry.save();
    res.json({ success: true, message: 'Follow-up saved successfully.', enquiry });
  } catch (err) {
    console.error('[ENQUIRY] Error adding enquiry note:', err.message);
    res.status(500).json({ success: false, message: 'Error adding enquiry note.' });
  }
}

export async function getNotificationHistory(req, res) {
  try {
    const [enquiries, contactMessages] = await Promise.all([
      Enquiry.find({}).sort({ date: -1 }).lean(),
      ContactMessage.find({}).sort({ date: -1 }).lean()
    ]);

    const summary = {
      totalEnquiries: enquiries.length,
      totalMessages: contactMessages.length,
      email: { sent: 0, failed: 0, pending: 0 }
    };

    const history = [];

    for (const enq of enquiries) {
      const ns = enq.notification_status || {};
      const emailSt = normalizeChannelStatus(ns.email?.status);
      summary.email[emailSt]++;

      if (Array.isArray(enq.notification_history) && enq.notification_history.length > 0) {
        for (const att of enq.notification_history) {
          if (att.channel && att.channel !== 'email') continue;
          history.push({
            ...att,
            recordType: 'enquiry',
            channel: 'email',
            enquiryId: enq.id,
            studentName: enq.student_name,
            parentName: enq.parent_name,
            phone: enq.phone,
            classApply: enq.class_apply
          });
        }
      } else if (ns.email) {
        history.push({
          id: `legacy-email-${enq.id}`,
          recordType: 'enquiry',
          enquiryId: enq.id,
          studentName: enq.student_name,
          parentName: enq.parent_name,
          phone: enq.phone,
          classApply: enq.class_apply,
          channel: 'email',
          status: emailSt,
          provider: ns.email.provider || 'smtp',
          recipient: ns.email.recipient || null,
          error: ns.email.error || null,
          trigger: 'auto',
          by: 'system',
          timestamp: ns.email.updatedAt || ns.timestamp || enq.date
        });
      }
    }

    for (const msg of contactMessages) {
      const emailInfo = msg.notification_status?.email;
      if (!emailInfo) continue;
      const emailSt = normalizeChannelStatus(emailInfo.status);
      summary.email[emailSt]++;
      history.push({
        id: `contact-email-${msg.id}`,
        recordType: 'contact',
        contactId: msg.id,
        studentName: msg.name,
        classApply: msg.subject || 'Contact Message',
        phone: msg.phone || msg.email || '',
        channel: 'email',
        status: emailSt,
        provider: emailInfo.provider || 'smtp',
        recipient: emailInfo.recipient || null,
        error: emailInfo.error || null,
        trigger: 'auto',
        by: 'system',
        timestamp: emailInfo.updatedAt || msg.date
      });
    }

    history.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    res.json({ success: true, summary, history: history.slice(0, 100) });
  } catch (err) {
    console.error('[ENQUIRY] Error fetching notification history:', err.message);
    res.status(500).json({ success: false, message: 'Error fetching notification history.' });
  }
}

export async function retryNotification(req, res) {
  try {
    const enquiryId = req.params.id;
    const enquiry = await Enquiry.findOne({ id: enquiryId });
    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found.' });
    }

    const adminEmailFallback = await getDefaultAdminEmail();
    const adminUser = req.user?.username || 'Admin';

    const emailReport = await sendEnquiryEmailNotification(
      enquiry.toObject(),
      { adminEmail: adminEmailFallback },
      { sendParentAck: false }
    );

    const attempt = {
      id: `ntf-email-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      channel: 'email',
      status: emailReport.status,
      provider: emailReport.provider,
      recipient: emailReport.recipient,
      messageId: emailReport.messageId || null,
      errorCode: emailReport.errorCode || null,
      error: emailReport.error || null,
      trigger: 'manual_retry',
      by: adminUser,
      timestamp: emailReport.updatedAt || new Date().toISOString()
    };

    enquiry.notification_status = {
      ...(enquiry.notification_status || {}),
      timestamp: attempt.timestamp,
      email: emailReport
    };
    enquiry.notification_history = [attempt, ...(enquiry.notification_history || [])];
    enquiry.history.push({
      action: 'notification_retry',
      note: `Retried email notification (Status: ${emailReport.status})`,
      by: adminUser,
      date: new Date().toISOString()
    });
    enquiry.markModified('notification_status');
    enquiry.markModified('notification_history');

    await enquiry.save();

    res.json({
      success: true,
      message: 'Email notification retry completed.',
      enquiry,
      report: { email: emailReport }
    });
  } catch (err) {
    console.error('[ENQUIRY] Error retrying notification:', err.message);
    res.status(500).json({ success: false, message: 'Error retrying notification.' });
  }
}
