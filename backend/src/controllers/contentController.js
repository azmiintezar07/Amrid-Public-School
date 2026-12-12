/**
 * server/controllers/contentController.js
 */
import SiteContent from '../models/SiteContent.js';
import { ensureDatabaseConnected, getDatabaseStatus } from '../config/db.js';
import { readSeedContent } from '../utils/seedDatabase.js';

const CONTENT_FIELDS = [
  'school_info',
  'director_info',
  'principal_info',
  'hero_section',
  'hero_carousel',
  'social_media',
  'contact_settings',
  'facilities',
  'faculty_staff',
  'hostel_info',
  'notices',
  'events',
  'gallery',
  'gallery_categories'
];

function extractContentPayload(doc) {
  const result = {};
  for (const field of CONTENT_FIELDS) {
    if (doc[field] !== undefined) {
      result[field] = doc[field];
    }
  }
  return result;
}

export async function getContent(req, res) {
  try {
    await ensureDatabaseConnected();
    const dbStatus = getDatabaseStatus();
    if (dbStatus.isMongoConnected) {
      const doc = await SiteContent.findOne({ key: 'site_content' }).lean();
      if (doc) {
        return res.json(extractContentPayload(doc));
      }
    }

    const fallback = readSeedContent();
    return res.json(fallback);
  } catch (err) {
    console.error('[CONTENT] Error fetching website content:', err.message);
    res.status(500).json({ success: false, message: 'Error retrieving website content.' });
  }
}

export async function saveContent(req, res) {
  try {
    const payload = req.body;
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return res.status(400).json({ success: false, message: 'Invalid content payload.' });
    }

    await ensureDatabaseConnected();
    const dbStatus = getDatabaseStatus();
    if (!dbStatus.isMongoConnected) {
      return res.status(503).json({
        success: false,
        message: 'MongoDB is not connected. Please ensure Atlas IP access / network is active.'
      });
    }

    const updateDoc = { key: 'site_content' };
    for (const field of CONTENT_FIELDS) {
      if (payload[field] !== undefined) {
        updateDoc[field] = payload[field];
      }
    }

    const updated = await SiteContent.findOneAndUpdate(
      { key: 'site_content' },
      { $set: updateDoc },
      { upsert: true, returnDocument: 'after' }
    ).lean();

    res.json({
      success: true,
      message: 'Content updated successfully.',
      content: updated ? extractContentPayload(updated) : undefined
    });
  } catch (err) {
    console.error('[CONTENT] Error saving content:', err.message);
    res.status(500).json({ success: false, message: 'Error saving website content.' });
  }
}
