/**
 * server/services/emailService.js
 * Nodemailer SMTP notification service for Admission Enquiries & Contact Messages
 */
import { createMailerTransport, getMailerConfig } from '../config/mailer.js';
import { escapeHtml, formatClassLabel, formatTimestampIST, isValidEmailFormat } from '../utils/sanitize.js';

function buildEnquiryEmailPayload(enquiry) {
  const timeFormatted = formatTimestampIST(enquiry.date);
  const classLabel = formatClassLabel(enquiry.class_apply);
  const enrollmentType = enquiry.admission_type || 'Day Scholar';
  const parentMsg = enquiry.message ? enquiry.message : 'No additional message provided.';

  const subject = `New Admission Enquiry – ${enquiry.student_name} (${classLabel}) | AMRID PUBLIC SCHOOL`;

  const text = [
    'AMRID PUBLIC SCHOOL - New Admission Enquiry',
    '===========================================',
    `Parent Name: ${enquiry.parent_name}`,
    `Student Name: ${enquiry.student_name}`,
    `Mobile Number: ${enquiry.phone}`,
    `Class Applying For: ${classLabel}`,
    `Enrollment Type: ${enrollmentType}`,
    enquiry.email ? `Parent Email: ${enquiry.email}` : null,
    `Parent Message: ${parentMsg}`,
    `Enquiry Date & Time: ${timeFormatted}`,
    '',
    'Please log in to the Admin Dashboard to review and follow up.'
  ]
    .filter(Boolean)
    .join('\n');

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0; padding:0; background-color:#f4f6f9; font-family:'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#10243a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f4f6f9; padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px; width:100%; background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 4px 18px rgba(7,24,39,0.08); border:1px solid #e2e8f0;">
          <tr>
            <td style="background:linear-gradient(135deg, #071827 0%, #10243a 100%); padding:28px 32px; text-align:left; border-bottom:4px solid #e8bd68;">
              <div style="font-size:12px; font-weight:700; letter-spacing:1.4px; text-transform:uppercase; color:#e8bd68; margin-bottom:6px;">Admissions Desk Alert</div>
              <h1 style="margin:0; font-size:22px; font-weight:700; color:#ffffff;">AMRID PUBLIC SCHOOL</h1>
              <p style="margin:6px 0 0; font-size:13px; color:#cbd5e1;">Fatma Nagar, Mandel, Baisi, Purnia, Bihar &bull; Nursery to Class VIII</p>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px;">
              <p style="margin:0 0 18px; font-size:15px; line-height:1.6; color:#334155;">
                A new online admission enquiry has been submitted on the school website and saved to MongoDB.
              </p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse; margin-bottom:22px; border:1px solid #e2e8f0;">
                <tr>
                  <td style="padding:12px 16px; background:#f8fafc; font-size:13px; font-weight:600; color:#475569; width:38%; border-bottom:1px solid #e2e8f0;">Parent Name</td>
                  <td style="padding:12px 16px; font-size:14px; font-weight:600; color:#0f172a; border-bottom:1px solid #e2e8f0;">${escapeHtml(enquiry.parent_name)}</td>
                </tr>
                <tr>
                  <td style="padding:12px 16px; background:#f8fafc; font-size:13px; font-weight:600; color:#475569; border-bottom:1px solid #e2e8f0;">Student Name</td>
                  <td style="padding:12px 16px; font-size:14px; font-weight:600; color:#0f172a; border-bottom:1px solid #e2e8f0;">${escapeHtml(enquiry.student_name)}</td>
                </tr>
                <tr>
                  <td style="padding:12px 16px; background:#f8fafc; font-size:13px; font-weight:600; color:#475569; border-bottom:1px solid #e2e8f0;">Mobile Number</td>
                  <td style="padding:12px 16px; font-size:14px; font-weight:600; color:#0369a1; border-bottom:1px solid #e2e8f0;">
                    <a href="tel:${escapeHtml(enquiry.phone)}" style="color:#0369a1; text-decoration:none;">${escapeHtml(enquiry.phone)}</a>
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 16px; background:#f8fafc; font-size:13px; font-weight:600; color:#475569; border-bottom:1px solid #e2e8f0;">Class Applying For</td>
                  <td style="padding:12px 16px; font-size:14px; font-weight:600; color:#0f172a; border-bottom:1px solid #e2e8f0;">${escapeHtml(classLabel)} (${escapeHtml(enrollmentType)})</td>
                </tr>
                ${enquiry.email ? `
                <tr>
                  <td style="padding:12px 16px; background:#f8fafc; font-size:13px; font-weight:600; color:#475569; border-bottom:1px solid #e2e8f0;">Parent Email</td>
                  <td style="padding:12px 16px; font-size:14px; color:#0f172a; border-bottom:1px solid #e2e8f0;">${escapeHtml(enquiry.email)}</td>
                </tr>` : ''}
                <tr>
                  <td style="padding:12px 16px; background:#f8fafc; font-size:13px; font-weight:600; color:#475569; border-bottom:1px solid #e2e8f0;">Parent Message</td>
                  <td style="padding:12px 16px; font-size:14px; color:#334155; line-height:1.5; border-bottom:1px solid #e2e8f0;">${escapeHtml(parentMsg)}</td>
                </tr>
                <tr>
                  <td style="padding:12px 16px; background:#f8fafc; font-size:13px; font-weight:600; color:#475569;">Enquiry Date &amp; Time</td>
                  <td style="padding:12px 16px; font-size:13px; color:#475569;">${escapeHtml(timeFormatted)}</td>
                </tr>
              </table>
              <div style="background:#fffbeb; border-left:4px solid #e8bd68; padding:12px 16px; border-radius:4px; font-size:13px; color:#78350f;">
                Please review this enquiry in the <strong>AMRID PUBLIC SCHOOL Admin Dashboard</strong> and follow up promptly.
              </div>
            </td>
          </tr>
          <tr>
            <td style="background:#f8fafc; padding:16px 32px; border-top:1px solid #e2e8f0; font-size:12px; color:#64748b; text-align:center;">
              Automated Admission Notification &bull; AMRID PUBLIC SCHOOL &bull; Enquiry ID: ${escapeHtml(enquiry.id)}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, text, html };
}

