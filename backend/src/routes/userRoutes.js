const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const ctrl = require('../controllers/userController');

// Password rule (frontend mirrors this): 8+ chars, at least one letter and one number.
const PASSWORD_RULE = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

router.post(
  '/signup',
  [
    body('username').isString().trim().isLength({ min: 3, max: 30 }).withMessage('Username must be 3-30 characters')
      .matches(/^[A-Za-z0-9_.-]+$/).withMessage('Username may only contain letters, numbers, _ . -'),
    body('email').isString().trim().isEmail().withMessage('A valid email is required').normalizeEmail({ gmail_remove_dots: false }),
    body('password').isString().matches(PASSWORD_RULE).withMessage('Password must be at least 8 characters and include a letter and a number'),
  ],
  validate,
  ctrl.signup
);

router.post(
  '/login',
  [
    body('password').isString().notEmpty().withMessage('Password is required'),
    body().custom((b) => {
      if (!b.username && !b.email) throw new Error('Username or email is required');
      return true;
    }),
    body('email').optional().isString().trim().isEmail().withMessage('A valid email is required'),
    body('username').optional().isString().trim(),
  ],
  validate,
  ctrl.login
);

module.exports = router;
