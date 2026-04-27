const bcrypt = require('bcrypt');
const { User } = require('../models/User.model');
const { signToken } = require('../utils/jwt');

const SALT_ROUNDS = 10;

async function registerTeacher({ name, email, password }) {
  const existing = await User.findOne({ email: email.toLowerCase() });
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
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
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
  const token = signToken({ sub: user._id.toString(), role: user.role });
  return {
    token,
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}

module.exports = { registerTeacher, login };
