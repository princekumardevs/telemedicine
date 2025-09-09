import mongoose from 'mongoose';

const otpSchema = new mongoose.Schema({
  phone: { type: String, unique: true, required: true },
  otp: { type: String, required: true },
  expires: { type: Date, required: true },
});

export default mongoose.model('Otp', otpSchema);