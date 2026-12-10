const express = require('express');
const authController = require('../controllers/authController');
const { requireAuth } = require('../middleware/authMiddleware');
const { validateBody } = require('../middleware/validateMiddleware');
const { loginSchema } = require('../validators/authValidator');

const router = express.Router();

router.post('/login', validateBody(loginSchema), authController.login);
router.get('/me', requireAuth, authController.getMe);

module.exports = router;
