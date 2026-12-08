import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema({
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  datetime: { type: Date, required: true },
  reason: { type: String, default: '' },
  type: {
    type: String,
    enum: ['scheduled', 'instant'],
    default: 'scheduled'
  },
  status: {
    type: String,
    enum: ['upcoming', 'scheduled', 'in-progress', 'completed', 'cancelled', 'no-show'],
    default: 'upcoming'
  },
  createdAt: { type: Date, default: Date.now }
});

export const Appointment = mongoose.model('Appointment', appointmentSchema);