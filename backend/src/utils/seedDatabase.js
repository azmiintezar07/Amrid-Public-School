/**
 * backend/src/utils/seedDatabase.js
 * Seeds initial school CMS content & Cloudinary media into MongoDB Atlas on first run
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import SiteContent from '../models/SiteContent.js';
import Media from '../models/Media.js';
import { getDatabaseStatus } from '../config/db.js';
import { listCloudinaryFolderResources } from '../services/cloudinaryService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SEED_CONTENT_PATH = path.resolve(__dirname, '../data/seedContent.json');

export function readSeedContent() {
  try {
    if (fs.existsSync(SEED_CONTENT_PATH)) {
      return JSON.parse(fs.readFileSync(SEED_CONTENT_PATH, 'utf-8'));
    }
  } catch (err) {
    console.error('[SEED] Error reading seed content file:', err.message);
  }
  return {};
}

export async function seedDatabaseIfEmpty() {
  const { isMongoConnected } = getDatabaseStatus();
  if (!isMongoConnected) return;

  try {
    const existingContent = await SiteContent.findOne({ key: 'site_content' });
    if (!existingContent) {
      const seedData = readSeedContent();
      if (seedData && Object.keys(seedData).length > 0) {
        await SiteContent.create({ key: 'site_content', ...seedData });
        console.log('[SEED] Seeded SiteContent into MongoDB Atlas.');
      }
    }

    const mediaCount = await Media.countDocuments();
    if (mediaCount === 0) {
      const cloudAssets = await listCloudinaryFolderResources(100);
      if (cloudAssets.length > 0) {
        await Media.insertMany(cloudAssets, { ordered: false }).catch(() => {});
        console.log(`[SEED] Synced ${cloudAssets.length} Cloudinary assets into MongoDB Media collection.`);
      }
    }
  } catch (err) {
    console.error('[SEED] Database seeding warning:', err.message);
  }
}
