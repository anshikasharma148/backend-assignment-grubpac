const liveBroadcastService = require('../services/liveBroadcast.service');
const { asyncHandler } = require('../utils/asyncHandler');

const getLive = asyncHandler(async (req, res) => {
  const { teacherId } = req.params;
  const subject = req.query.subject;
  const payload = await liveBroadcastService.getLiveForTeacher(teacherId, subject);
  res.status(200).json(payload);
});

module.exports = { getLive };
