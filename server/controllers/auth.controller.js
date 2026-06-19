const crypto = require('crypto')
const User = require('../models/user.model')
const jwt = require('jsonwebtoken')
const { body, validationResult } = require('express-validator')
const { sendRegistrationEmail, sendPasswordResetEmail } = require('../utils/emailService')
const { createNotification } = require('../utils/notificationService')

const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET || 'fallback_secret_key_for_development_only',
    { expiresIn: process.env.JWT_EXPIRES_IN || '30d' }
  )
}

const registerValidationRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please enter a valid email address')
    .normalizeEmail(),
  body('phone')
    .trim()
    .notEmpty().withMessage('Phone number is required')
    .matches(/^\+?[1-9]\d{1,14}$/).withMessage('Please enter a valid E.164 phone number'),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  body('address')
    .optional()
    .trim()
    .isLength({ max: 200 }).withMessage('Address cannot exceed 200 characters'),
  body('role')
    .optional()
    .isIn(['USER', 'OFFICER', 'DEPARTMENT_HEAD', 'ADMIN']).withMessage('Invalid role specified')
]

const loginValidationRules = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please enter a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required')
]

const forgotPasswordValidationRules = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please enter a valid email address')
    .normalizeEmail()
]

const resetPasswordValidationRules = [
  body('password')
    .notEmpty().withMessage('New password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  body('confirmPassword')
    .notEmpty().withMessage('Please confirm your password')
    .custom((value, { req }) => value === req.body.password).withMessage('Passwords do not match')
]

const register = async (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map(err => ({ field: err.path, message: err.msg }))
    })
  }

  const { name, email, phone, password, address, role } = req.body

  try {
    const userExists = await User.findOne({ email })
    if (userExists) {
      return res.status(409).json({
        success: false,
        message: 'A user with this email address already exists'
      })
    }

    const user = await User.create({
      name,
      email,
      phone,
      password,
      address,
      role
    })

    const token = generateToken(user._id, user.role)
    sendRegistrationEmail(user.email, user.name)

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
        createdAt: user.createdAt
      }
    })
  } catch (error) {
    next(error)
  }
}

const login = async (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map(err => ({ field: err.path, message: err.msg }))
    })
  }

  const { email, password } = req.body

  try {
    const user = await User.findOne({ email }).select('+password')
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' })
    }

    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' })
    }

    const token = generateToken(user._id, user.role)

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role
      }
    })
  } catch (error) {
    next(error)
  }
}

const forgotPassword = async (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map(err => ({ field: err.path, message: err.msg }))
    })
  }

  const { email } = req.body

  try {
    const user = await User.findOne({ email })
    if (!user) {
      // Return generic response to avoid account enumeration.
      return res.status(200).json({
        success: true,
        message: 'If that email is registered, a password reset link has been sent.'
      })
    }

    const resetToken = user.createPasswordResetToken()
    await user.save({ validateBeforeSave: false })

    const frontendUrl = process.env.CLIENT_URL || `${req.protocol}://${req.get('host')}`
    const resetUrl = `${frontendUrl}/reset-password/${resetToken}`
    await sendPasswordResetEmail(user.email, user.name, resetUrl)
    await createNotification({
      userId: user._id,
      type: 'PASSWORD_RESET_REQUESTED',
      title: 'Password reset requested',
      message: 'A password reset link has been sent to your email address.',
      metadata: { resetUrl }
    })

    return res.status(200).json({
      success: true,
      message: 'If that email is registered, a password reset link has been sent.'
    })
  } catch (error) {
    next(error)
  }
}

const resetPassword = async (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map(err => ({ field: err.path, message: err.msg }))
    })
  }

  const resetToken = req.params.token
  if (!resetToken) {
    return res.status(400).json({ success: false, message: 'Password reset token is required' })
  }

  const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex')

  try {
    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() }
    }).select('+password')

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Password reset token is invalid or has expired'
      })
    }

    user.password = req.body.password
    user.passwordResetToken = undefined
    user.passwordResetExpires = undefined
    await user.save()

    const token = generateToken(user._id, user.role)

    await createNotification({
      userId: user._id,
      type: 'PASSWORD_RESET_COMPLETED',
      title: 'Password changed successfully',
      message: 'Your account password has been updated.',
      metadata: { method: 'reset' }
    })

    return res.status(200).json({
      success: true,
      message: 'Password updated successfully',
      token,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role
      }
    })
  } catch (error) {
    next(error)
  }
}

module.exports = {
  registerValidationRules,
  register,
  loginValidationRules,
  login,
  forgotPasswordValidationRules,
  forgotPassword,
  resetPasswordValidationRules,
  resetPassword
}
