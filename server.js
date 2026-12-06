require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] }
});

app.use(cors());
app.use(express.json());

// MongoDB Connection
if (process.env.MONGO_URI) {
  mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.error('MongoDB Error:', err));
}

// Health Check Route (UptimeRobot & Render ke liye)
app.get('/', (req, res) => {
  res.json({ status: 'Pioneer Boost P2P Backend is Live!' });
});

// Real-time P2P Chat & Trade Socket
io.on('connection', (socket) => {
  socket.on('join_trade', (tradeId) => {
    socket.join(tradeId);
  });

  socket.on('send_message', (data) => {
    io.to(data.tradeId).emit('receive_message', data);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
