// src/server.js — Application entry point
import app from './app.js';
import { connectDatabase } from './database/client.js';
import { runMigrations, ensureAdmin } from './database/bootstrap.js';
import logger from './utils/logger.js';

const PORT = process.env.PORT || 5000;

// Start listening immediately (Hostinger expects listen() within ~3 seconds),
// then run migrations / DB connection in the background.
app.listen(PORT, () => {
  logger.warn(`✅ Server listening on port ${PORT} (${process.env.NODE_ENV})`);
});

async function bootstrap() {
  try {
    if (process.env.NODE_ENV === 'production') runMigrations();
    await connectDatabase();
    if (process.env.NODE_ENV === 'production') await ensureAdmin();
    logger.warn('✅ Startup tasks completed');
  } catch (error) {
    logger.error('❌ Startup task failed:', error);
    process.exit(1);
  }
}

bootstrap();
