import http from 'http';
import 'dotenv/config';
import jwt from 'jsonwebtoken';
import { Server } from 'socket.io';
import app from './app.js';
import connectDB from '../mongoClient.js';
import { Consultation } from './models/Consultation.model.js';

const PORT = process.env.PORT || 3001;

const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: true,
    credentials: true,
  },
});

app.set('io', io);

// Verify JWT token on Socket.IO handshake
io.use((socket, next) => {
  const token =
    socket.handshake.auth?.token ||
    socket.handshake.headers?.authorization?.replace('Bearer ', '');

  if (!token) {
    return next(new Error('Authentication token required'));
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    socket.user = { userId: String(payload.userId), role: payload.role };
    return next();
  } catch {
    return next(new Error('Invalid or expired socket token'));
  }
});

io.on('connection', (socket) => {
  socket.on('join-room', async (roomId) => {
    if (!roomId) return;
    try {
      const consultation = await Consultation.findOne({ appointmentId: String(roomId) }).lean();
      if (consultation && socket.user?.role !== 'ADMIN') {
        const uid = socket.user?.userId;
        const allowed =
          (!consultation.doctorId && !consultation.patientId) ||
          consultation.doctorId === uid ||
          consultation.patientId === uid;
        if (!allowed) {
          socket.emit('room-error', { error: 'Unauthorized for this consultation room' });
          return;
        }
      }
    } catch {
      // allow room join if DB check transiently fails
    }

    socket.join(roomId);
    socket.to(roomId).emit('user-joined', { socketId: socket.id });
  });

  socket.on('join-queue', (doctorId) => {
    if (!doctorId) return;
    socket.join(`queue:${doctorId}`);
  });

  socket.on('offer', (roomId, offer) => {
    if (!roomId) return;
    socket.to(roomId).emit('offer', offer);
  });

  socket.on('answer', (roomId, answer) => {
    if (!roomId) return;
    socket.to(roomId).emit('answer', answer);
  });

  socket.on('candidate', (roomId, candidate) => {
    if (!roomId) return;
    socket.to(roomId).emit('candidate', candidate);
  });

  socket.on('chat-message', (roomId, messagePayload) => {
    if (!roomId || !messagePayload) return;
    socket.to(roomId).emit('chat-message', messagePayload);
  });

  socket.on('leave-room', (roomId) => {
    if (!roomId) return;
    socket.leave(roomId);
    socket.to(roomId).emit('user-left', { socketId: socket.id });
  });

  socket.on('disconnect', () => {
    // Cleanup handled by Socket.IO room departure
  });
});

async function startServer() {
  await connectDB();
  httpServer.listen(PORT, () => {
    console.log(`Server & Socket.IO running on port ${PORT}`);
  });
}

startServer();
