import { Router } from 'express';
import { sendOtp, verifyOtp } from '../controllers/auth.controller.js';

const authRoutes = Router();

authRoutes.post('/send-otp', sendOtp);
authRoutes.post('/verify-otp', verifyOtp);

export default authRoutes;