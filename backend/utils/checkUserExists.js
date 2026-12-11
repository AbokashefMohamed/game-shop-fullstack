const User = require('../models/User');

// Check if the user already exists
const checkUserExists = async (email) => {
  // Find the user by email
  const userExists = await User.findOne({ email });
  return userExists;
};

module.exports = checkUserExists;
