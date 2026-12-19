const { body, param } = require('express-validator');
const { CATEGORIES, SEVERITIES, STATUSES } = require('../models/Issue');

const mongoId = param('id').isMongoId().withMessage('Invalid id');

const register = [
  body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2-60 characters'),
  body('email').trim().isEmail().withMessage('Enter a valid email address').normalizeEmail(),
  body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/[A-Za-z]/).withMessage('Password must contain a letter')
    .matches(/\d/).withMessage('Password must contain a number'),
];

const login = [
  body('email').trim().isEmail().withMessage('Enter a valid email address').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

const locationRules = (optional) => {
  const wrap = (chain) => (optional ? chain.optional() : chain);
  return [
    wrap(body('location').isObject().withMessage('Location is required')),
    wrap(body('location.address').trim().isLength({ min: 3, max: 200 }).withMessage('Address must be 3-200 characters')),
    wrap(body('location.city').trim().isLength({ min: 2, max: 80 }).withMessage('City must be 2-80 characters')),
    body('location.lat').optional({ nullable: true, checkFalsy: false }).isFloat({ min: -90, max: 90 }).withMessage('Latitude must be between -90 and 90').toFloat(),
    body('location.lng').optional({ nullable: true, checkFalsy: false }).isFloat({ min: -180, max: 180 }).withMessage('Longitude must be between -180 and 180').toFloat(),
  ];
};

const issueCreate = [
  body('title').trim().isLength({ min: 5, max: 100 }).withMessage('Title must be 5-100 characters'),
  body('description').trim().isLength({ min: 10, max: 1000 }).withMessage('Description must be 10-1000 characters'),
  body('category').isIn(CATEGORIES).withMessage(`Category must be one of: ${CATEGORIES.join(', ')}`),
  body('severity').optional().isIn(SEVERITIES).withMessage('Severity must be low, medium or high'),
  ...locationRules(false),
];

const issueUpdate = [
  mongoId,
  body('title').optional().trim().isLength({ min: 5, max: 100 }).withMessage('Title must be 5-100 characters'),
  body('description').optional().trim().isLength({ min: 10, max: 1000 }).withMessage('Description must be 10-1000 characters'),
  body('category').optional().isIn(CATEGORIES).withMessage('Invalid category'),
  body('severity').optional().isIn(SEVERITIES).withMessage('Severity must be low, medium or high'),
  body('status').optional().isIn(STATUSES).withMessage('Status must be open, in_progress or resolved'),
  ...locationRules(true),
];

const alertCreate = [
  body('title').trim().isLength({ min: 3, max: 100 }).withMessage('Title must be 3-100 characters'),
  body('message').trim().isLength({ min: 5, max: 500 }).withMessage('Message must be 5-500 characters'),
  body('severity').optional().isIn(['info', 'warning', 'critical']).withMessage('Invalid severity'),
  body('region').trim().isLength({ min: 2, max: 80 }).withMessage('Region must be 2-80 characters'),
  body('expiresAt').optional({ nullable: true }).isISO8601().withMessage('expiresAt must be a valid date'),
];

const alertUpdate = [
  mongoId,
  body('title').optional().trim().isLength({ min: 3, max: 100 }).withMessage('Title must be 3-100 characters'),
  body('message').optional().trim().isLength({ min: 5, max: 500 }).withMessage('Message must be 5-500 characters'),
  body('severity').optional().isIn(['info', 'warning', 'critical']).withMessage('Invalid severity'),
  body('region').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Region must be 2-80 characters'),
  body('active').optional().isBoolean().withMessage('active must be true or false').toBoolean(),
];

module.exports = { mongoId: [mongoId], register, login, issueCreate, issueUpdate, alertCreate, alertUpdate };
