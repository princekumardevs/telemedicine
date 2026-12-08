import express from 'express';
import authMiddleware from '../middleware/auth.js';
import roleAuth from '../middleware/roleAuth.js';
import {
  sendNotifications,
  listMyNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../controllers/notification.controller.js';

const router = express.Router();

router.get('/', authMiddleware, listMyNotifications);
router.patch('/read-all', authMiddleware, markAllNotificationsRead);
router.patch('/:id/read', authMiddleware, markNotificationRead);

router.post('/send', authMiddleware, roleAuth('ADMIN'), async (req, res) => {
  try {
    const count = await sendNotifications();
    res.json({ message: 'Notifications processed.', sentCount: count });
  } catch (err) {
    res.status(500).json({ error: 'Failed to process notifications.', details: err.message });
  }
});

export default router;
