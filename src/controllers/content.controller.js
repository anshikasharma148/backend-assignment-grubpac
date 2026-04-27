const { z } = require('zod');
const contentService = require('../services/content.service');
const { asyncHandler } = require('../utils/asyncHandler');

const approveBody = z.object({}).optional();

const rejectBody = z.object({
  reason: z.string().min(1, 'Rejection reason is required'),
});

const listQuery = z.object({
  status: z.enum(['uploaded', 'pending', 'approved', 'rejected']).optional(),
  subject: z.string().optional(),
  uploadedBy: z.string().optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
});

const createUploadSchema = z.object({
  title: z.string().min(1),
  subject: z.string().min(1),
  description: z.string().optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  rotationDurationMinutes: z.coerce.number().positive().optional(),
  rotationOrder: z.coerce.number().int().min(0).optional(),
});

const upload = asyncHandler(async (req, res) => {
  const parsed = createUploadSchema.parse({
    title: req.body.title,
    subject: req.body.subject,
    description: req.body.description,
    startTime: req.body.startTime,
    endTime: req.body.endTime,
    rotationDurationMinutes: req.body.rotationDurationMinutes,
    rotationOrder: req.body.rotationOrder,
  });
  const content = await contentService.createContentFromUpload({
    teacherId: req.user.id,
    ...parsed,
    file: req.file,
  });
  res.status(201).json({ success: true, data: content });
});

const mine = asyncHandler(async (req, res) => {
  const items = await contentService.listMine(req.user.id);
  res.json({ success: true, data: items });
});

const list = asyncHandler(async (req, res) => {
  const query = listQuery.parse(req.query);
  const result = await contentService.listForPrincipal(query);
  res.json({ success: true, ...result });
});

const pending = asyncHandler(async (req, res) => {
  const items = await contentService.listPending();
  res.json({ success: true, data: items });
});

const approve = asyncHandler(async (req, res) => {
  approveBody.parse(req.body ?? {});
  const updated = await contentService.approveContent(req.params.id, req.user.id);
  res.json({ success: true, data: updated });
});

const reject = asyncHandler(async (req, res) => {
  const body = rejectBody.parse(req.body);
  const updated = await contentService.rejectContent(req.params.id, body.reason);
  res.json({ success: true, data: updated });
});

const getOne = asyncHandler(async (req, res) => {
  const content = await contentService.getByIdForRole(req.params.id, req.user);
  res.json({ success: true, data: content });
});

module.exports = { upload, mine, list, pending, approve, reject, getOne };
