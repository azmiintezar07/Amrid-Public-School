/**
 * server/controllers/authController.js
 */
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import AdminAccount from '../models/AdminAccount.js';
import { ensureDatabaseConnected, getDatabaseStatus } from '../config/db.js';
import { getAdminAuthConfig, getEnvConfig } from '../config/env.js';
import { getCookieOptions } from '../middleware/authMiddleware.js';
import { rateLimitStore } from '../middleware/rateLimiter.js';
import { sendAdminCredentialsChangedEmail, sendAdminOtpEmail } from '../services/emailService.js';
import { isValidEmailFormat, sanitizeText } from '../utils/sanitize.js';

const OTP_EXPIRY_MS = 10 * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = 45 * 1000;
const MAX_OTP_ATTEMPTS = 5;

function getAuthorizedFallbackEmails() {
  const { smtp } = getEnvConfig();
  return Array.from(
    new Set(
      [smtp.adminEmail, smtp.user]
        .map((e) => String(e || '').trim().toLowerCase())
        .filter((e) => isValidEmailFormat(e))
    )
  );
}

async function resolveActiveAdminCredentials() {
  await ensureDatabaseConnected();
  const envCfg = getAdminAuthConfig();
  const fallbackEmails = getAuthorizedFallbackEmails();
  const dbStatus = getDatabaseStatus();

  if (dbStatus.isMongoConnected) {
    const account = await AdminAccount.findOne({ key: 'primary_admin' }).lean();
    if (account) {
      const accountEmail = String(account.email || '').trim().toLowerCase();
      return {
        source: 'database',
        account,
        username: account.username,
        passwordHash: account.passwordHash,
        jwtSecret: envCfg.jwtSecret,
        authorizedEmails: Array.from(new Set([accountEmail, ...fallbackEmails].filter(isValidEmailFormat))),
        primaryEmail: accountEmail || fallbackEmails[0] || ''
      };
    }
  }

  return {
    source: 'env',
    account: null,
    username: envCfg.username,
    passwordHash: envCfg.passwordHash,
    jwtSecret: envCfg.jwtSecret,
    authorizedEmails: fallbackEmails,
    primaryEmail: fallbackEmails[0] || ''
  };
}

export async function login(req, res) {
  try {
    const username = (req.body?.username || '').trim();
    const password = (req.body?.password || '').trim();

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Please provide both username and password.' });
    }

    const { username: validUsername, passwordHash, jwtSecret } = await resolveActiveAdminCredentials();
    if (!jwtSecret) {
      return res.status(500).json({ success: false, message: 'Server configuration error: JWT_SECRET not set.' });
    }

    if (username.toLowerCase() !== validUsername.toLowerCase()) {
      return res.status(401).json({ success: false, message: 'Invalid username or password.' });
    }

    const passValid = bcrypt.compareSync(password, passwordHash);
    if (!passValid) {
      return res.status(401).json({ success: false, message: 'Invalid username or password.' });
    }

    const forwarded = req.headers['x-forwarded-for'];
    const ip = (forwarded ? forwarded.split(',')[0].trim() : req.socket.remoteAddress) || 'unknown-ip';
    rateLimitStore.delete(ip);

    const token = jwt.sign({ username: validUsername }, jwtSecret, { expiresIn: '1d' });
    res.cookie('token', token, getCookieOptions(req));

    res.json({
      success: true,
      token,
      username: validUsername,
      message: 'Login successful.'
    });
  } catch (err) {
    console.error('[AUTH] Login error:', err.message);
    res.status(500).json({ success: false, message: 'Server error during login.' });
  }
}

export function logout(req, res) {
  res.clearCookie('token', getCookieOptions(req));
  res.json({ success: true, message: 'Logged out successfully.' });
}

export function checkSession(req, res) {
  res.json({ success: true, username: req.user.username });
}

