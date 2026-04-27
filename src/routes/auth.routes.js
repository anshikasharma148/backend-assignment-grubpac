const express = require('express');
const authController = require('../controllers/auth.controller');

const router = express.Router();

/**
 * @openapi
 * /auth/login:
 *   post:
 *     summary: Login
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string }
 *               password: { type: string }
 *     responses:
 *       200:
 *         description: JWT token
 */
router.post('/login', authController.login);

/**
 * @openapi
 * /auth/register:
 *   post:
 *     summary: Register as teacher
 *     tags: [Auth]
 */
router.post('/register', authController.register);

module.exports = router;
