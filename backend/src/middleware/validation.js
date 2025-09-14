const { body, validationResult } = require('express-validator');

// Custom validation middleware
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// Password validation: 8-16 chars, at least one uppercase and one special character
const passwordValidation = body('password')
  .isLength({ min: 8, max: 16 })
  .withMessage('Password must be between 8 and 16 characters')
  .matches(/[A-Z]/)
  .withMessage('Password must contain at least one uppercase letter')
  .matches(/[!@#$%^&*(),.?":{}|<>]/)
  .withMessage('Password must contain at least one special character');

// Email validation
const emailValidation = body('email')
  .isEmail()
  .withMessage('Please provide a valid email address')
  .normalizeEmail();

// Name validation (Simple: 3-60 chars)
const nameValidation = body('name')
  .isLength({ min: 3, max: 60 })
  .withMessage('Name must be between 3 and 60 characters')
  .trim();

// Address validation
const addressValidation = body('address')
  .isLength({ min: 1, max: 400 })
  .withMessage('Address must be between 1 and 400 characters')
  .trim();

// Rating validation
const ratingValidation = body('rating')
  .isInt({ min: 1, max: 5 })
  .withMessage('Rating must be an integer between 1 and 5');

// Registration validation rules
const registerValidation = [
  nameValidation,
  emailValidation,
  passwordValidation,
  addressValidation,
  validate
];

// Login validation rules
const loginValidation = [
  emailValidation,
  body('password').notEmpty().withMessage('Password is required'),
  validate
];

// Store creation validation
const storeValidation = [
  body('name').notEmpty().trim().withMessage('Store name is required'),
  emailValidation,
  addressValidation,
  validate
];

// Rating validation
const rateStoreValidation = [
  ratingValidation,
  validate
];

// Password change validation
const changePasswordValidation = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  passwordValidation,
  validate
];

module.exports = {
  validate,
  registerValidation,
  loginValidation,
  storeValidation,
  rateStoreValidation,
  changePasswordValidation
};