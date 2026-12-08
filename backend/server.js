const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const { PORT } = require('./src/config/config');
const { connectDB } = require('./src/config/db');

const server = http.createServer(app);

// Setup Socket.IO for Real-Time Swap Negotiation Chat in standalone Node environments
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Store io on app instance so controllers can emit events
app.set('io', io);

io.on('connection', socket => {
  socket.on('join_swap_room', swapId => {
    socket.join(`swap_${swapId}`);
  });

  socket.on('leave_swap_room', swapId => {
    socket.leave(`swap_${swapId}`);
  });

  socket.on('typing', ({ swapId, userName }) => {
    socket.to(`swap_${swapId}`).emit('user_typing', { userName });
  });

  socket.on('stop_typing', ({ swapId }) => {
    socket.to(`swap_${swapId}`).emit('user_stop_typing');
  });

  socket.on('disconnect', () => {});
});

server.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`👗 ThreadSwap / Clothing Exchange Marketplace Backend`);
  console.log(`📡 Server listening on http://localhost:${PORT}`);
  console.log(`🌱 Dual-Mode: Initialized with full pre-seeded data`);
  console.log(`💬 Real-Time Socket.io: Active`);
  console.log(`======================================================\n`);

  connectDB();
});
