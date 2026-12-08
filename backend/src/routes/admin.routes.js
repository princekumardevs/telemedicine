import express from 'express';
import {
  verifyDoctor,
  listDoctors,
  listPatients,
  listAllAppointments,
  getAnalytics,
  toggleUserActive,
} from '../controllers/admin.controller.js';
import auth from '../middleware/auth.js';
import roleAuth from '../middleware/roleAuth.js';

const adminRoutes = express.Router();

adminRoutes.use(auth, roleAuth('ADMIN'));

adminRoutes.post('/verify-doctor', verifyDoctor);
adminRoutes.get('/doctors', listDoctors);
adminRoutes.get('/patients', listPatients);
adminRoutes.get('/appointments', listAllAppointments);
adminRoutes.get('/analytics', getAnalytics);
adminRoutes.patch('/users/:id/status', toggleUserActive);

export default adminRoutes;
