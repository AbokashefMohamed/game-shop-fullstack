const bcrypt = require('bcryptjs');
const User = require('../models/User'); 
const { uploadImage } = require('../config/storage'); 

// Get the user profile
exports.getProfile = async (req, res) => {
  // Get the user by the id from the token
  const user = await User.findById(req.user.id).select('-password');
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }
  
  res.json(user);
};

// Update the user profile
exports.updateProfile = async (req, res) => {
  const userId = req.user.id;
  console.log('FILE:', req.file);
console.log('BODY:', req.body);

  if (req.user.id !== userId && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized to update this profile' });
  }

  // Get the user from the database by id
  const user = await User.findById(userId);
  if (!user) {
    return res.status(404).json({ message: 'User not found...' });
  }

  // Object with the fields to update
  let updateFields = {};

  // Update the allowed fields: name, profile picture and password
  if (req.body.name) {
    updateFields.name = req.body.name; 
  }

  if (req.body.password) {
    // If there is a new password, make a salt and hash it
    const salt = await bcrypt.genSalt(10);
    updateFields.password = await bcrypt.hash(req.body.password, salt);
  }

  // If a new profile picture is uploaded, handle the upload
  if (req.file) {
    try {
      const imageUrl = await uploadImage(req.file); 
      updateFields.profilePic = imageUrl;
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Update the user with the changed fields
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      updateFields,
      { new: true }
    );

    // Send back the updated user info
    res.status(200).json({
      success: true,
      data: {
        _id: updatedUser._id, 
        name: updatedUser.name, 
        email: updatedUser.email, 
        profilePic: updatedUser.profilePic, 
        role: updatedUser.role,
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete user profile, for both user and admin
exports.deleteProfile = async (req, res) => {
  const userId = req.params.id; 

  // Check if the logged in user tries to delete another user
  if (req.user.id !== userId && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized to delete this profile' });
  }


  const user = await User.findById(userId);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  // An admin can delete any user
  if (req.user.role === 'admin' && req.user.id !== userId) {
    await user.deleteOne(); 
    return res.json({ message: 'User removed by admin' });
  }

  // A user deletes their own account
  await user.deleteOne();
  res.json({ message: 'User deleted' });
};
