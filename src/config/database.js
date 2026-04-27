const { Sequelize } = require('sequelize');
const { env } = require('./env');

const dialectOptions = env.dbSsl
  ? {
      ssl: {
        rejectUnauthorized: env.dbSslRejectUnauthorized,
      },
    }
  : undefined;

const sequelize = new Sequelize(env.dbName, env.dbUser, env.dbPassword, {
  host: env.dbHost,
  port: env.dbPort,
  dialect: 'mysql',
  logging: false,
  dialectOptions,
  define: {
    underscored: true,
    timestamps: false,
  },
});

module.exports = { sequelize };
