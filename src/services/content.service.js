const mongoose = require('mongoose');
const path = require('path');
const { Content } = require('../models/Content.model');
const { ContentSlot } = require('../models/ContentSlot.model');
const { ContentSchedule } = require('../models/ContentSchedule.model');
function parseDateOrNull(v) {
  if (v === undefined || v === null || v === '') return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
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

  const subjectNorm = String(subject).toLowerCase().trim();
  const start = parseDateOrNull(startTime);
  const end = parseDateOrNull(endTime);

  const relUrl = `/uploads/${path.basename(file.path)}`;
  const duration = Number(rotationDurationMinutes);
  const durationMinutes = Number.isFinite(duration) && duration > 0 ? Math.floor(duration) : 5;
  const order = Number(rotationOrder);
  const rotationOrderNum = Number.isFinite(order) && order >= 0 ? Math.floor(order) : 0;

  const slot = await ContentSlot.findOneAndUpdate(
    { subject: subjectNorm, teacherId },
    { $setOnInsert: { subject: subjectNorm, teacherId } },
    { new: true, upsert: true }
  );

  const content = await Content.create({
    title: String(title).trim(),
    description: description != null ? String(description).trim() : '',
    subject: subjectNorm,
    filePath: file.path,
    fileUrl: relUrl,
    fileType: file.mimetype,
    fileSize: file.size,
    uploadedBy: teacherId,
    status: 'pending',
    startTime: start,
    endTime: end,
  });

  await ContentSchedule.create({
    contentId: content._id,
    slotId: slot._id,
    rotationOrder: rotationOrderNum,
    durationMinutes,
  });

  return content.populate('uploadedBy', 'name email');
}

async function listMine(teacherId) {
  return Content.find({ uploadedBy: teacherId }).sort({ createdAt: -1 });
}

async function listForPrincipal({ status, subject, uploadedBy, page = 1, limit = 20 }) {
  const q = {};
  if (status) q.status = status;
  if (subject) q.subject = String(subject).toLowerCase().trim();
  if (uploadedBy && mongoose.Types.ObjectId.isValid(uploadedBy)) {
    q.uploadedBy = uploadedBy;
  }
  const skip = (Math.max(1, page) - 1) * Math.min(100, Math.max(1, limit));
  const lim = Math.min(100, Math.max(1, limit));
  const [items, total] = await Promise.all([
    Content.find(q).populate('uploadedBy', 'name email').sort({ createdAt: -1 }).skip(skip).limit(lim),
    Content.countDocuments(q),
  ]);
  return { items, total, page: Math.max(1, page), limit: lim };
}

async function listPending() {
  return Content.find({ status: 'pending' })
    .populate('uploadedBy', 'name email')
    .sort({ createdAt: -1 });
}

async function approveContent(contentId, principalId) {
  const content = await Content.findById(contentId);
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
  content.status = 'approved';
  content.approvedBy = principalId;
  content.approvedAt = new Date();
  content.rejectionReason = null;
  await content.save();
  return content.populate(['uploadedBy', 'approvedBy'], 'name email');
}

async function rejectContent(contentId, reason) {
  const content = await Content.findById(contentId);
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
  content.status = 'rejected';
  content.rejectionReason = String(reason).trim();
  content.approvedBy = null;
  content.approvedAt = null;
  await content.save();
  return content.populate('uploadedBy', 'name email');
}

async function getByIdForRole(contentId, user) {
  const content = await Content.findById(contentId).populate('uploadedBy', 'name email');
  if (!content) {
    const err = new Error('Content not found');
    err.statusCode = 404;
    throw err;
  }
  const ownerId = content.uploadedBy?._id?.toString();
  if (user.role === 'teacher' && ownerId !== user.id) {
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
