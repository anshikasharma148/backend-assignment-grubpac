const express = require('express');
const contentController = require('../controllers/content.controller');
const { requireAuth, requireRole } = require('../middlewares/auth.middleware');
const { uploadContentFile } = require('../middlewares/upload.middleware');

const router = express.Router();

const auth = requireAuth();
const teacherOnly = requireRole('teacher');
const principalOnly = requireRole('principal');

/**
 * @openapi
 * /content/mine:
 *   get:
 *     summary: Teacher — list own uploads
 *     security: [{ bearerAuth: [] }]
 *     tags: [Content]
 */
router.get('/mine', auth, teacherOnly, contentController.mine);

/**
 * @openapi
 * /content/pending:
 *   get:
 *     summary: Principal — pending queue
 *     security: [{ bearerAuth: [] }]
 *     tags: [Content]
 */
router.get('/pending', auth, principalOnly, contentController.pending);

/**
 * @openapi
 * /content:
 *   get:
 *     summary: Principal — list with filters
 *     security: [{ bearerAuth: [] }]
 *     tags: [Content]
 */
router.get('/', auth, principalOnly, contentController.list);

/**
 * @openapi
 * /content/{id}:
 *   get:
 *     summary: Get one (principal any; teacher own)
 *     security: [{ bearerAuth: [] }]
 *     tags: [Content]
 */
router.get('/:id', auth, contentController.getOne);

/**
 * @openapi
 * /content:
 *   post:
 *     summary: Teacher — upload content (multipart)
 *     security: [{ bearerAuth: [] }]
 *     tags: [Content]
 */
router.post('/', auth, teacherOnly, uploadContentFile.single('file'), contentController.upload);

/**
 * @openapi
 * /content/{id}/approve:
 *   patch:
 *     summary: Principal — approve
 *     security: [{ bearerAuth: [] }]
 *     tags: [Content]
 */
router.patch('/:id/approve', auth, principalOnly, contentController.approve);

/**
 * @openapi
 * /content/{id}/reject:
 *   patch:
 *     summary: Principal — reject with reason
 *     security: [{ bearerAuth: [] }]
 *     tags: [Content]
 */
router.patch('/:id/reject', auth, principalOnly, contentController.reject);

module.exports = router;
