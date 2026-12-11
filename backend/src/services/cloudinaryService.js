/**
 * server/services/cloudinaryService.js
 * Cloudinary upload, listing, and deletion service (replaces all local disk storage)
 */
import path from 'path';
import cloudinary, { configureCloudinary, getCloudinaryFolder, isCloudinaryConfigured } from '../config/cloudinary.js';

export function uploadBufferToCloudinary(buffer, originalName, mimetype) {
  configureCloudinary();
  if (!isCloudinaryConfigured()) {
    return Promise.reject(new Error('Cloudinary credentials are not configured.'));
  }

  const folder = getCloudinaryFolder();
  const baseName = path
    .basename(originalName || 'asset', path.extname(originalName || ''))
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, 48);
  const publicId = `${baseName || 'media'}-${Date.now()}-${Math.round(Math.random() * 1e5)}`;

  const resourceType = mimetype && mimetype.startsWith('video/')
    ? 'video'
    : mimetype === 'application/pdf'
      ? 'raw'
      : 'auto';

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: publicId,
        resource_type: resourceType,
        overwrite: false
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });
}

export async function uploadLocalFileToCloudinary(filePath, customPublicId = null) {
  configureCloudinary();
  if (!isCloudinaryConfigured()) {
    throw new Error('Cloudinary credentials are not configured.');
  }

  const folder = getCloudinaryFolder();
  const baseName =
    customPublicId ||
    path
      .basename(filePath, path.extname(filePath))
      .replace(/[^a-zA-Z0-9_-]/g, '-');

  return await cloudinary.uploader.upload(filePath, {
    folder,
    public_id: baseName,
    resource_type: 'auto',
    overwrite: true,
    unique_filename: false
  });
}

export async function deleteFromCloudinary(publicId, resourceType = 'image') {
  configureCloudinary();
  if (!isCloudinaryConfigured()) {
    throw new Error('Cloudinary credentials are not configured.');
  }

  const typesToTry = [resourceType, 'image', 'video', 'raw'].filter((v, i, a) => v && a.indexOf(v) === i);
  let lastResult = null;

  for (const type of typesToTry) {
    const res = await cloudinary.uploader.destroy(publicId, { resource_type: type });
    lastResult = res;
    if (res && res.result === 'ok') {
      return res;
    }
  }

  return lastResult;
}

export async function listCloudinaryFolderResources(maxResults = 100) {
  configureCloudinary();
  if (!isCloudinaryConfigured()) {
    return [];
  }

  const folder = getCloudinaryFolder();
  const [imagesRes, videosRes] = await Promise.all([
    cloudinary.api.resources({ type: 'upload', prefix: `${folder}/`, resource_type: 'image', max_results: maxResults }).catch(() => ({ resources: [] })),
    cloudinary.api.resources({ type: 'upload', prefix: `${folder}/`, resource_type: 'video', max_results: maxResults }).catch(() => ({ resources: [] }))
  ]);

  const combined = [...(imagesRes.resources || []), ...(videosRes.resources || [])];
  return combined.map((item) => ({
    publicId: item.public_id,
    name: path.basename(item.public_id),
    originalName: path.basename(item.public_id),
    url: item.secure_url,
    resourceType: item.resource_type,
    format: item.format || '',
    size: item.bytes || 0,
    width: item.width || 0,
    height: item.height || 0,
    folder: item.folder || folder,
    date: item.created_at || new Date().toISOString()
  }));
}
