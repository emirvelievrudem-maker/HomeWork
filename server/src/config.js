const path = require('node:path');
const dotenv = require('dotenv');

const serverRoot = path.resolve(__dirname, '..');
dotenv.config({ path: path.join(serverRoot, '.env') });

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Не задана переменная окружения ${name}. Проверьте server/.env`);
  }
  return value;
}

const authSecret = required('AUTH_SECRET');
if (authSecret.length < 24) {
  throw new Error('AUTH_SECRET должен содержать не менее 24 символов');
}

module.exports = {
  serverRoot,
  port: Number(process.env.PORT) || 4000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  adminPassword: required('ADMIN_PASSWORD'),
  authSecret,
  tokenTtlMs: 12 * 60 * 60 * 1000,
  dbPath: path.resolve(serverRoot, process.env.DB_PATH || 'data/store.db'),
  clientDistPath: path.resolve(serverRoot, '..', 'client', 'dist'),
};
