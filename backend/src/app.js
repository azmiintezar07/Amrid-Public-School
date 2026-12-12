/**
 * backend/src/app.js
 * Express MVC application setup
 */
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import apiRouter from './routes/index.js';
import { getEnvConfig } from './config/env.js';
import { ensureDatabaseConnected } from './config/db.js';
import { configureCloudinary } from './config/cloudinary.js';
import { seedDatabaseIfEmpty } from './utils/seedDatabase.js';
import { errorHandler } from './middleware/errorMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRONTEND_DIST_DIR = path.resolve(__dirname, '../../frontend/dist');

let seedPromise = null;

async function ensureBackendReady() {
  const connected = await ensureDatabaseConnected();
  if (connected && !seedPromise) {
    seedPromise = seedDatabaseIfEmpty().catch((err) => {
      seedPromise = null;
      console.error('[SEED] Initial seed failed:', err.message);
    });
  }
  if (seedPromise) {
    await seedPromise;
  }
}

export function createApp() {
  const app = express();
  configureCloudinary();

  app.set('trust proxy', 1);
  app.set('etag', false);

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  const corsDelegate = (req, callback) => {
    const { isProd, allowedOrigins } = getEnvConfig();
    const origin = (req.headers.origin || '').replace(/\/$/, '');
    const host = req.get('host');
    const isSameOrigin = Boolean(origin && host && origin === `${req.protocol}://${host}`);
    const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
    const isCloudflarePages = /^https:\/\/([a-z0-9-]+\.)?amrid-public-school\.pages\.dev$/i.test(origin);

    const allowed =
      !origin ||
      isSameOrigin ||
      isCloudflarePages ||
      (!isProd && isLocalhost) ||
      allowedOrigins.includes(origin) ||
      allowedOrigins.includes('*') ||
      (!isProd && allowedOrigins.length === 0);

    callback(null, {
      origin: allowed ? origin || true : false,
      credentials: true,
      optionsSuccessStatus: 204,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
    });
  };

  app.use(cors(corsDelegate));
  app.options(/.*/, cors(corsDelegate));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(cookieParser());

  // Ensure DB & seed initialization in serverless environments for DB-backed routes only
  // (Skip auth session endpoints & OPTIONS preflight so /admin login/session check responds immediately)
  // Disable all browser/CDN caching on dynamic API routes so updates appear immediately without hard-refresh
  app.use('/api', async (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
    if (req.method === 'OPTIONS') return next();
    if (
      req.path === '/check-session' ||
      req.path === '/login' ||
      req.path === '/logout' ||
      req.path.startsWith('/forgot-password/')
    ) {
      return next();
    }
    await ensureBackendReady();
    next();
  });

  // Mount MVC API router and handle unmatched /api/* cleanly as JSON
  app.use('/api', apiRouter);
  app.use('/api', (req, res) => {
    res.status(404).json({ success: false, message: 'API endpoint not found.' });
  });

  // Serve built React frontend if present, otherwise return clean API status
  if (fs.existsSync(FRONTEND_DIST_DIR)) {
    app.use(express.static(FRONTEND_DIST_DIR));
    app.get(/.*/, (req, res) => {
      res.sendFile(path.resolve(FRONTEND_DIST_DIR, 'index.html'));
    });
  } else {
    app.get(['/favicon.ico', '/favicon.png'], (req, res) => {
      res.status(204).end();
    });
    app.get('/', (req, res) => {
      res.json({
        success: true,
        service: 'AMRID PUBLIC SCHOOL Backend API',
        health: '/api/health'
      });
    });
  }

  app.use(errorHandler);
  return app;
}

const app = createApp();
export default app;
