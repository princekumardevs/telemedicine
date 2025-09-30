import express from 'express';
import {
  bookAppointment,
  listAppointments,
  updateAppointmentStatus
} from '../controllers/appointment.controller.js';
import  authMiddleware  from '../middleware/auth.js';
import  roleAuth  from '../middleware/roleAuth.js';

const router = express.Router();

// Only patients can book appointments
router.post('/', authMiddleware, roleAuth('PATIENT'), bookAppointment);

// Doctors or patients can view appointments
router.get('/', authMiddleware, listAppointments);

// Doctors can update status (e.g., completed, cancelled)
router.patch('/:id/status', authMiddleware, roleAuth('DOCTOR'), updateAppointmentStatus);

export default router;