function buildContactEmailPayload(msg) {
  const timeFormatted = formatTimestampIST(msg.date);
  const subject = `New Website Contact Message: ${msg.subject || 'General Inquiry'} | AMRID PUBLIC SCHOOL`;

  const text = [
    'AMRID PUBLIC SCHOOL - New Contact Message',
    '=========================================',
    `Sender Name: ${msg.name}`,
    msg.email ? `Email: ${msg.email}` : null,
    msg.phone ? `Phone: ${msg.phone}` : null,
    `Subject: ${msg.subject || 'General Inquiry'}`,
    `Message: ${msg.message}`,
    `Received At: ${timeFormatted}`
  ]
    .filter(Boolean)
    .join('\n');

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0; padding:0; background-color:#f4f6f9; font-family:'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#10243a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f4f6f9; padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px; width:100%; background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 4px 18px rgba(7,24,39,0.08); border:1px solid #e2e8f0;">
          <tr>
            <td style="background:linear-gradient(135deg, #071827 0%, #10243a 100%); padding:24px 32px; border-bottom:4px solid #e8bd68;">
              <div style="font-size:12px; font-weight:700; letter-spacing:1.4px; text-transform:uppercase; color:#e8bd68; margin-bottom:4px;">Website Contact Message</div>
              <h1 style="margin:0; font-size:20px; font-weight:700; color:#ffffff;">AMRID PUBLIC SCHOOL</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse; border:1px solid #e2e8f0;">
                <tr>
                  <td style="padding:10px 14px; background:#f8fafc; font-size:13px; font-weight:600; color:#475569; width:34%; border-bottom:1px solid #e2e8f0;">Name</td>
                  <td style="padding:10px 14px; font-size:14px; font-weight:600; color:#0f172a; border-bottom:1px solid #e2e8f0;">${escapeHtml(msg.name)}</td>
                </tr>
                ${msg.email ? `<tr><td style="padding:10px 14px; background:#f8fafc; font-size:13px; font-weight:600; color:#475569; border-bottom:1px solid #e2e8f0;">Email</td><td style="padding:10px 14px; font-size:14px; color:#0f172a; border-bottom:1px solid #e2e8f0;">${escapeHtml(msg.email)}</td></tr>` : ''}
                ${msg.phone ? `<tr><td style="padding:10px 14px; background:#f8fafc; font-size:13px; font-weight:600; color:#475569; border-bottom:1px solid #e2e8f0;">Phone</td><td style="padding:10px 14px; font-size:14px; color:#0369a1; border-bottom:1px solid #e2e8f0;">${escapeHtml(msg.phone)}</td></tr>` : ''}
                <tr>
                  <td style="padding:10px 14px; background:#f8fafc; font-size:13px; font-weight:600; color:#475569; border-bottom:1px solid #e2e8f0;">Subject</td>
                  <td style="padding:10px 14px; font-size:14px; color:#0f172a; border-bottom:1px solid #e2e8f0;">${escapeHtml(msg.subject || 'General Inquiry')}</td>
                </tr>
                <tr>
                  <td style="padding:10px 14px; background:#f8fafc; font-size:13px; font-weight:600; color:#475569; border-bottom:1px solid #e2e8f0;">Message</td>
                  <td style="padding:10px 14px; font-size:14px; color:#334155; line-height:1.5; border-bottom:1px solid #e2e8f0;">${escapeHtml(msg.message)}</td>
                </tr>
                <tr>
                  <td style="padding:10px 14px; background:#f8fafc; font-size:13px; font-weight:600; color:#475569;">Received At</td>
                  <td style="padding:10px 14px; font-size:13px; color:#475569;">${escapeHtml(timeFormatted)}</td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, text, html };
}

