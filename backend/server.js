import 'dotenv/config';
import { validateEnv } from './src/config/env.config.js';
import { connectDB, closeDB } from './src/config/db.config.js';
import { createApp } from './src/app.js';

validateEnv();

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();
  console.log('MongoDB connected');

  const app = createApp();

  const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT} [${process.env.NODE_ENV}]`);
  });

  const shutdown = async (signal) => {
    console.log(`\n${signal} received - shutting down gracefully`);
    server.close(async () => {
      await closeDB();
      console.log('Server and DB closed');
      process.exit(0);
    });
    setTimeout(() => { console.error('Forced exit'); process.exit(1); }, 10000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('uncaughtException', (err) => {
    console.error('Uncaught exception:', err.message);
    shutdown('uncaughtException');
  });
  process.on('unhandledRejection', (reason) => {
    console.error('Unhandled rejection:', reason);
    shutdown('unhandledRejection');
  });
}

start().catch((err) => {
  console.error('Startup failed:', err.message);
  process.exit(1);
});
