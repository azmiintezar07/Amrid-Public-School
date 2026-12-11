/**
 * server/config/cloudinary.js
 * Cloudinary SDK configuration
 */
import { v2 as cloudinary } from 'cloudinary';
import { getEnvConfig } from './env.js';

let configured = false;

export function configureCloudinary() {
  const { cloudinary: cfg } = getEnvConfig();

  if (cfg.cloudName && cfg.apiKey && cfg.apiSecret) {
    cloudinary.config({
      cloud_name: cfg.cloudName,
      api_key: cfg.apiKey,
      api_secret: cfg.apiSecret,
      secure: true
    });
    configured = true;
  } else if (cfg.url) {
    cloudinary.config({ secure: true });
    configured = true;
  } else {
    console.warn('[CLOUDINARY] Credentials not configured.');
    configured = false;
  }

  return configured;
}

export function isCloudinaryConfigured() {
  if (!configured) {
    configureCloudinary();
  }
  return configured;
}

export function getCloudinaryFolder() {
  return getEnvConfig().cloudinary.folder;
}

export default cloudinary;
