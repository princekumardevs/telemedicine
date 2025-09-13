import express from 'express';
import {
  bookAppointment,
  listAppointments,
  updateAppointmentStatus
} from '../controllers/appointment.controller.js';

const router = express.Router();

router.post('/', bookAppointment); // Book new appointment
router.get('/', listAppointments); // List appointments by doctor or patient ID
router.patch('/:id/status', updateAppointmentStatus); // Update status

export default router;