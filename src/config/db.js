const { sequelize } = require('./database');

async function connectDb() {
  await sequelize.authenticate();
  await sequelize.sync();
}

module.exports = { connectDb, sequelize };