export async function requestPasswordReset(req, res) {
  try {
    const inputEmail = sanitizeText(req.body?.email, 160).toLowerCase();
    if (!isValidEmailFormat(inputEmail)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }

    const resolved = await resolveActiveAdminCredentials();
    const dbStatus = getDatabaseStatus();
    if (!dbStatus.isMongoConnected) {
      return res.status(503).json({
        success: false,
        message: 'Database is temporarily unavailable. Please try again shortly.'
      });
    }

    if (resolved.authorizedEmails.length === 0) {
      return res.status(500).json({
        success: false,
        message: 'No administrator recovery email is configured on the server.'
      });
    }

    if (!resolved.authorizedEmails.includes(inputEmail)) {
      return res.status(403).json({
        success: false,
        message: 'This email does not match the registered administrator email.'
      });
    }

    if (
      resolved.account?.resetLastSentAt &&
      Date.now() - new Date(resolved.account.resetLastSentAt).getTime() < OTP_RESEND_COOLDOWN_MS
    ) {
      const waitSec = Math.ceil(
        (OTP_RESEND_COOLDOWN_MS - (Date.now() - new Date(resolved.account.resetLastSentAt).getTime())) / 1000
      );
      return res.status(429).json({
        success: false,
        message: `Please wait ${waitSec}s before requesting another verification code.`
      });
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    const resetOtpHash = bcrypt.hashSync(otp, 10);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + OTP_EXPIRY_MS);

    await AdminAccount.findOneAndUpdate(
      { key: 'primary_admin' },
      {
        $setOnInsert: {
          key: 'primary_admin',
          username: resolved.username,
          passwordHash: resolved.passwordHash
        },
        $set: {
          email: inputEmail,
          resetOtpHash,
          resetOtpExpiresAt: expiresAt,
          resetOtpAttempts: 0,
          resetLastSentAt: now
        }
      },
      { upsert: true, returnDocument: 'after' }
    );

    const emailResult = await sendAdminOtpEmail({
      to: inputEmail,
      otp,
      username: resolved.username,
      expiresInMinutes: 10
    });

    if (!emailResult.success) {
      return res.status(502).json({
        success: false,
        message: emailResult.error || 'Could not deliver verification email. Please check SMTP configuration.'
      });
    }

    res.json({
      success: true,
      expiresInMinutes: 10,
      message: `A 6-digit verification code has been sent to ${inputEmail}.`
    });
  } catch (err) {
    console.error('[AUTH] Password reset request error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to process password reset request.' });
  }
}

export async function verifyPasswordResetOtp(req, res) {
  try {
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const otp = sanitizeText(req.body?.otp, 12).replace(/\s+/g, '');

    if (!isValidEmailFormat(email)) {
      return res.status(400).json({ success: false, message: 'Valid registered email is required.' });
    }
    if (!/^[0-9]{6}$/.test(otp)) {
      return res.status(400).json({ success: false, message: 'Enter the 6-digit verification code.' });
    }

    const resolved = await resolveActiveAdminCredentials();
    if (!getDatabaseStatus().isMongoConnected) {
      return res.status(503).json({ success: false, message: 'Database is temporarily unavailable.' });
    }
    const account = await AdminAccount.findOne({ key: 'primary_admin' });

    if (!account || !account.resetOtpHash || !account.resetOtpExpiresAt || !resolved.authorizedEmails.includes(email)) {
      return res.status(400).json({ success: false, message: 'No active reset request found. Request a new code.' });
    }

    if (Date.now() > new Date(account.resetOtpExpiresAt).getTime()) {
      account.resetOtpHash = null;
      account.resetOtpExpiresAt = null;
      account.resetOtpAttempts = 0;
      await account.save();
      return res.status(400).json({ success: false, message: 'Verification code expired. Request a new code.' });
    }

    if ((account.resetOtpAttempts || 0) >= MAX_OTP_ATTEMPTS) {
      return res.status(429).json({
        success: false,
        message: 'Too many invalid attempts. Please request a new verification code.'
      });
    }

    const validOtp = bcrypt.compareSync(otp, account.resetOtpHash);
    if (!validOtp) {
      account.resetOtpAttempts = (account.resetOtpAttempts || 0) + 1;
      if (account.resetOtpAttempts >= MAX_OTP_ATTEMPTS) {
        account.resetOtpHash = null;
        account.resetOtpExpiresAt = null;
      }
      await account.save();
      const remaining = Math.max(0, MAX_OTP_ATTEMPTS - account.resetOtpAttempts);
      return res.status(401).json({
        success: false,
        message:
          remaining > 0
            ? `Incorrect code (${remaining} attempt${remaining === 1 ? '' : 's'} remaining).`
            : 'Code invalidated after too many wrong attempts. Request a new code.'
      });
    }

    if (!resolved.jwtSecret) {
      return res.status(500).json({ success: false, message: 'Server configuration error: JWT_SECRET not set.' });
    }

    const resetNonce = crypto.randomBytes(16).toString('hex');
    account.resetOtpHash = bcrypt.hashSync(resetNonce, 10);
    account.resetOtpExpiresAt = new Date(Date.now() + OTP_EXPIRY_MS);
    account.resetOtpAttempts = 0;
    await account.save();

    const resetToken = jwt.sign(
      { purpose: 'password_reset', email, nonce: resetNonce },
      resolved.jwtSecret,
      { expiresIn: '10m' }
    );

    res.json({
      success: true,
      resetToken,
      username: account.username || resolved.username,
      message: 'Code verified.'
    });
  } catch (err) {
    console.error('[AUTH] OTP verify error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to verify code.' });
  }
}

