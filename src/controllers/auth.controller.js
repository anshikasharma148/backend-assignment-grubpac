const { z } = require('zod');
const authService = require('../services/auth.service');
const { asyncHandler } = require('../utils/asyncHandler');

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
});

const login = asyncHandler(async (req, res) => {
  const body = loginSchema.parse(req.body);
  const result = await authService.login(body);
  res.json({ success: true, ...result });
});

const register = asyncHandler(async (req, res) => {
  const body = registerSchema.parse(req.body);
  const result = await authService.registerTeacher(body);
  res.status(201).json({ success: true, ...result });
});

module.exports = { login, register };
