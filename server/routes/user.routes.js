const express = require('express')
const router = express.Router()
const { protect } = require('../middleware/auth.middleware')
const { getMe, updatePassword, updatePasswordValidationRules, updateProfile, updateProfileValidationRules } = require('../controllers/user.controller')

router.get('/me', protect, getMe)
router.patch('/me', protect, updateProfileValidationRules, updateProfile)
router.patch('/update-password', protect, updatePasswordValidationRules, updatePassword)

module.exports = router
