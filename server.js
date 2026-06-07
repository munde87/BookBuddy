const express   = require('express');
const cors      = require('cors');
const dotenv    = require('dotenv');
const http      = require('http');
const socketIO  = require('socket.io');
const connectDB = require('./config/db');
const Message   = require('./models/Message');

dotenv.config();

const app    = express();
const server = http.createServer(app);
const io     = socketIO(server, { cors: { origin: '*' } });

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// DB Connect
connectDB();

// Routes
app.use('/api/users',     require('./routes/userRoutes'));
app.use('/api/books',     require('./routes/bookRoutes'));
app.use('/api/rentals',   require('./routes/rentalRoutes'));
app.use('/api/exchanges', require('./routes/exchangeRoutes'));
app.use('/api/sales',     require('./routes/saleRoutes'));
app.use('/api/chat',      require('./routes/chatRoutes'));

// Root
app.get('/', (req, res) => {
  res.json({
    message: '📚 BookBuddy API Running!',
    version: '1.0.0',
    endpoints: {
      users:     '/api/users',
      books:     '/api/books',
      rentals:   '/api/rentals',
      exchanges: '/api/exchanges',
      sales:     '/api/sales',
      chat:      '/api/chat'
    }
  });
});

// Socket.io
io.on('connection', (socket) => {
  console.log('🔌 User connected:', socket.id);

  socket.on('join_room', (roomId) => {
    socket.join(roomId);
    console.log(`👤 ${socket.id} joined room: ${roomId}`);
  });

  socket.on('send_message', async (data) => {
    try {
      const message = new Message({
        sender:   data.senderId,
        receiver: data.receiverId,
        text:     data.text,
        book:     data.bookId || null
      });
      await message.save();

      // Dono users ko bhejo
      io.to(data.roomId).emit('receive_message', {
        ...data,
        _id:       message._id,
        timestamp: message.timestamp
      });
    } catch (error) {
      console.error('Socket message error:', error.message);
    }
  });

  socket.on('mark_read', async (messageId) => {
    try {
      await Message.findByIdAndUpdate(messageId, { read: true });
    } catch (error) {
      console.error('Mark read error:', error.message);
    }
  });

  socket.on('disconnect', () => {
    console.log('❌ User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 Test: http://localhost:${PORT}/`);
});