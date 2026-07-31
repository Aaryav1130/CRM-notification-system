import { Router } from 'express';
import { prisma } from '../index';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

// Get all users for admin to assign roles
router.get('/', async (req, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true }
  });
  res.json(users);
});

export default router;
