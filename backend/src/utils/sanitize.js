/**
 * server/utils/sanitize.js
 * Shared input sanitization and formatting helpers
 */

export function sanitizeText(val, maxLen = 500) {
  if (typeof val !== 'string') return '';
  return val.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

export function isValidEmailFormat(val) {
  return typeof val === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
}

export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function formatClassLabel(classApply) {
  const raw = String(classApply || '').trim();
  if (!raw) return 'Not Specified';
  if (/^class[-_\s]*(\d+)$/i.test(raw)) {
    return raw.replace(/^class[-_\s]*(\d+)$/i, 'Class $1');
  }
  if (/^(nursery|lkg|ukg)$/i.test(raw)) {
    return raw.toUpperCase() === 'NURSERY' ? 'Nursery' : raw.toUpperCase();
  }
  return raw;
}

export function formatTimestampIST(isoDate) {
  try {
    const d = isoDate ? new Date(isoDate) : new Date();
    return (
      d.toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        dateStyle: 'medium',
        timeStyle: 'short'
      }) + ' IST'
    );
  } catch {
    return new Date().toISOString();
  }
}
