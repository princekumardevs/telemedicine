import express from 'express';
import { joinQueue, startNextConsult, endConsult, getQueue } from '../controllers/queue.controller.js';

const router = express.Router();

router.post('/join', joinQueue); // Patient joins queue
router.post('/start-next', startNextConsult); // Doctor starts next consult
router.post('/end', endConsult); // Doctor/patient ends session
router.get('/', getQueue); // Get current queue

export default router;