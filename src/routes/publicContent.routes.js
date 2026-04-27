const express = require('express');
const rateLimit = require('express-rate-limit');
const publicContentController = require('../controllers/publicContent.controller');

const router = express.Router();

const liveLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * @openapi
 * /content/live/{teacherId}:
 *   get:
 *     summary: Public — current live content for a teacher (optional ?subject=)
 *     tags: [Public]
 *     parameters:
 *       - in: path
 *         name: teacherId
 *         required: true
 *         schema: { type: string }
 *       - in: query
 *         name: subject
 *         schema: { type: string }
 */
router.get('/:teacherId', liveLimiter, publicContentController.getLive);

module.exports = router;
