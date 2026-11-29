const app = require('./app');
const pool = require('./config/db');
const { loadEnv } = require('./config/env');
const env = loadEnv();
const server = app.listen(env.port, () => console.log(`NetManager API escuchando en puerto ${env.port}`));
async function shutdown() {
  server.close(async () => { await pool.end(); process.exit(0); });
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
