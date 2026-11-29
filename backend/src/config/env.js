const dotenv = require('dotenv');
dotenv.config();

function loadEnv() {
  const required = ['DATABASE_URL', 'JWT_SECRET'];
  for (const key of required) {
    if (!process.env[key]) throw new Error(`Falta la variable de entorno ${key}`);
  }
  if (process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET debe tener al menos 32 caracteres.');
  return {
    port: Number(process.env.PORT || 4000),
    databaseUrl: process.env.DATABASE_URL,
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '30m',
    corsOrigin: process.env.CORS_ORIGIN || 'http://127.0.0.1:5500',
    nodeEnv: process.env.NODE_ENV || 'development',
    agentApiKey: process.env.AGENT_API_KEY || ''
  };
}
module.exports = { loadEnv };
