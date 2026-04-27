require('dotenv').config();

const env = {
  port: Number(process.env.PORT) || 3000,
  dbHost: process.env.DB_HOST || '127.0.0.1',
  dbPort: Number(process.env.DB_PORT) || 3306,
  dbName: process.env.DB_NAME || 'content_broadcast',
  dbUser: process.env.DB_USER || 'root',
  dbPassword: process.env.DB_PASSWORD ?? '',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  nodeEnv: process.env.NODE_ENV || 'development',
};

module.exports = { env };
