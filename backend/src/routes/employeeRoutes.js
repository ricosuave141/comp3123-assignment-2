const router = require('express').Router();
const { body, param, query } = require('express-validator');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { uploadProfilePicture } = require('../middleware/upload');
const ctrl = require('../controllers/employeeController');

router.use(auth);

const employeeRules = (isUpdate) => {
  const opt = (chain) => (isUpdate ? chain.optional({ values: 'falsy' }) : chain);
  return [
    opt(body('first_name')).isString().trim().isLength({ min: 1, max: 50 }).withMessage('First name is required (max 50)'),
    opt(body('last_name')).isString().trim().isLength({ min: 1, max: 50 }).withMessage('Last name is required (max 50)'),
    opt(body('email')).isString().trim().isEmail().withMessage('A valid email is required'),
    opt(body('position')).isString().trim().isLength({ min: 1, max: 60 }).withMessage('Position is required (max 60)'),
    opt(body('department')).isString().trim().isLength({ min: 1, max: 60 }).withMessage('Department is required (max 60)'),
    opt(body('salary')).isFloat({ min: 0, max: 10000000 }).withMessage('Salary must be a positive number').toFloat(),
    opt(body('date_of_joining')).isISO8601().withMessage('Date of joining must be a valid date (YYYY-MM-DD)').toDate(),
  ];
};

const eidParam = param('eid').isMongoId().withMessage('Invalid employee id');

router.get('/employees', ctrl.list);

// Must be defined BEFORE /employees/:eid so "search" isn't treated as an id.
router.get(
  '/employees/search',
  [
    query('department').optional().isString().trim().isLength({ max: 60 }).withMessage('department must be at most 60 characters'),
    query('position').optional().isString().trim().isLength({ max: 60 }).withMessage('position must be at most 60 characters'),
    query().custom((q) => {
      if (!q.department && !q.position) throw new Error('Provide department and/or position');
      return true;
    }),
  ],
  validate,
  ctrl.search
);

router.post('/employees', uploadProfilePicture, employeeRules(false), validate, ctrl.create);
router.get('/employees/:eid', [eidParam], validate, ctrl.getOne);
router.put('/employees/:eid', uploadProfilePicture, [eidParam, ...employeeRules(true)], validate, ctrl.update);
router.delete('/employees', [query('eid').isMongoId().withMessage('Invalid employee id')], validate, ctrl.remove);

module.exports = router;
