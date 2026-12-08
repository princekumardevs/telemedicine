import express from 'express';
import {
  bookAppointment,
  listAppointments,
  updateAppointmentStatus,
  rescheduleAppointment,
} from '../controllers/appointment.controller.js';
import authMiddleware from '../middleware/auth.js';
import roleAuth from '../middleware/roleAuth.js';

const router = express.Router();

// Only patients can book appointments
router.post('/', authMiddleware, roleAuth('PATIENT'), bookAppointment);

// Doctors or patients can view their appointments
router.get('/', authMiddleware, listAppointments);

// Doctors update status; Patients can cancel their own
router.patch('/:id/status', authMiddleware, updateAppointmentStatus);

// Reschedule appointment datetime
router.patch('/:id/reschedule', authMiddleware, rescheduleAppointment);

export default router;