export async function sendEnquiryEmailNotification(enquiry, defaultContacts = {}, options = {}) {
  const now = new Date().toISOString();
  const cfg = getMailerConfig();
  const recipient = (cfg.adminEmail || defaultContacts.adminEmail || cfg.user || '').trim();

  if (!cfg.isConfigured) {
    return {
      success: false,
      status: 'failed',
      provider: 'smtp',
      recipient: recipient || 'unconfigured',
      messageId: null,
      errorCode: 'MISSING_CREDENTIALS',
      error: 'SMTP credentials not configured (SMTP_HOST, SMTP_USER, SMTP_PASS).',
      updatedAt: now
    };
  }

  if (!isValidEmailFormat(recipient)) {
    return {
      success: false,
      status: 'failed',
      provider: 'smtp',
      recipient: recipient || 'unconfigured',
      messageId: null,
      errorCode: 'INVALID_RECIPIENT',
      error: 'Valid ADMIN_EMAIL recipient is not configured.',
      updatedAt: now
    };
  }

  const transporter = createMailerTransport();
  const { subject, text, html } = buildEnquiryEmailPayload(enquiry);

  try {
    const info = await transporter.sendMail({
      from: cfg.fromAddress,
      to: recipient,
      replyTo: isValidEmailFormat(enquiry.email) ? enquiry.email : undefined,
      subject,
      text,
      html
    });

    if (Array.isArray(info?.rejected) && info.rejected.length > 0 && (!info.accepted || info.accepted.length === 0)) {
      throw new Error(`SMTP server rejected recipient: ${info.rejected.join(', ')}`);
    }

    // Optional parent acknowledgement if email was provided during initial submission (awaited for serverless)
    if (options.sendParentAck !== false && isValidEmailFormat(enquiry.email)) {
      const classLabel = formatClassLabel(enquiry.class_apply);
      try {
        await transporter.sendMail({
          from: cfg.fromAddress,
          to: enquiry.email,
          subject: 'Admission Enquiry Received – AMRID PUBLIC SCHOOL',
          text: `Dear ${enquiry.parent_name},\n\nThank you for submitting an admission enquiry for ${enquiry.student_name} (${classLabel}) at AMRID PUBLIC SCHOOL, Fatma Nagar, Mandel, Baisi, Purnia.\n\nOur admissions desk has received your request (Reference ID: ${enquiry.id}) and will contact you shortly.\n\nWarm regards,\nAMRID PUBLIC SCHOOL Admissions Desk`
        });
      } catch (ackErr) {
        console.warn('[NOTIFY-EMAIL] Parent ack skipped:', ackErr.message);
      }
    }

    return {
      success: true,
      status: 'sent',
      provider: 'smtp',
      recipient,
      messageId: info?.messageId || null,
      errorCode: null,
      error: null,
      updatedAt: new Date().toISOString()
    };
  } catch (err) {
    const isTimeout = err?.code === 'ETIMEDOUT' || err?.code === 'ESOCKETTIMEDOUT';
    console.error('[NOTIFY-EMAIL] Failed to send enquiry email:', err.message);
    return {
      success: false,
      status: 'failed',
      provider: 'smtp',
      recipient,
      messageId: null,
      errorCode: isTimeout ? 'TIMEOUT' : err?.code || 'SMTP_ERROR',
      error: err?.message || 'SMTP server unavailable.',
      updatedAt: new Date().toISOString()
    };
  }
}

