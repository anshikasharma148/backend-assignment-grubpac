const mongoose = require('mongoose');

const CONTENT_STATUSES = ['uploaded', 'pending', 'approved', 'rejected'];

const contentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    subject: { type: String, required: true, lowercase: true, trim: true },
    filePath: { type: String, required: true },
    fileUrl: { type: String, required: true },
    fileType: { type: String, required: true },
    fileSize: { type: Number, required: true },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: String,
      enum: CONTENT_STATUSES,
      default: 'pending',
    },
    rejectionReason: { type: String, default: null },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    approvedAt: { type: Date, default: null },
    startTime: { type: Date, default: null },
    endTime: { type: Date, default: null },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: false } }
);

contentSchema.index({ uploadedBy: 1, status: 1 });
contentSchema.index({ subject: 1, uploadedBy: 1 });

module.exports = {
  Content: mongoose.model('Content', contentSchema),
  CONTENT_STATUSES,
};
