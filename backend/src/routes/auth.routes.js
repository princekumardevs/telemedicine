import { Router } from 'express';
import { sendOtp, verifyOtp } from '../controllers/auth.controller.js';
import {sendDoctorOtp, verifyDoctorOtp} from "../controllers/doctorAuth.controller.js"
const authRoutes = Router();

// Patient OTP Auth
authRoutes.post('/send-otp', sendOtp);
authRoutes.post('/verify-otp', verifyOtp);


// Doctor OTP Auth
authRoutes.post('/doctor/send-otp', sendDoctorOtp);
authRoutes.post('/doctor/verify-otp', verifyDoctorOtp);
export default authRoutes;