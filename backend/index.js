import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import http from 'http';
import { Server } from 'socket.io';
import cookieParser from 'cookie-parser';
import connectDB from './db.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import path from 'path';

dotenv.config();

connectDB();

const app = express();
const server = http.createServer(app);
const isProduction = process.env.NODE_ENV === 'production';
const corsOrigin = isProduction ? process.env.CLIENT_URL || true : 'http://localhost:5173';

export const io = new Server(server, {
  cors: {
    origin: corsOrigin,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
  }
});

app.use(cors({
  origin: corsOrigin,
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

const __dirname = path.resolve();

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/dist')));

  app.get('/{*path}', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../frontend', 'dist', 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res.send('Typing Duel API is running');
  });
}

let waitingPlayers = [];
let games = {};

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);
  
  socket.on('joinMatchmaking', (userData) => {
    waitingPlayers.push({ socket, userData });
    console.log(`${userData.username} joined matchmaking. Total waiting: ${waitingPlayers.length}`);

    if (waitingPlayers.length >= 2) {
      const p1 = waitingPlayers.shift();
      const p2 = waitingPlayers.shift();

      const roomId = `room_${p1.socket.id}_${p2.socket.id}`;
      games[roomId] = { p1: p1.userData, p2: p2.userData, state: 'playing' };

      p1.socket.join(roomId);
      p2.socket.join(roomId);

      p1.socket.emit('matchFound', { roomId, opponent: p2.userData, playerNumber: 1 });
      p2.socket.emit('matchFound', { roomId, opponent: p1.userData, playerNumber: 2 });
    }
  });

  socket.on('spawnTroop', ({ roomId, troop }) => {
    socket.to(roomId).emit('enemyTroopSpawned', { troop });
  });

  socket.on('defendTroop', ({ roomId, troopId }) => {
    socket.to(roomId).emit('troopDefended', { troopId });
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    waitingPlayers = waitingPlayers.filter(p => p.socket.id !== socket.id);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
