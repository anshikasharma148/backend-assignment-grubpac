const path = require('path');
const { sequelize, Content, ContentSlot, ContentSchedule, User } = require('../models');

function parseDateOrNull(v) {
  if (v === undefined || v === null || v === '') return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
}

function isNumericId(v) {
  return v !== undefined && v !== null && /^\d+$/.test(String(v));
}

async function createContentFromUpload({
  teacherId,
  title,
  description,
  subject,
  file,
  startTime,
  endTime,
  rotationDurationMinutes,
  rotationOrder,
}) {
  if (!file) {
    const err = new Error('File is required');
    err.statusCode = 400;
    throw err;
  }

  const teacherIdNum = Number(teacherId);
  const subjectNorm = String(subject).toLowerCase().trim();
  const start = parseDateOrNull(startTime);
  const end = parseDateOrNull(endTime);

  const relUrl = `/uploads/${path.basename(file.path)}`;
  const duration = Number(rotationDurationMinutes);
  const durationMinutes = Number.isFinite(duration) && duration > 0 ? Math.floor(duration) : 5;
  const order = Number(rotationOrder);
  const rotationOrderNum = Number.isFinite(order) && order >= 0 ? Math.floor(order) : 0;

  let createdContent;
  const t = await sequelize.transaction();
  try {
    const [slot] = await ContentSlot.findOrCreate({
      where: { subject: subjectNorm, teacherId: teacherIdNum },
      defaults: { subject: subjectNorm, teacherId: teacherIdNum },
      transaction: t,
    });

    createdContent = await Content.create(
      {
        title: String(title).trim(),
        description: description != null ? String(description).trim() : '',
        subject: subjectNorm,
        filePath: file.path,
        fileUrl: relUrl,
        fileType: file.mimetype,
        fileSize: file.size,
        uploadedById: teacherIdNum,
        status: 'pending',
        startTime: start,
        endTime: end,
      },
      { transaction: t }
    );

    await ContentSchedule.create(
      {
        contentId: createdContent.id,
        slotId: slot.id,
        rotationOrder: rotationOrderNum,
        durationMinutes,
      },
      { transaction: t }
    );

    await t.commit();
  } catch (e) {
    await t.rollback();
    throw e;
  }

  return Content.findByPk(createdContent.id, {
    include: [{ model: User, as: 'uploadedBy', attributes: ['id', 'name', 'email'] }],
  });
}

async function listMine(teacherId) {
  return Content.findAll({
    where: { uploadedById: Number(teacherId) },
    order: [['createdAt', 'DESC']],
  });
}

async function listForPrincipal({ status, subject, uploadedBy, page = 1, limit = 20 }) {
  const q = {};
  if (status) q.status = status;
  if (subject) q.subject = String(subject).toLowerCase().trim();
  if (uploadedBy && isNumericId(uploadedBy)) {
    q.uploadedById = Number(uploadedBy);
  }
  const skip = (Math.max(1, page) - 1) * Math.min(100, Math.max(1, limit));
  const lim = Math.min(100, Math.max(1, limit));
  const [items, total] = await Promise.all([
    Content.findAll({
      where: q,
      include: [{ model: User, as: 'uploadedBy', attributes: ['id', 'name', 'email'] }],
      order: [['createdAt', 'DESC']],
      offset: skip,
      limit: lim,
    }),
    Content.count({ where: q }),
  ]);
  return { items, total, page: Math.max(1, page), limit: lim };
}

async function listPending() {
  return Content.findAll({
    where: { status: 'pending' },
    include: [{ model: User, as: 'uploadedBy', attributes: ['id', 'name', 'email'] }],
    order: [['createdAt', 'DESC']],
  });
}

async function approveContent(contentId, principalId) {
  if (!isNumericId(contentId)) {
    const err = new Error('Content not found');
    err.statusCode = 404;
    throw err;
  }
  const content = await Content.findByPk(contentId);
  if (!content) {
    const err = new Error('Content not found');
    err.statusCode = 404;
    throw err;
  }
  if (content.status !== 'pending') {
    const err = new Error('Only pending content can be approved');
    err.statusCode = 400;
    throw err;
  }
  await content.update({
    status: 'approved',
    approvedById: Number(principalId),
    approvedAt: new Date(),
    rejectionReason: null,
  });
  return Content.findByPk(content.id, {
    include: [
      { model: User, as: 'uploadedBy', attributes: ['id', 'name', 'email'] },
      { model: User, as: 'approvedBy', attributes: ['id', 'name', 'email'] },
    ],
  });
}

async function rejectContent(contentId, reason) {
  if (!isNumericId(contentId)) {
    const err = new Error('Content not found');
    err.statusCode = 404;
    throw err;
  }
  const content = await Content.findByPk(contentId);
  if (!content) {
    const err = new Error('Content not found');
    err.statusCode = 404;
    throw err;
  }
  if (content.status !== 'pending') {
    const err = new Error('Only pending content can be rejected');
    err.statusCode = 400;
    throw err;
  }
  if (!reason || !String(reason).trim()) {
    const err = new Error('Rejection reason is required');
    err.statusCode = 400;
    throw err;
  }
  await content.update({
    status: 'rejected',
    rejectionReason: String(reason).trim(),
    approvedById: null,
    approvedAt: null,
  });
  return Content.findByPk(content.id, {
    include: [{ model: User, as: 'uploadedBy', attributes: ['id', 'name', 'email'] }],
  });
}

async function getByIdForRole(contentId, user) {
  if (!isNumericId(contentId)) {
    const err = new Error('Content not found');
    err.statusCode = 404;
    throw err;
  }
  const content = await Content.findByPk(contentId, {
    include: [{ model: User, as: 'uploadedBy', attributes: ['id', 'name', 'email'] }],
  });
  if (!content) {
    const err = new Error('Content not found');
    err.statusCode = 404;
    throw err;
  }
  const ownerId = String(content.uploadedById);
  if (user.role === 'teacher' && ownerId !== String(user.id)) {
    const err = new Error('Forbidden');
    err.statusCode = 403;
    throw err;
  }
  return content;
}

module.exports = {
  createContentFromUpload,
  listMine,
  listForPrincipal,
  listPending,
  approveContent,
  rejectContent,
  getByIdForRole,
};
