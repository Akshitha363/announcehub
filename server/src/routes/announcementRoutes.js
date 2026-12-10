const express = require('express');
const announcementController = require('../controllers/announcementController');
const {
  authenticateOptional,
  requireAuth,
  requireAdmin,
} = require('../middleware/authMiddleware');
const { validateBody } = require('../middleware/validateMiddleware');
const {
  createAnnouncementSchema,
  updateAnnouncementSchema,
  publishAnnouncementSchema,
} = require('../validators/announcementValidator');

const router = express.Router();

// Specific routes must come before :id parameter routes
router.get('/archived', requireAuth, requireAdmin, announcementController.listArchived);

router.get('/', authenticateOptional, announcementController.listAnnouncements);
router.get('/:id', authenticateOptional, announcementController.getAnnouncementById);

router.post(
  '/',
  requireAuth,
  requireAdmin,
  validateBody(createAnnouncementSchema),
  announcementController.createAnnouncement
);

router.put(
  '/:id',
  requireAuth,
  requireAdmin,
  validateBody(updateAnnouncementSchema),
  announcementController.updateAnnouncement
);

router.patch(
  '/:id/publish',
  requireAuth,
  requireAdmin,
  validateBody(publishAnnouncementSchema),
  announcementController.publishAnnouncement
);

router.patch(
  '/:id/archive',
  requireAuth,
  requireAdmin,
  announcementController.archiveAnnouncement
);

router.patch(
  '/:id/restore',
  requireAuth,
  requireAdmin,
  announcementController.restoreAnnouncement
);

module.exports = router;
