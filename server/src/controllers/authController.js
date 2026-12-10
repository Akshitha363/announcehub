const authService = require('../services/authService');

function login(req, res, next) {
  try {
    const { identifier, password } = req.validatedBody;
    const result = authService.login(identifier, password);
    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    return next(err);
  }
}

function getMe(req, res, next) {
  try {
    const user = authService.getUserById(req.user.sub);
    return res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { login, getMe };
