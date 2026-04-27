require('dotenv').config();
const bcrypt = require('bcrypt');
const { sequelize, User } = require('../models');

const SALT_ROUNDS = 10;

async function seed() {
  await sequelize.authenticate();
  await sequelize.sync();

  const principalEmail = 'principal@school.test';
  const teacherEmail = 'teacher@school.test';
  const password = 'password123';

  const hash = await bcrypt.hash(password, SALT_ROUNDS);

  await User.findOrCreate({
    where: { email: principalEmail },
    defaults: {
      name: 'Principal User',
      email: principalEmail,
      passwordHash: hash,
      role: 'principal',
    },
  });

  await User.findOrCreate({
    where: { email: teacherEmail },
    defaults: {
      name: 'Teacher User',
      email: teacherEmail,
      passwordHash: hash,
      role: 'teacher',
    },
  });

  console.log('Seed complete.');
  console.log(`Principal: ${principalEmail} / ${password}`);
  console.log(`Teacher:   ${teacherEmail} / ${password}`);

  await sequelize.close();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