export async function sendContactEmailNotification(msg, defaultContacts = {}) {
  const now = new Date().toISOString();
  const cfg = getMailerConfig();
  const recipient = (cfg.adminEmail || defaultContacts.adminEmail || cfg.user || '').trim();

  if (!cfg.isConfigured || !isValidEmailFormat(recipient)) {
    return {
      success: false,
      status: 'failed',
      provider: 'smtp',
      recipient: recipient || 'unconfigured',
      error: 'SMTP or ADMIN_EMAIL not configured.',
      updatedAt: now
    };
  }

  const transporter = createMailerTransport();
  const { subject, text, html } = buildContactEmailPayload(msg);

  try {
    const info = await transporter.sendMail({
      from: cfg.fromAddress,
      to: recipient,
      replyTo: isValidEmailFormat(msg.email) ? msg.email : undefined,
      subject,
      text,
      html
    });
    if (Array.isArray(info?.rejected) && info.rejected.length > 0 && (!info.accepted || info.accepted.length === 0)) {
      throw new Error(`SMTP server rejected recipient: ${info.rejected.join(', ')}`);
    }
    return {
      success: true,
      status: 'sent',
      provider: 'smtp',
      recipient,
      messageId: info?.messageId || null,
      updatedAt: new Date().toISOString()
    };
  } catch (err) {
    console.error('[NOTIFY-EMAIL] Failed to send contact email:', err.message);
    return {
      success: false,
      status: 'failed',
      provider: 'smtp',
      recipient,
      error: err?.message || 'SMTP server unavailable.',
      updatedAt: new Date().toISOString()
    };
  }
}

