import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { sendOtp, verifyOtp } from '../controllers/auth.controller.js';
import { sendDoctorOtp, verifyDoctorOtp } from '../controllers/doctorAuth.controller.js';
import { sendAdminOtp, verifyAdminOtp } from '../controllers/adminAuth.controller.js';

const authRoutes = Router();

const otpSendLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many OTP requests. Please try again later.' },
});

const otpVerifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many verification attempts. Please try again later.' },
});

// Patient OTP Auth
authRoutes.post('/send-otp', otpSendLimiter, sendOtp);
authRoutes.post('/verify-otp', otpVerifyLimiter, verifyOtp);

// Doctor OTP Auth
authRoutes.post('/doctor/send-otp', otpSendLimiter, sendDoctorOtp);
authRoutes.post('/doctor/verify-otp', otpVerifyLimiter, verifyDoctorOtp);

// Admin OTP Auth
authRoutes.post('/admin/send-otp', otpSendLimiter, sendAdminOtp);
authRoutes.post('/admin/verify-otp', otpVerifyLimiter, verifyAdminOtp);

export default authRoutes;
