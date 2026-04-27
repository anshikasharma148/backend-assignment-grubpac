require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const { env } = require('../config/env');
const { User } = require('../models/User.model');

const SALT_ROUNDS = 10;

async function seed() {
  await mongoose.connect(env.mongoUri);

  const principalEmail = 'principal@school.test';
  const teacherEmail = 'teacher@school.test';
  const password = 'password123';

  const hash = await bcrypt.hash(password, SALT_ROUNDS);

  await User.findOneAndUpdate(
    { email: principalEmail },
    {
      $setOnInsert: {
        name: 'Principal User',
        email: principalEmail,
        passwordHash: hash,
        role: 'principal',
      },
    },
    { upsert: true }
  );

  await User.findOneAndUpdate(
    { email: teacherEmail },
    {
      $setOnInsert: {
        name: 'Teacher User',
        email: teacherEmail,
        passwordHash: hash,
        role: 'teacher',
      },
    },
    { upsert: true }
  );

  console.log('Seed complete.');
  console.log(`Principal: ${principalEmail} / ${password}`);
  console.log(`Teacher:   ${teacherEmail} / ${password}`);

  await mongoose.disconnect();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
