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
import { errorHandler } from './middleware/errorMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRONTEND_DIST_DIR = path.resolve(__dirname, '../../frontend/dist');

export function createApp() {
  const app = express();
  const { isProd, allowedOrigins } = getEnvConfig();

  if (isProd) {
    app.set('trust proxy', 1);
  }

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  const corsOptions = {
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
      if (!isProd && isLocalhost) return callback(null, true);
      if (allowedOrigins.includes(origin) || allowedOrigins.includes('*')) return callback(null, true);
      if (!isProd && allowedOrigins.length === 0) return callback(null, true);
      callback(new Error(`CORS blocked: Origin '${origin}' is not allowed.`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
  };

  app.use(cors(corsOptions));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(cookieParser());

  // Mount MVC API router
  app.use('/api', apiRouter);

  // Serve built React frontend if present, otherwise return clean API status
  if (fs.existsSync(FRONTEND_DIST_DIR)) {
    app.use(express.static(FRONTEND_DIST_DIR));
    app.get(/.*/, (req, res) => {
      res.sendFile(path.resolve(FRONTEND_DIST_DIR, 'index.html'));
    });
  } else {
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

export default createApp;
