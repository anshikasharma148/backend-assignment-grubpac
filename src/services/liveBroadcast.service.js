const { User, ContentSlot, ContentSchedule, Content } = require('../models');
const {
  pickActiveSegmentIndex,
  sortSegmentsForRotation,
} = require('./scheduling.service');

function isNumericTeacherId(v) {
  return v !== undefined && v !== null && /^\d+$/.test(String(v).trim());
}

function toPublicContent(doc) {
  if (!doc) return null;
  return {
    id: String(doc.id),
    title: doc.title,
    description: doc.description || undefined,
    subject: doc.subject,
    fileUrl: doc.fileUrl,
    fileType: doc.fileType,
  };
}

function isInWindow(now, start, end) {
  if (!start || !end) return false;
  const t = now instanceof Date ? now.getTime() : now;
  return t >= start.getTime() && t <= end.getTime();
}

/**
 * @returns {{ message: string, data: object | null }}
 */
async function getLiveForTeacher(teacherIdRaw, subjectFilterRaw, now = new Date()) {
  const empty = { message: 'No content available', data: null };

  if (!isNumericTeacherId(teacherIdRaw)) {
    return empty;
  }

  const teacher = await User.findByPk(Number(String(teacherIdRaw).trim()));
  if (!teacher || teacher.role !== 'teacher') {
    return empty;
  }

  const teacherId = teacher.id;
  const nowMs = now.getTime();

  const slotWhere = { teacherId };
  if (subjectFilterRaw && String(subjectFilterRaw).trim()) {
    slotWhere.subject = String(subjectFilterRaw).toLowerCase().trim();
  }

  const slots = await ContentSlot.findAll({ where: slotWhere });
  if (!slots.length) {
    return empty;
  }

  const items = [];

  for (const slot of slots) {
    const schedules = await ContentSchedule.findAll({
      where: { slotId: slot.id },
      include: [{ model: Content, as: 'content', required: true }],
    });
    const segments = [];
    for (const sch of schedules) {
      const c = sch.content;
      if (!c || c.status !== 'approved') continue;
      if (!isInWindow(now, c.startTime, c.endTime)) continue;
      segments.push({
        rotationOrder: sch.rotationOrder,
        contentId: String(c.id),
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
