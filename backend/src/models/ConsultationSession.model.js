import mongoose from 'mongoose';

const consultationSessionSchema = new mongoose.Schema({
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  startedAt: { type: Date, default: Date.now },
  endedAt: Date,
  status: { type: String, enum: ['active', 'completed'], default: 'active' }
});

export const ConsultationSession = mongoose.model('ConsultationSession', consultationSessionSchema);