const express = require('express');
const router  = express.Router();
const Message = require('../models/Message');

// GET /api/chat/user/:userId — Sare chats
router.get('/user/:userId', async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [{ sender: req.params.userId }, { receiver: req.params.userId }]
    })
    .populate('sender',   'name college')
    .populate('receiver', 'name college')
    .populate('book',     'title photos')
    .sort({ timestamp: -1 });

    // Unique conversations nikalo
    const conversations = {};
    messages.forEach(msg => {
      const otherId = msg.sender._id.toString() === req.params.userId
        ? msg.receiver._id.toString()
        : msg.sender._id.toString();

      if (!conversations[otherId]) {
        conversations[otherId] = {
          user:        msg.sender._id.toString() === req.params.userId ? msg.receiver : msg.sender,
          lastMessage: msg,
          unread:      0
        };
      }
      if (!msg.read && msg.receiver._id.toString() === req.params.userId) {
        conversations[otherId].unread++;
      }
    });

    res.json({ success: true, conversations: Object.values(conversations) });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// GET /api/chat/room/:roomId — Room ke messages
// roomId format: userId1_userId2 (sorted alphabetically)
router.get('/room/:roomId', async (req, res) => {
  try {
    const [userA, userB] = req.params.roomId.split('_');

    const messages = await Message.find({
      $or: [
        { sender: userA, receiver: userB },
        { sender: userB, receiver: userA }
      ]
    })
    .populate('sender',   'name')
    .populate('receiver', 'name')
    .sort({ timestamp: 1 });

    res.json({ success: true, messages });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// POST /api/chat/send — Message save karo (HTTP fallback)
router.post('/send', async (req, res) => {
  try {
    const { sender, receiver, text, book } = req.body;

    const message = new Message({ sender, receiver, text, book });
    await message.save();

    const populated = await message.populate('sender', 'name');

    res.json({ success: true, message: populated });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// PUT /api/chat/:messageId/read — Mark as read
router.put('/:messageId/read', async (req, res) => {
  try {
    await Message.findByIdAndUpdate(req.params.messageId, { read: true });
    res.json({ success: true });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// POST /api/chat/share-phone — Phone number share karo
router.post('/share-phone', async (req, res) => {
  try {
    const { sender, receiver, phoneNumber } = req.body;

    const message = new Message({
      sender, receiver,
      text: `📱 Phone number share kiya: ${phoneNumber}`,
      type: 'text',
      sharedPhoneNumber: phoneNumber
    });
    await message.save();

    res.json({ success: true, message });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

module.exports = router;