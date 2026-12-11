/**
 * backend/src/server.js
 * Production HTTP & MVC API Server entrypoint for AMRID PUBLIC SCHOOL
 */
import { getEnvConfig } from './config/env.js';
import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { configureCloudinary } from './config/cloudinary.js';
import { seedDatabaseIfEmpty } from './utils/seedDatabase.js';

async function startServer() {
  const { port, isProd } = getEnvConfig();

  configureCloudinary();
  const connected = await connectDatabase();
  if (connected) {
    await seedDatabaseIfEmpty();
  }

  const app = createApp();
  const server = app.listen(port, () => {
    console.log('==================================================');
    console.log(' AMRID PUBLIC SCHOOL - MVC Server Running');
    console.log(` Mode: ${isProd ? 'Production' : 'Development'}`);
    console.log(` Port: ${port}`);
    console.log(` Public URL: http://localhost:${port}`);
    console.log(` Admin Portal: http://localhost:${port}/admin`);
    console.log('==================================================');
  });

  const shutdown = (signal) => {
    console.log(`\n[SERVER] Received ${signal}. Shutting down gracefully...`);
    server.close(() => {
      console.log('[SERVER] HTTP server closed.');
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer();
