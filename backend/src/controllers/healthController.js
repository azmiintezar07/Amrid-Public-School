/**
 * server/controllers/healthController.js
 */
import { getDatabaseStatus } from '../config/db.js';
import { isCloudinaryConfigured } from '../config/cloudinary.js';
import { getMailerConfig } from '../config/mailer.js';

export function getHealth(req, res) {
  const dbStatus = getDatabaseStatus();
  const mailerCfg = getMailerConfig();

  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    database: dbStatus,
    services: {
      cloudinaryConfigured: isCloudinaryConfigured(),
      emailConfigured: mailerCfg.isConfigured
    }
  });
}
