/**
 * server/config/mailer.js
 * Nodemailer SMTP transporter factory
 */
import nodemailer from 'nodemailer';
import { getEnvConfig } from './env.js';

const REQUEST_TIMEOUT_MS = 8000;

export function getMailerConfig() {
  const { smtp } = getEnvConfig();
  const fromAddress = smtp.from || (smtp.user ? `"AMRID PUBLIC SCHOOL" <${smtp.user}>` : '');
  return {
    ...smtp,
    fromAddress,
    isConfigured: Boolean(smtp.host && smtp.user && smtp.pass)
  };
}

export function createMailerTransport() {
  const cfg = getMailerConfig();
  if (!cfg.isConfigured) {
    return null;
  }

  return nodemailer.createTransport({
    host: cfg.host,
    port: Number.isFinite(cfg.port) && cfg.port > 0 ? cfg.port : 587,
    secure: cfg.secure,
    auth: {
      user: cfg.user,
      pass: cfg.pass
    },
    connectionTimeout: REQUEST_TIMEOUT_MS,
    greetingTimeout: REQUEST_TIMEOUT_MS,
    socketTimeout: REQUEST_TIMEOUT_MS + 4000,
    tls: {
      rejectUnauthorized: true
    }
  });
}