export async function resetPasswordWithOtp(req, res) {
  try {
    const resetToken = sanitizeText(req.body?.resetToken, 600);
    const emailInput = sanitizeText(req.body?.email, 160).toLowerCase();
    const otp = sanitizeText(req.body?.otp, 12).replace(/\s+/g, '');
    const newUsernameRaw = sanitizeText(req.body?.newUsername, 60);
    const newPassword = String(req.body?.newPassword || '').trim();

    if (newPassword.length < 8) {
      return res.status(400).json({ success: false, message: 'New password must be at least 8 characters long.' });
    }
    if (newUsernameRaw && newUsernameRaw.length < 3) {
      return res.status(400).json({ success: false, message: 'Username must be at least 3 characters long.' });
    }

    const resolved = await resolveActiveAdminCredentials();
    if (!getDatabaseStatus().isMongoConnected) {
      return res.status(503).json({ success: false, message: 'Database is temporarily unavailable.' });
    }
    const account = await AdminAccount.findOne({ key: 'primary_admin' });
    let verifiedEmail = '';

    if (resetToken) {
      if (!resolved.jwtSecret) {
        return res.status(500).json({ success: false, message: 'Server configuration error: JWT_SECRET not set.' });
      }
      let decoded;
      try {
        decoded = jwt.verify(resetToken, resolved.jwtSecret);
      } catch {
        return res.status(401).json({ success: false, message: 'Verification session expired. Please request a new code.' });
      }
      verifiedEmail = String(decoded?.email || '').toLowerCase();
      if (
        decoded?.purpose !== 'password_reset' ||
        !account ||
        !account.resetOtpHash ||
        !account.resetOtpExpiresAt ||
        Date.now() > new Date(account.resetOtpExpiresAt).getTime() ||
        !bcrypt.compareSync(String(decoded?.nonce || ''), account.resetOtpHash)
      ) {
        return res.status(401).json({ success: false, message: 'Verification session invalid or already used.' });
      }
    } else {
      if (!isValidEmailFormat(emailInput)) {
        return res.status(400).json({ success: false, message: 'Valid registered email is required.' });
      }
      if (!/^[0-9]{6}$/.test(otp)) {
        return res.status(400).json({ success: false, message: 'Please enter the 6-digit verification code.' });
      }
      if (!account || !account.resetOtpHash || !account.resetOtpExpiresAt || !resolved.authorizedEmails.includes(emailInput)) {
        return res.status(400).json({ success: false, message: 'No active reset request found. Request a new code.' });
      }
      if (Date.now() > new Date(account.resetOtpExpiresAt).getTime()) {
        account.resetOtpHash = null;
        account.resetOtpExpiresAt = null;
        account.resetOtpAttempts = 0;
        await account.save();
        return res.status(400).json({ success: false, message: 'Verification code expired. Please request a new code.' });
      }
      if ((account.resetOtpAttempts || 0) >= MAX_OTP_ATTEMPTS) {
        return res.status(429).json({
          success: false,
          message: 'Too many invalid attempts. Please request a new verification code.'
        });
      }
      if (!bcrypt.compareSync(otp, account.resetOtpHash)) {
        account.resetOtpAttempts = (account.resetOtpAttempts || 0) + 1;
        if (account.resetOtpAttempts >= MAX_OTP_ATTEMPTS) {
          account.resetOtpHash = null;
          account.resetOtpExpiresAt = null;
        }
        await account.save();
        const remaining = Math.max(0, MAX_OTP_ATTEMPTS - account.resetOtpAttempts);
        return res.status(401).json({
          success: false,
          message:
            remaining > 0
              ? `Invalid verification code (${remaining} attempt${remaining === 1 ? '' : 's'} remaining).`
              : 'Verification code invalidated after too many wrong attempts. Request a new code.'
        });
      }
      verifiedEmail = emailInput;
    }

    const nextUsername = newUsernameRaw || account.username || resolved.username;
    account.username = nextUsername;
    account.passwordHash = bcrypt.hashSync(newPassword, 10);
    account.email = verifiedEmail;
    account.resetOtpHash = null;
    account.resetOtpExpiresAt = null;
    account.resetOtpAttempts = 0;
    account.updatedBy = 'email-otp-reset';
    await account.save();

    await sendAdminCredentialsChangedEmail({
      to: verifiedEmail,
      username: nextUsername,
      updatedBy: 'Email OTP Password Reset'
    });

    const token = resolved.jwtSecret
      ? jwt.sign({ username: nextUsername }, resolved.jwtSecret, { expiresIn: '1d' })
      : null;
    if (token) {
      res.cookie('token', token, getCookieOptions(req));
    }

    res.json({
      success: true,
      token,
      username: nextUsername,
      email: verifiedEmail,
      message: 'Password updated successfully.'
    });
  } catch (err) {
    console.error('[AUTH] OTP reset verification error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to reset password.' });
  }
}

