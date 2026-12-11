const Message = require('../models/message');

// Get all messages for the logged in user
exports.getUserMessages = async (req, res) => {
  try {
    const userId = req.user.id;  
    // Get all messages for this user, newest first
    const messages = await Message.find({ userId }).sort({ createdAt: -1 });

    res.json(messages);  
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all messages in the system (for admin)
exports.getAllMessages = async (req, res) => {
  try {
    // Get all messages, newest first
    const messages = await Message.find().sort({ createdAt: -1 }).populate('userId', 'name email');
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Send a new message from the user to the admin
exports.sendMessage = async (req, res) => {
  try {
    const { subject, message } = req.body;  
    const userId = req.user.id;            

    // Check that subject and message are given
    if (!subject || !message) {
      return res.status(400).json({ message: 'Subject and message are required' });
    }

    // Make a new message with user id, subject and message
    const newMessage = new Message({
      userId,
      subject,
      message,
    });

    await newMessage.save(); 
    res.status(201).json({ message: 'Message sent successfully', message: newMessage });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin replies to a message
exports.replyMessage = async (req, res) => {
  try {
    // Check that the logged in user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { messageId } = req.params;  
    const { reply } = req.body;     

    // Check that a reply is given
    if (!reply) {
      return res.status(400).json({ message: 'Reply message is required' });
    }

    // Get the message from the database by id
    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    // Add the admin reply and the reply time
    message.adminReply = reply;
    message.repliedAt = new Date();

    await message.save(); 

    res.json({ message: 'Reply sent successfully', data: message });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
