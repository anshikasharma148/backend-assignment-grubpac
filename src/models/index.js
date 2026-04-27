const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const User = sequelize.define(
  'User',
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(255), allowNull: false },
    email: { type: DataTypes.STRING(255), allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING(255), allowNull: false, field: 'password_hash' },
    role: { type: DataTypes.ENUM('principal', 'teacher'), allowNull: false },
  },
  { tableName: 'users', timestamps: true, createdAt: 'created_at', updatedAt: false }
);

const CONTENT_STATUSES = ['uploaded', 'pending', 'approved', 'rejected'];

const Content = sequelize.define(
  'Content',
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING(500), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    subject: { type: DataTypes.STRING(100), allowNull: false },
    filePath: { type: DataTypes.STRING(1024), allowNull: false, field: 'file_path' },
    fileUrl: { type: DataTypes.STRING(1024), allowNull: false, field: 'file_url' },
    fileType: { type: DataTypes.STRING(100), allowNull: false, field: 'file_type' },
    fileSize: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'file_size' },
    uploadedById: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'uploaded_by' },
    status: {
      type: DataTypes.ENUM(...CONTENT_STATUSES),
      allowNull: false,
      defaultValue: 'pending',
    },
    rejectionReason: { type: DataTypes.TEXT, allowNull: true, field: 'rejection_reason' },
    approvedById: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true, field: 'approved_by' },
    approvedAt: { type: DataTypes.DATE, allowNull: true, field: 'approved_at' },
    startTime: { type: DataTypes.DATE, allowNull: true, field: 'start_time' },
    endTime: { type: DataTypes.DATE, allowNull: true, field: 'end_time' },
  },
  { tableName: 'contents', timestamps: true, createdAt: 'created_at', updatedAt: false }
);

const ContentSlot = sequelize.define(
  'ContentSlot',
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    subject: { type: DataTypes.STRING(100), allowNull: false },
    teacherId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'teacher_id' },
  },
  {
    tableName: 'content_slots',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
    indexes: [{ unique: true, fields: ['subject', 'teacher_id'] }],
  }
);

const ContentSchedule = sequelize.define(
  'ContentSchedule',
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    contentId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, unique: true, field: 'content_id' },
    slotId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, field: 'slot_id' },
    rotationOrder: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'rotation_order' },
    durationMinutes: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'duration_minutes' },
  },
  { tableName: 'content_schedules', timestamps: true, createdAt: 'created_at', updatedAt: false }
);

User.hasMany(Content, { foreignKey: 'uploadedById', as: 'uploads' });
Content.belongsTo(User, { foreignKey: 'uploadedById', as: 'uploadedBy' });

User.hasMany(Content, { foreignKey: 'approvedById', as: 'approvedItems' });
Content.belongsTo(User, { foreignKey: 'approvedById', as: 'approvedBy' });

User.hasMany(ContentSlot, { foreignKey: 'teacherId', as: 'contentSlots' });
ContentSlot.belongsTo(User, { foreignKey: 'teacherId', as: 'teacher' });

ContentSlot.hasMany(ContentSchedule, { foreignKey: 'slotId', as: 'schedules' });
ContentSchedule.belongsTo(ContentSlot, { foreignKey: 'slotId', as: 'slot' });

Content.hasOne(ContentSchedule, { foreignKey: 'contentId', as: 'schedule' });
ContentSchedule.belongsTo(Content, { foreignKey: 'contentId', as: 'content' });

module.exports = {
  sequelize,
  User,
  Content,
  ContentSlot,
  ContentSchedule,
  CONTENT_STATUSES,
};
