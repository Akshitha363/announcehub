const announcementService = require('../services/announcementService');

function listAnnouncements(req, res, next) {
  try {
    const isAdmin = Boolean(req.user && req.user.role === 'admin') && req.query.scope !== 'public';
    const {
      search = '',
      category = '',
      status = '',
      sort = 'publish_date_desc',
      page = '1',
      limit = '10',
      includeExpired = 'true',
    } = req.query;

    const result = announcementService.listAnnouncements({
      isAdmin,
      search,
      category,
      status,
      sort,
      page,
      limit,
      includeExpired: includeExpired !== 'false',
    });

    return res.status(200).json({
      success: true,
      data: result.items,
      meta: result.meta,
    });
  } catch (err) {
    return next(err);
  }
}

function listArchived(req, res, next) {
  try {
    const {
      search = '',
      category = '',
      sort = 'updated_at_desc',
      page = '1',
      limit = '10',
    } = req.query;

    const result = announcementService.listArchivedAnnouncements({
      search,
      category,
      sort,
      page,
      limit,
    });

    return res.status(200).json({
      success: true,
      data: result.items,
      meta: result.meta,
    });
  } catch (err) {
    return next(err);
  }
}

function getAnnouncementById(req, res, next) {
  try {
    const isAdmin = Boolean(req.user && req.user.role === 'admin') && req.query.scope !== 'public';
    const item = announcementService.getAnnouncementById(req.params.id, { isAdmin });
    return res.status(200).json({
      success: true,
      data: item,
    });
  } catch (err) {
    return next(err);
  }
}

function createAnnouncement(req, res, next) {
  try {
    const created = announcementService.createAnnouncement(
      req.validatedBody,
      req.user ? req.user.sub : null
    );
    return res.status(201).json({
      success: true,
      data: created,
    });
  } catch (err) {
    return next(err);
  }
}

function updateAnnouncement(req, res, next) {
  try {
    const updated = announcementService.updateAnnouncement(
      req.params.id,
      req.validatedBody
    );
    return res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

function publishAnnouncement(req, res, next) {
  try {
    const published = announcementService.publishAnnouncement(
      req.params.id,
      req.validatedBody
    );
    return res.status(200).json({
      success: true,
      data: published,
    });
  } catch (err) {
    return next(err);
  }
}

function archiveAnnouncement(req, res, next) {
  try {
    const archived = announcementService.archiveAnnouncement(req.params.id);
    return res.status(200).json({
      success: true,
      data: archived,
    });
  } catch (err) {
    return next(err);
  }
}

function restoreAnnouncement(req, res, next) {
  try {
    const restored = announcementService.restoreAnnouncement(req.params.id);
    return res.status(200).json({
      success: true,
      data: restored,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listAnnouncements,
  listArchived,
  getAnnouncementById,
  createAnnouncement,
  updateAnnouncement,
  publishAnnouncement,
  archiveAnnouncement,
  restoreAnnouncement,
};
