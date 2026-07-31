import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import http from 'http';
import { Server } from 'socket.io';
import cron from 'node-cron';

import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';

const adapter = new PrismaBetterSqlite3({ url: "file:./dev.db" });
export const prisma = new PrismaClient({ adapter });

const app = express();
const server = http.createServer(app);

// We will export io to use it in other controllers/routes
export const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

app.use(cors());
app.use(express.json());

// Basic health check
app.get('/', (req, res) => {
  res.send('CRM API is running');
});

// Import Routes
// (We will create these soon)
import authRoutes from './routes/auth';
import companyRoutes from './routes/company';
import contactRoutes from './routes/contact';
import assignmentRoutes from './routes/assignment';
import notificationRoutes from './routes/notification';
import userRoutes from './routes/user';

app.use('/api/auth', authRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/users', userRoutes);

// Socket.io connection logic
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  socket.on('join_room', (userId: string) => {
    socket.join(`user_${userId}`);
    console.log(`User ${socket.id} joined room user_${userId}`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Start Background Process (node-cron)
// Runs every minute
cron.schedule('* * * * *', async () => {
  console.log('Running background job to check for follow-ups...');
  // Logic: find assignments created in the last 1-2 minutes that don't have a follow-up
  const recentAssignments = await prisma.assignment.findMany({
    where: {
      createdAt: {
        gte: new Date(Date.now() - 2 * 60 * 1000), // last 2 mins
        lte: new Date(Date.now() - 1 * 60 * 1000), // but older than 1 min
      }
    },
    include: { user: true }
  });

  for (const assignment of recentAssignments) {
    const msg = `Follow-up Reminder: Please check on your recent assignment (ID: ${assignment.id}).`;
    
    // Create notification
    const notification = await prisma.notification.create({
      data: {
        userId: assignment.userId,
        message: msg,
      }
    });

    // Emit live via socket
    io.to(`user_${assignment.userId}`).emit('new_notification', notification);
    console.log(`Sent follow-up reminder to user ${assignment.userId}`);
  }
});


const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
