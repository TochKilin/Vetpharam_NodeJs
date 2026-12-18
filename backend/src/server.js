const env = require('./config/env');
const app = require('./app');
const { pool } = require('./config/db');

async function bootstrap() {
  try {
    await pool.query('SELECT 1');
  } catch (e) {
    console.error('Database connection failed:', e.message);
    process.exit(1);
  }
  const server = app.listen(env.port, () => console.log(`API running on http://localhost:${env.port}`));

  const shutdown = (signal) => {
    console.log(`${signal} received, shutting down...`);
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap();
