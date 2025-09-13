import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
  type: { type: String, required: true }, // 'appointment-reminder', 'doctor-online', etc.
  sent: { type: Boolean, default: false },
  message: String,
  timestamp: { type: Date, default: Date.now }
});

export const Notification = mongoose.model('Notification', notificationSchema);