const User = require('../models/user.model')
const { body, validationResult } = require('express-validator')

const updatePasswordValidationRules = [
  body('currentPassword')
    .notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .notEmpty().withMessage('New password is required')
    .isLength({ min: 6 }).withMessage('New password must be at least 6 characters long'),
  body('confirmPassword')
    .notEmpty().withMessage('Please confirm your new password')
    .custom((value, { req }) => value === req.body.newPassword).withMessage('Passwords do not match')
]

const updateProfileValidationRules = [
  body('name').optional().trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').optional().isEmail().withMessage('A valid email address is required'),
  body('phone').optional().trim().isMobilePhone('any').withMessage('A valid phone number is required')
]

const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password -passwordResetToken -passwordResetExpires')
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' })
    }

    res.status(200).json({ success: true, data: user })
  } catch (error) {
    next(error)
  }
}

const updatePassword = async (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map(err => ({ field: err.path, message: err.msg }))
    })
  }

  try {
    const user = await User.findById(req.user._id).select('+password')
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' })
    }

    const isMatch = await user.comparePassword(req.body.currentPassword)
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' })
    }

    user.password = req.body.newPassword
    await user.save()

    res.status(200).json({ success: true, message: 'Password updated successfully' })
  } catch (error) {
    next(error)
  }
}

const updateProfile = async (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map(err => ({ field: err.path, message: err.msg }))
    })
  }

  try {
    const user = await User.findById(req.user._id)
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' })
    }

    const { name, email, phone } = req.body
    if (name) user.name = name
    if (email) user.email = email
    if (phone) user.phone = phone

    await user.save()

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    })
  } catch (error) {
    next(error)
  }
}

module.exports = {
  updatePasswordValidationRules,
  updateProfileValidationRules,
  getMe,
  updatePassword,
  updateProfile
}
