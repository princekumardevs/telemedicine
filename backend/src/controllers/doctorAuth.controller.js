import { Doctor } from '../models/Doctor.model.js';
import { Otp } from '../models/Otp.model.js';
import { generateOTP } from '../services/otp.service.js';
import { sendSMS } from '../services/sms.service.js';
import jwt from 'jsonwebtoken';

// Send OTP for doctor
export const sendDoctorOtp = async (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ error: 'Phone is required' });

  const doctor = await Doctor.findOne({ phone });
  if (!doctor) return res.status(404).json({ error: 'Doctor not found' });
  if (!doctor.verified) return res.status(403).json({ error: 'Doctor not verified by admin.' });

  const otp = generateOTP();
  const expires = new Date(Date.now() + 5 * 60 * 1000);
  await Otp.findOneAndUpdate(
    { phone },
    { otp, expires },
    { upsert: true, new: true }
  );

  try {
    await sendSMS(phone, `Your OTP for Telemedicine App (Doctor) is: ${otp}`);
    res.json({ message: 'OTP sent!' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to send OTP. Try again.' });
  }
};

// Verify OTP for doctor
export const verifyDoctorOtp = async (req, res) => {
  const { phone, otp } = req.body;
  if (!phone || !otp) return res.status(400).json({ error: 'Phone and OTP required' });

  const record = await Otp.findOne({ phone });
  if (!record || record.otp !== otp || record.expires < new Date()) {
    return res.status(401).json({ error: 'Invalid or expired OTP' });
  }

  const doctor = await Doctor.findOne({ phone });
  if (!doctor) return res.status(404).json({ error: 'Doctor not found' });
  if (!doctor.verified) return res.status(403).json({ error: 'Doctor not verified by admin.' });

  // You may also want to update last login time etc. here
  const token = jwt.sign(
    { userId: doctor._id, role: 'DOCTOR' },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  await Otp.deleteOne({ phone });

  res.json({ token, user: doctor });
};