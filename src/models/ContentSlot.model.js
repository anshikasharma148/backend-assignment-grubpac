const mongoose = require('mongoose');

const contentSlotSchema = new mongoose.Schema(
  {
    subject: { type: String, required: true, lowercase: true, trim: true },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: false } }
);

contentSlotSchema.index({ subject: 1, teacherId: 1 }, { unique: true });

module.exports = { ContentSlot: mongoose.model('ContentSlot', contentSlotSchema) };
