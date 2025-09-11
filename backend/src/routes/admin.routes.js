import express from 'express';
import { verifyDoctor } from '../controllers/admin.controller.js';
import auth from '../middleware/auth.js';
import roleAuth from '../middleware/roleAuth.js';

const adminRoutes = express.Router();

// Only admin can verify
router.post('/verify-doctor', auth, roleAuth('ADMIN'), verifyDoctor);

export default adminRoutes;