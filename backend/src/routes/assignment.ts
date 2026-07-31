import { Router } from 'express';
import { prisma, io } from '../index';
import { authenticate, requireAdmin } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

router.get('/', async (req, res) => {
  const assignments = await prisma.assignment.findMany({ include: { user: true } });
  res.json(assignments);
});

router.post('/', requireAdmin, async (req, res) => {
  const { userId, entityType, entityId, assignmentRole } = req.body;
  try {
    const assignment = await prisma.assignment.create({
      data: {
        userId: parseInt(userId),
        entityType,
        entityId: parseInt(entityId),
        assignmentRole
      }
    });

    let entityName = '';
    if (entityType === 'COMPANY') {
      const company = await prisma.company.findUnique({ where: { id: parseInt(entityId) } });
      entityName = company?.name || 'a Company';
    } else {
      const contact = await prisma.contact.findUnique({ where: { id: parseInt(entityId) } });
      entityName = contact?.name || 'a Contact';
    }

    const message = `You have been assigned to ${entityName} as ${assignmentRole}.`;

    // Save notification
    const notification = await prisma.notification.create({
      data: {
        userId: parseInt(userId),
        message,
      }
    });

    // Emit live notification ONLY to the assigned user
    io.to(`user_${userId}`).emit('new_notification', notification);

    res.json({ assignment, notification });
  } catch (error) {
    res.status(400).json({ error: 'Failed to create assignment' });
  }
});

export default router;
