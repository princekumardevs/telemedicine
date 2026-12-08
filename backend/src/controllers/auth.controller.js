import { User } from '../models/User.model.js';
import { Patient } from '../models/Patient.model.js';
import { Otp } from '../models/Otp.model.js';
import { generateOTP } from '../services/otp.service.js';
import { sendSMS } from '../services/sms.service.js';
import { normalizePhone, getPhoneCandidates } from '../utils/phone.js';
import jwt from 'jsonwebtoken';

export const sendOtp = async (req, res) => {
  try {
    const rawPhone = req.body?.phone;
    const phone = normalizePhone(rawPhone);
    if (!phone) return res.status(400).json({ error: 'Phone is required' });

    const existingUser = await User.findOne({ phone: { $in: getPhoneCandidates(rawPhone) } });
    if (existingUser && existingUser.role !== 'PATIENT') {
      return res.status(403).json({
        error: `This phone number is registered as ${existingUser.role.toLowerCase()}. Please use the appropriate portal.`,
      });
    }

    const otp = generateOTP();
    const expires = new Date(Date.now() + 5 * 60 * 1000);

    await Otp.findOneAndUpdate(
      { phone },
      { otp, expires },
      { upsert: true, new: true }
    );

    const smsResult = await sendSMS(phone, `Your OTP for Telemedicine App is: ${otp}`);
    res.json({ message: 'OTP sent!', ...(smsResult?.devMode ? { devMode: true } : {}) });
  } catch (err) {
    console.error('sendOtp error:', err);
    res.status(500).json({ error: 'Failed to send OTP. Try again.' });
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const rawPhone = req.body?.phone;
    const { otp } = req.body || {};
    const phone = normalizePhone(rawPhone);
    if (!phone || !otp) return res.status(400).json({ error: 'Phone and OTP required' });

    const candidates = getPhoneCandidates(rawPhone);
    const record = await Otp.findOne({ phone: { $in: candidates } });
    if (!record || record.otp !== String(otp).trim() || record.expires < new Date()) {
      return res.status(401).json({ error: 'Invalid or expired OTP' });
    }

    let user = await User.findOne({ phone: { $in: candidates } });
    if (!user) {
      user = await Patient.create({ phone, role: 'PATIENT' });
    } else if (user.role !== 'PATIENT') {
      return res.status(403).json({
        error: `This phone number is registered as ${user.role.toLowerCase()}. Please use the appropriate portal.`,
      });
    } else if (user.active === false) {
      return res.status(403).json({ error: 'Your account has been deactivated by admin.' });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ error: 'Server JWT_SECRET is not configured.' });
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    await Otp.deleteMany({ phone: { $in: candidates } });

    res.json({ token, user, patient: user });
  } catch (err) {
    console.error('verifyOtp error:', err);
    res.status(500).json({ error: 'OTP verification failed.' });
  }
};
