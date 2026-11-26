// src/server.js — Application entry point
import app from './app.js';
import { connectDatabase } from './database/client.js';
import logger from './utils/logger.js';

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // Connect to database
    await connectDatabase();

    // Start HTTP server
    app.listen(PORT, () => {
      logger.info(`✅ Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
      logger.info(`📡 Health check: http://localhost:${PORT}/api/v1/health`);
    });
  } catch (error) {
    logger.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
