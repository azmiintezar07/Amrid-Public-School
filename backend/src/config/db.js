/**
 * server/config/db.js
 * MongoDB Atlas connection manager
 */
import mongoose from 'mongoose';
import { getEnvConfig } from './env.js';

let isMongoConnected = false;
let connectPromise = null;
let listenersAttached = false;
let retryTimer = null;

function maskMongoUri(uri) {
  if (!uri) return 'undefined';
  try {
    return uri.replace(/\/\/([^:]+):([^@]+)@/, '//$1:****@');
  } catch {
    return 'mongodb+srv://****:****@...';
  }
}

function attachConnectionListeners() {
  if (listenersAttached) return;
  listenersAttached = true;

  mongoose.connection.on('error', (err) => {
    console.error('[DATABASE] MongoDB runtime error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[DATABASE] MongoDB disconnected.');
    isMongoConnected = false;
  });

  mongoose.connection.on('reconnected', () => {
    console.log('[DATABASE] MongoDB reconnected.');
    isMongoConnected = true;
  });
}

function scheduleReconnect() {
  if (process.env.VERCEL || retryTimer) return;
  retryTimer = setTimeout(async () => {
    retryTimer = null;
    if (mongoose.connection.readyState !== 1) {
      await connectDatabase();
    }
  }, 15000);
  if (typeof retryTimer.unref === 'function') retryTimer.unref();
}

export async function connectDatabase() {
  const { mongoUri } = getEnvConfig();

  if (!mongoUri) {
    console.warn('[DATABASE] MONGODB_URI is not configured.');
    isMongoConnected = false;
    return false;
  }

  if (mongoose.connection.readyState === 1) {
    isMongoConnected = true;
    return true;
  }

  if (connectPromise) {
    return connectPromise;
  }

  console.log(`[DATABASE] Connecting to MongoDB: ${maskMongoUri(mongoUri)} ...`);
  attachConnectionListeners();

  connectPromise = mongoose
    .connect(mongoUri, {
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 10000
    })
    .then(() => {
      isMongoConnected = true;
      console.log(`[DATABASE] MongoDB connected (db: ${mongoose.connection.name}).`);
      return true;
    })
    .catch((err) => {
      console.error('[DATABASE] MongoDB connection failed:', err.message);
      isMongoConnected = false;
      scheduleReconnect();
      return false;
    })
    .finally(() => {
      connectPromise = null;
    });

  return connectPromise;
}

export async function ensureDatabaseConnected() {
  if (mongoose.connection.readyState === 1) {
    isMongoConnected = true;
    return true;
  }
  return connectDatabase();
}

export function getDatabaseStatus() {
  const readyState = mongoose.connection.readyState;
  const connected = isMongoConnected && readyState === 1;
  return {
    isMongoConnected: connected,
    databaseName: connected ? mongoose.connection.name : null,
    storageEngine: connected ? 'MongoDB Atlas' : 'Disconnected (Check Atlas IP Whitelist / MONGODB_URI)',
    connectionState: readyState
  };
}
