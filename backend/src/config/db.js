const { Pool } = require('pg');
const { loadEnv } = require('./env');
const env = loadEnv();
const pool = new Pool({ connectionString: env.databaseUrl, max: 10, idleTimeoutMillis: 30000, connectionTimeoutMillis: 5000 });
pool.on('error', (err) => console.error('Error inesperado en pool PostgreSQL:', err.message));
module.exports = pool;
