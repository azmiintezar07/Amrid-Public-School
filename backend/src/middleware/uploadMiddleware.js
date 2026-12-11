/**
 * server/middleware/uploadMiddleware.js
 * Multer memory-only upload middleware (streams directly to Cloudinary, zero local disk files)
 */
import multer from 'multer';
import path from 'path';

const ALLOWED_EXTS = ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.avif', '.heic', '.heif', '.mp4', '.webm', '.pdf'];
const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/pjpeg',
  'image/png',
  'image/x-png',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/heic',
  'image/heif',
  'video/mp4',
  'video/webm',
  'application/pdf'
];

const storage = multer.memoryStorage();

function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const mime = (file.mimetype || '').toLowerCase();
  const isAllowedImage = mime.startsWith('image/') && mime !== 'image/svg+xml';
  if ((ALLOWED_EXTS.includes(ext) || isAllowedImage) && (ALLOWED_MIME_TYPES.includes(mime) || isAllowedImage)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        'Invalid file type. Only standard images (JPG, PNG, WEBP, GIF, AVIF), videos (MP4, WEBM), and PDF documents are allowed.'
      ),
      false
    );
  }
}

export const uploadMediaMiddleware = multer({
  storage,
  fileFilter,
  limits: { fileSize: 25 * 1024 * 1024 }
}).array('files', 10);
