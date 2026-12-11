const express = require('express');
const router = express.Router();

const {
  sendMessage,
  replyMessage,
  getUserMessages,
  getAllMessages
} = require('../controllers/messageController');

const { protect, admin } = require('../middlewares/auth');

// Route for users to send a message to the admin
router.post('/send', protect, sendMessage);

// Route for users to get their own messages
router.get('/inbox', protect, getUserMessages);

// Route for the admin to get all messages
router.get('/all', protect, admin, getAllMessages);

// Route for the admin to reply to a message
router.put('/reply/:messageId', protect, admin, replyMessage);

module.exports = router;
