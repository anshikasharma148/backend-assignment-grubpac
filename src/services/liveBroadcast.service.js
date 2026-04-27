const mongoose = require('mongoose');
const { User } = require('../models/User.model');
const { ContentSlot } = require('../models/ContentSlot.model');
const { ContentSchedule } = require('../models/ContentSchedule.model');
const { Content } = require('../models/Content.model');
const {
  pickActiveSegmentIndex,
  sortSegmentsForRotation,
} = require('./scheduling.service');

function toPublicContent(doc) {
  if (!doc) return null;
  return {
    id: doc._id.toString(),
    title: doc.title,
    description: doc.description || undefined,
    subject: doc.subject,
    fileUrl: doc.fileUrl,
    fileType: doc.fileType,
  };
}

function isInWindow(now, start, end) {
  if (!start || !end) return false;
  return now >= start.getTime() && now <= end.getTime();
}

/**
 * @returns {{ message: string, data: object | null }}
 */
async function getLiveForTeacher(teacherIdRaw, subjectFilterRaw, now = new Date()) {
  const empty = { message: 'No content available', data: null };

  if (!mongoose.Types.ObjectId.isValid(teacherIdRaw)) {
    return empty;
  }

  const teacher = await User.findById(teacherIdRaw);
  if (!teacher || teacher.role !== 'teacher') {
    return empty;
  }

  const teacherId = teacher._id;
  const nowMs = now.getTime();

  const slotQuery = { teacherId };
  if (subjectFilterRaw && String(subjectFilterRaw).trim()) {
    slotQuery.subject = String(subjectFilterRaw).toLowerCase().trim();
  }

  const slots = await ContentSlot.find(slotQuery);
  if (!slots.length) {
    return empty;
  }

  const items = [];

  for (const slot of slots) {
    const schedules = await ContentSchedule.find({ slotId: slot._id }).populate('contentId');
    const segments = [];
    for (const sch of schedules) {
      const c = sch.contentId;
      if (!c || c.status !== 'approved') continue;
      if (!isInWindow(now, c.startTime, c.endTime)) continue;
      segments.push({
        rotationOrder: sch.rotationOrder,
        contentId: c._id.toString(),
        durationMinutes: sch.durationMinutes,
        _content: c,
      });
    }

    const ordered = sortSegmentsForRotation(segments);
    if (!ordered.length) continue;

    const anchorMs = slot.createdAt.getTime();
    const idx = pickActiveSegmentIndex(ordered, nowMs, anchorMs);
    if (idx === null || idx < 0) continue;

    const active = ordered[idx];
    items.push({
      subject: slot.subject,
      content: toPublicContent(active._content),
    });
  }

  if (!items.length) {
    return empty;
  }

  return {
    message: 'OK',
    data: { items },
  };
}

module.exports = { getLiveForTeacher, toPublicContent };
