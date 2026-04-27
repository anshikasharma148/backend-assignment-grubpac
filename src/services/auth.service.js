const bcrypt = require('bcrypt');
const { User } = require('../models');
const { signToken } = require('../utils/jwt');

const SALT_ROUNDS = 10;

async function registerTeacher({ name, email, password }) {
  const existing = await User.findOne({ where: { email: email.toLowerCase() } });
  if (existing) {
    const err = new Error('Email already registered');
    err.statusCode = 409;
    throw err;
  }
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    role: 'teacher',
  });
  return toAuthResponse(user);
}

async function login({ email, password }) {
  const user = await User.findOne({
    where: { email: email.toLowerCase() },
    attributes: ['id', 'name', 'email', 'role', 'passwordHash'],
  });
  if (!user) {
    const err = new Error('Invalid credentials');
    err.statusCode = 401;
    throw err;
  }
  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) {
    const err = new Error('Invalid credentials');
    err.statusCode = 401;
    throw err;
  }
  return toAuthResponse(user);
}

function toAuthResponse(user) {
  const plain = user.get ? user.get({ plain: true }) : user;
  const token = signToken({ sub: String(plain.id), role: plain.role });
  return {
    token,
    user: {
      id: String(plain.id),
      name: plain.name,
      email: plain.email,
      role: plain.role,
    },
  };
}

module.exports = { registerTeacher, login };
