const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const generateToken = require('../utils/generateToken'); 
const checkUserExists = require('../utils/checkUserExists')
const validator = require('validator');
// Register user
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if the user already exists
    const userExists = await checkUserExists(email);
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (!validator.isEmail(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }
    
    if (!validator.isLength(password, { min: 8 })) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Make a new user
    const user = await User.create({
      name,
      email,
      password: hashedPassword
    });

    // Make a jwt token with generateToken
    const token = generateToken(user._id, user.role);

    // Send back the user data and token
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: 'user',
      token
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

// Log in user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if the user exists in the database
    const user = await checkUserExists(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Compare the password with the hashed password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Make a jwt token for the user
    const token = generateToken(user._id, user.role);

    // Send back the user data and token
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      profilePic: user.profilePic, // Profile picture if there is one
      role: user.role,
      token
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Register admin
exports.registerAdmin = async (req, res) => {
  try {
    const { name, email, password, adminSecret } = req.body;

    // Check if the admin secret is correct
    if (adminSecret !== process.env.ADMIN_SECRET) {
      return res.status(401).json({ message: 'Invalid admin secret' });
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Make a new admin user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'admin', 
      profilePic: req.file ? await uploadImage(req.file) : ''
    });

    // Make a jwt token for the admin
    const token = generateToken(user._id, user.role);

    // Send back the user data and token
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      profilePic: user.profilePic, // Profile picture if there is one
      token
    });
  } catch (error) {
    // Handle errors and send status 500
    res.status(500).json({ message: error.message });
  }
};

exports.loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await checkUserExists(email);

    if (!user || user.role !== 'admin') {
      return res.status(401).json({ message: 'Access denied. Only admin are allowed to log in.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user._id, user.role);

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      profilePic: user.profilePic,
      token,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
