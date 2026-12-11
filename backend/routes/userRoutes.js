const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth');
const { uploadProfilePic } = require('../middlewares/upload');
const { getProfile, updateProfile, deleteProfile } = require('../controllers/userController');

// Get the user profile
router.get('/profile', protect, getProfile);
// Update the user profile
router.put('/update_profile', protect, uploadProfilePic, updateProfile);

// Delete the user profile
router.delete('/delete_profile', protect, deleteProfile);  

module.exports = router;