export async function sendAdminOtpEmail({ to, otp, username = 'Admin', expiresInMinutes = 10 }) {
  const cfg = getMailerConfig();
  const recipient = String(to || '').trim();

  if (!cfg.isConfigured) {
    return {
      success: false,
      error: 'Email service (SMTP) is not configured on the server.'
    };
  }
  if (!isValidEmailFormat(recipient)) {
    return {
      success: false,
      error: 'Valid recovery email address is not configured.'
    };
  }

  const timeFormatted = formatTimestampIST(new Date().toISOString());
  const transporter = createMailerTransport();
  const subject = `Admin Password Reset Code (${otp}) | AMRID PUBLIC SCHOOL`;
  const text = [
    'AMRID PUBLIC SCHOOL — Admin Account Verification',
    '================================================',
    `Hello ${username},`,
    '',
    `Your 6-digit password reset verification code is: ${otp}`,
    `This code expires in ${expiresInMinutes} minutes.`,
    '',
    `Requested at: ${timeFormatted}`,
    'If you did not request this reset, please ignore this email and review your admin password.'
  ].join('\n');

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#f4f6f9;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#10243a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:24px 12px;background:#f4f6f9;">
    <tr>
      <td align="center">
        <table role="presentation" width="540" cellspacing="0" cellpadding="0" style="max-width:540px;width:100%;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 4px 18px rgba(7,24,39,0.08);">
          <tr>
            <td style="background:linear-gradient(135deg,#071827 0%,#10243a 100%);padding:24px 28px;border-bottom:4px solid #e8bd68;">
              <div style="font-size:11px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#e8bd68;margin-bottom:4px;">Security Verification</div>
              <h1 style="margin:0;font-size:20px;font-weight:700;color:#ffffff;">AMRID PUBLIC SCHOOL Admin</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <p style="margin:0 0 14px;font-size:15px;color:#334155;">Hello <strong>${escapeHtml(username)}</strong>,</p>
              <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#475569;">
                Use the verification code below to reset your AMRID PUBLIC SCHOOL Admin Portal password and credentials:
              </p>
              <div style="margin:20px 0;padding:18px;background:#071827;border:2px solid #e8bd68;border-radius:12px;text-align:center;">
                <div style="font-size:32px;font-weight:800;letter-spacing:8px;color:#e8bd68;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">${escapeHtml(otp)}</div>
              </div>
              <p style="margin:0 0 12px;font-size:13px;color:#64748b;">
                This code expires in <strong>${expiresInMinutes} minutes</strong>. Requested at ${escapeHtml(timeFormatted)}.
              </p>
              <p style="margin:0;font-size:12px;color:#94a3b8;">
                If you did not request a password reset, you can safely ignore this message.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  try {
    const info = await transporter.sendMail({
      from: cfg.fromAddress,
      to: recipient,
      subject,
      text,
      html
    });
    if (Array.isArray(info?.rejected) && info.rejected.length > 0 && (!info.accepted || info.accepted.length === 0)) {
      throw new Error(`SMTP rejected recipient: ${info.rejected.join(', ')}`);
    }
    return { success: true, recipient, messageId: info?.messageId || null };
  } catch (err) {
    console.error('[AUTH-EMAIL] Failed to send admin OTP email:', err.message);
    return { success: false, error: err?.message || 'Failed to send verification email.' };
  }
}

export async function sendAdminCredentialsChangedEmail({ to, username, updatedBy = 'Admin' }) {
  const cfg = getMailerConfig();
  const recipient = String(to || '').trim();
  if (!cfg.isConfigured || !isValidEmailFormat(recipient)) return { success: false };

  const timeFormatted = formatTimestampIST(new Date().toISOString());
  const transporter = createMailerTransport();
  try {
    await transporter.sendMail({
      from: cfg.fromAddress,
      to: recipient,
      subject: 'Security Alert: Admin Credentials Updated | AMRID PUBLIC SCHOOL',
      text: `Hello ${username},\n\nYour AMRID PUBLIC SCHOOL Admin Portal credentials were updated (${timeFormatted}) by ${updatedBy}.\n\nActive Username: ${username}\nRecovery Email: ${recipient}\n\nIf you did not authorize this change, please reset your password immediately.`
    });
    return { success: true };
  } catch (err) {
    console.warn('[AUTH-EMAIL] Credentials alert skipped:', err.message);
    return { success: false };
  }
}
