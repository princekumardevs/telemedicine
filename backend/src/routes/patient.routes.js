import express from 'express';
import authMiddleware from '../middleware/auth.js';
import { submitSymptoms, getSymptomsHistory } from '../controllers/patient.controller.js';

const router = express.Router();

router.post('/symptoms', authMiddleware, submitSymptoms);
router.get('/symptoms', authMiddleware, getSymptomsHistory);

export default router;