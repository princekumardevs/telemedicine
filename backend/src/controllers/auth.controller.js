import {User} from '../models/User.model.js';
import {Otp} from '../models/Otp.model.js';
import { generateOTP } from '../services/otp.service.js';
import { sendSMS } from '../services/sms.service.js';
import jwt from 'jsonwebtoken';

export const sendOtp = async (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ error: 'Phone is required' });

  const otp = generateOTP();
  const expires = new Date(Date.now() + 5 * 60 * 1000);

  await Otp.findOneAndUpdate(
    { phone },
    { otp, expires },
    { upsert: true, new: true }
  );

  try {
    await sendSMS(phone, `Your OTP for Telemedicine App is: ${otp}`);
    res.json({ message: 'OTP sent!' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to send OTP. Try again.' });
  }
};

export const verifyOtp = async (req, res) => {
  const { phone, otp } = req.body;
  if (!phone || !otp) return res.status(400).json({ error: 'Phone and OTP required' });

  const record = await Otp.findOne({ phone });
  if (!record || record.otp !== otp || record.expires < new Date()) {
    return res.status(401).json({ error: 'Invalid or expired OTP' });
  }

  let user = await User.findOne({ phone });
  if (!user) {
    user = await User.create({ phone, role: 'PATIENT' });
  } else {
    user.role = 'PATIENT';
    await user.save();
  }

  const token = jwt.sign(
    { userId: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  await Otp.deleteOne({ phone });

  res.json({ token, user });
};