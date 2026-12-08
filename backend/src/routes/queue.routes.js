import express from 'express';
import authMiddleware from '../middleware/auth.js';
import roleAuth from '../middleware/roleAuth.js';
import {
  joinQueue,
  leaveQueue,
  startNextConsult,
  endConsult,
  getQueue,
} from '../controllers/queue.controller.js';

const router = express.Router();

router.post('/join', authMiddleware, roleAuth('PATIENT'), joinQueue);
router.post('/leave', authMiddleware, leaveQueue);
router.post('/start-next', authMiddleware, roleAuth('DOCTOR'), startNextConsult);
router.post('/end', authMiddleware, endConsult);
router.get('/', authMiddleware, getQueue);

export default router;
