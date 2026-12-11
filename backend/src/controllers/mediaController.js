/**
 * server/controllers/mediaController.js
 * Cloudinary-backed media upload, listing, and deletion
 */
import path from 'path';
import Media from '../models/Media.js';
import { getDatabaseStatus } from '../config/db.js';
import { getCloudinaryFolder } from '../config/cloudinary.js';
import {
  uploadBufferToCloudinary,
  deleteFromCloudinary,
  listCloudinaryFolderResources
} from '../services/cloudinaryService.js';

export async function uploadMedia(req, res) {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ success: false, message: 'No files selected for upload.' });
  }

  try {
    const folder = getCloudinaryFolder();
    const dbStatus = getDatabaseStatus();

    const uploadPromises = req.files.map(async (file) => {
      const result = await uploadBufferToCloudinary(file.buffer, file.originalname, file.mimetype);
      const assetDoc = {
        publicId: result.public_id,
        name: path.basename(result.public_id),
        originalName: file.originalname,
        url: result.secure_url,
        resourceType: result.resource_type || 'image',
        format: result.format || '',
        size: result.bytes || file.size || 0,
        width: result.width || 0,
        height: result.height || 0,
        folder: result.folder || folder,
        date: result.created_at || new Date().toISOString()
      };

      if (dbStatus.isMongoConnected) {
        await Media.findOneAndUpdate(
          { publicId: assetDoc.publicId },
          { $set: assetDoc },
          { upsert: true, new: true }
        );
      }

      return assetDoc;
    });

    const uploadedFiles = await Promise.all(uploadPromises);
    res.json({ success: true, files: uploadedFiles });
  } catch (err) {
    const detail = err?.message || err?.error?.message || 'Failed to upload files to Cloudinary.';
    console.error('[MEDIA] Cloudinary upload error:', detail);
    res.status(500).json({ success: false, message: detail });
  }
}

export async function listMedia(req, res) {
  try {
    const dbStatus = getDatabaseStatus();
    if (dbStatus.isMongoConnected) {
      const dbMedia = await Media.find({}).sort({ date: -1 }).lean();
      if (dbMedia.length > 0) {
        return res.json(dbMedia);
      }
    }

    const cloudResources = await listCloudinaryFolderResources(100);
    if (dbStatus.isMongoConnected && cloudResources.length > 0) {
      await Promise.all(
        cloudResources.map((asset) =>
          Media.findOneAndUpdate({ publicId: asset.publicId }, { $set: asset }, { upsert: true })
        )
      );
    }

    cloudResources.sort((a, b) => new Date(b.date) - new Date(a.date));
    res.json(cloudResources);
  } catch (err) {
    console.error('[MEDIA] Error listing media items:', err.message);
    res.status(500).json({ success: false, message: 'Error listing media files.' });
  }
}

export async function deleteMedia(req, res) {
  try {
    const identifier = decodeURIComponent(req.params.id || req.query.publicId || '').trim();
    if (!identifier) {
      return res.status(400).json({ success: false, message: 'Invalid media identifier.' });
    }

    const dbStatus = getDatabaseStatus();
    let mediaRecord = null;

    if (dbStatus.isMongoConnected) {
      mediaRecord = await Media.findOne({
        $or: [{ publicId: identifier }, { name: identifier }]
      });
    }

    const targetPublicId = mediaRecord?.publicId || (identifier.includes('/') ? identifier : `${getCloudinaryFolder()}/${identifier}`);
    const targetResourceType = mediaRecord?.resourceType || 'image';

    await deleteFromCloudinary(targetPublicId, targetResourceType);

    if (dbStatus.isMongoConnected) {
      await Media.deleteOne({
        $or: [{ publicId: targetPublicId }, { publicId: identifier }, { name: identifier }]
      });
    }

    res.json({ success: true, message: 'Media deleted from Cloudinary successfully.' });
  } catch (err) {
    console.error('[MEDIA] Error deleting media:', err.message);
    res.status(500).json({ success: false, message: 'Error deleting media file.' });
  }
}
