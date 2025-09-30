import express from 'express';
import authMiddleware from '../middleware/auth.js';
import { submitSymptoms, getSymptomsHistory, suggestedDoctors } from '../controllers/patient.controller.js';

const router = express.Router();

router.post('/symptoms', authMiddleware, submitSymptoms);
router.get('/symptoms', authMiddleware, getSymptomsHistory);
router.post("/suggested-doctors", suggestedDoctors)
export default router;