export async function getAdminCredentials(req, res) {
  try {
    const resolved = await resolveActiveAdminCredentials();
    res.json({
      success: true,
      username: resolved.username,
      email: resolved.primaryEmail,
      source: resolved.source,
      updatedAt: resolved.account?.updatedAt || null,
      updatedBy: resolved.account?.updatedBy || null
    });
  } catch (err) {
    console.error('[AUTH] Fetch credentials info error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to load admin security details.' });
  }
}

export async function updateAdminCredentials(req, res) {
  try {
    const currentPassword = String(req.body?.currentPassword || '').trim();
    const newUsernameRaw = sanitizeText(req.body?.newUsername, 60);
    const newPassword = String(req.body?.newPassword || '').trim();
    const recoveryEmailRaw = sanitizeText(req.body?.recoveryEmail, 160).toLowerCase();

    if (!currentPassword) {
      return res.status(400).json({ success: false, message: 'Current password is required to save changes.' });
    }

    const resolved = await resolveActiveAdminCredentials();
    if (!bcrypt.compareSync(currentPassword, resolved.passwordHash)) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }

    const dbStatus = getDatabaseStatus();
    if (!dbStatus.isMongoConnected) {
      return res.status(503).json({
        success: false,
        message: 'MongoDB is not connected. Cannot persist updated credentials.'
      });
    }

    if (newUsernameRaw && newUsernameRaw.length < 3) {
      return res.status(400).json({ success: false, message: 'Username must be at least 3 characters long.' });
    }
    if (newPassword && newPassword.length < 8) {
      return res.status(400).json({ success: false, message: 'New password must be at least 8 characters long.' });
    }
    if (recoveryEmailRaw && !isValidEmailFormat(recoveryEmailRaw)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid recovery email address.' });
    }

    const nextUsername = newUsernameRaw || resolved.username;
    const nextPasswordHash = newPassword ? bcrypt.hashSync(newPassword, 10) : resolved.passwordHash;
    const nextEmail = recoveryEmailRaw || resolved.primaryEmail;

    const updated = await AdminAccount.findOneAndUpdate(
      { key: 'primary_admin' },
      {
        $set: {
          key: 'primary_admin',
          username: nextUsername,
          passwordHash: nextPasswordHash,
          email: nextEmail,
          resetOtpHash: null,
          resetOtpExpiresAt: null,
          resetOtpAttempts: 0,
          updatedBy: req.user?.username || 'Admin'
        }
      },
      { upsert: true, returnDocument: 'after' }
    ).lean();

    if (nextEmail) {
      await sendAdminCredentialsChangedEmail({
        to: nextEmail,
        username: nextUsername,
        updatedBy: req.user?.username || 'Admin Dashboard'
      });
    }

    const token = resolved.jwtSecret
      ? jwt.sign({ username: nextUsername }, resolved.jwtSecret, { expiresIn: '1d' })
      : null;
    if (token) {
      res.cookie('token', token, getCookieOptions(req));
    }

    res.json({
      success: true,
      token,
      username: nextUsername,
      email: nextEmail,
      source: 'database',
      updatedAt: updated?.updatedAt || new Date().toISOString(),
      message: 'Admin credentials updated successfully.'
    });
  } catch (err) {
    console.error('[AUTH] Update credentials error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to update admin credentials.' });
  }
}
