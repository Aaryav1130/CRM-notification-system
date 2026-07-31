import { Router, Response } from 'express';
import { prisma } from '../index';
import { authenticate, AuthRequest } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

// Get current user's notifications
router.get('/', async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
    res.json(notifications);
  } catch (error) {
    res.status(400).json({ error: 'Failed to fetch notifications' });
  }
});

// Mark notification as read
router.patch('/:id/read', async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.id;
  try {
    const notification = await prisma.notification.updateMany({
      where: { id: parseInt(id as string), userId },
      data: { isRead: true }
    });
    res.json({ success: true, count: notification.count });
  } catch (error) {
    res.status(400).json({ error: 'Failed to mark notification as read' });
  }
});

export default router;
