import express from 'express';
import { sendNotifications } from '../controllers/notification.controller.js';

const router = express.Router();

router.post('/send', async (req, res) => {
  await sendNotifications();
  res.json({ message: 'Notifications sent (if any).' });
});

export default router;