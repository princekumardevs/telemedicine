import express from 'express';
import { verifyDoctor } from '../controllers/admin.controller.js';
import auth from '../middleware/auth.js';
import roleAuth from '../middleware/roleAuth.js';

const adminRoutes = express.Router();

// Only admin can verify
adminRoutes.post('/verify-doctor',   verifyDoctor);

export default adminRoutes;