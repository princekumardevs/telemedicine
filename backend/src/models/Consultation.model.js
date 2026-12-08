import mongoose from "mongoose"

const chatMessageSchema = new mongoose.Schema({
  senderRole: { type: String, enum: ['DOCTOR', 'PATIENT'], required: true },
  senderId: { type: String, required: true },
  senderName: { type: String, default: '' },
  message: { type: String, required: true },
  type: { type: String, enum: ['text', 'file'], default: 'text' },
  fileName: String,
  fileSize: String,
  fileData: String,
  timestamp: { type: Date, default: Date.now },
});

const ConsultationSchema = new mongoose.Schema({
  appointmentId: { type: String, required: true, unique: true },
  doctorId: String,
  doctorName: String,
  patientId: String,
  patientName: String,
  startTime: { type: Date, default: Date.now },
  endedAt: Date,
  status: { type: String, enum: ['active', 'completed'], default: 'active' },
  type: String,
  consentGivenByDoctor: { type: Boolean, default: false },
  consentGivenByPatient: { type: Boolean, default: false },
  messages: { type: [chatMessageSchema], default: [] },
});

export const Consultation = mongoose.model('Consultation', ConsultationSchema);