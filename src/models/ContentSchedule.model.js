const mongoose = require('mongoose');

const contentScheduleSchema = new mongoose.Schema(
  {
    contentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Content', required: true },
    slotId: { type: mongoose.Schema.Types.ObjectId, ref: 'ContentSlot', required: true },
    rotationOrder: { type: Number, required: true, min: 0 },
    durationMinutes: { type: Number, required: true, min: 1 },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: false } }
);

contentScheduleSchema.index({ slotId: 1, rotationOrder: 1 });
contentScheduleSchema.index({ contentId: 1 }, { unique: true });

module.exports = {
  ContentSchedule: mongoose.model('ContentSchedule', contentScheduleSchema),
};
