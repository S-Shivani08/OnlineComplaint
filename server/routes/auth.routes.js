const express = require('express')
const router = express.Router()
const {
  registerValidationRules,
  register,
  loginValidationRules,
  login,
  forgotPasswordValidationRules,
  forgotPassword,
  resetPasswordValidationRules,
  resetPassword
} = require('../controllers/auth.controller')

router.post('/register', registerValidationRules, register)
router.post('/login', loginValidationRules, login)
router.post('/forgot-password', forgotPasswordValidationRules, forgotPassword)
router.post('/reset-password/:token', resetPasswordValidationRules, resetPassword)
router.get('/test', (req, res) => {
  res.json({ message: 'Auth routes are active.' })
})

module.exports = router
