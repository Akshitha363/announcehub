const announcementService = require('../services/announcementService');

function getStats(req, res, next) {
  try {
    const stats = announcementService.getDashboardStats();
    return res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getStats };
