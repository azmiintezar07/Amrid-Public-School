/**
 * backend/src/config/env.js
 * Centralized environment configuration for AMRID PUBLIC SCHOOL
 */
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import tls from 'tls';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ENV_PATH = path.resolve(__dirname, '../../.env');

// Ensure macOS system root certificates are trusted when running Node 24/26+
if (
  process.platform === 'darwin' &&
  typeof tls.setDefaultCACertificates === 'function' &&
  fs.existsSync('/etc/ssl/cert.pem')
) {
  try {
    const pem = fs.readFileSync('/etc/ssl/cert.pem', 'utf8');
    const certs = pem.match(/-----BEGIN CERTIFICATE-----[\s\S]*?-----END CERTIFICATE-----/g);
    if (certs && certs.length > 0) {
      tls.setDefaultCACertificates([...tls.rootCertificates, ...certs]);
    }
  } catch {}
}

if (fs.existsSync(BACKEND_ENV_PATH)) {
  dotenv.config({ path: BACKEND_ENV_PATH, quiet: true });
}

export function getEnvConfig() {
  const isProd = process.env.NODE_ENV === 'production';
  const port = Number(process.env.PORT) || 8000;

  const rawOrigins = [
    process.env.FRONTEND_URL || '',
    process.env.RENDER_EXTERNAL_URL || '',
    process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` : '',
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '',
    process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '',
    'https://amrid-public-school.pages.dev'
  ].join(',');

  const allowedOrigins = Array.from(
    new Set(
      rawOrigins
        .split(',')
        .map((u) => u.trim().replace(/\/$/, ''))
        .filter(Boolean)
    )
  );

  return {
    isProd,
    port,
    allowedOrigins,
    mongoUri: (process.env.MONGODB_URI || '').trim(),
    cloudinary: {
      url: (process.env.CLOUDINARY_URL || '').trim(),
      cloudName: (process.env.CLOUDINARY_CLOUD_NAME || '').trim(),
      apiKey: (process.env.CLOUDINARY_API_KEY || '').trim(),
      apiSecret: (process.env.CLOUDINARY_API_SECRET || '').trim(),
      folder: (process.env.CLOUDINARY_FOLDER || 'AMRID_PUBLIC_SCHOOL').trim()
    },
    smtp: {
      host: (process.env.SMTP_HOST || '').trim(),
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : Number(process.env.SMTP_PORT || 587) === 465,
      user: (process.env.SMTP_USER || '').trim(),
      pass: (process.env.SMTP_PASS || '').trim(),
      from: (process.env.SMTP_FROM || '').trim(),
      adminEmail: (process.env.ADMIN_EMAIL || '').trim()
    }
  };
}

let cachedPlainPassword = null;
let cachedPasswordHash = null;

export function getAdminAuthConfig() {
  try {
    if (fs.existsSync(BACKEND_ENV_PATH)) {
      dotenv.config({ path: BACKEND_ENV_PATH, override: true, quiet: true });
    }
  } catch {
    // Ignore reload errors
  }

  const username = (process.env.ADMIN_USERNAME || 'admin').trim();
  let passwordHash = process.env.ADMIN_PASSWORD_HASH;

  if (!passwordHash && process.env.ADMIN_PASSWORD) {
    const rawPass = process.env.ADMIN_PASSWORD.trim();
    if (cachedPlainPassword !== rawPass || !cachedPasswordHash) {
      cachedPlainPassword = rawPass;
      cachedPasswordHash = bcrypt.hashSync(rawPass, 10);
    }
    passwordHash = cachedPasswordHash;
  }

  if (!passwordHash) {
    if (process.env.NODE_ENV === 'production') {
      console.warn('[AUTH WARNING] ADMIN_PASSWORD or ADMIN_PASSWORD_HASH is not set in environment variables.');
    }
    passwordHash = '$2b$10$Ax/mDEHyNZebu238qTI49.IDydv.MdIParIe05MoeJL6Qchsv/sCW';
  }

  const jwtSecret =
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === 'production' ? null : 'aps_dev_fallback_session_key_2026');

  return { username, passwordHash, jwtSecret };
}
