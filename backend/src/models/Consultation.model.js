import mongoose from "mongoose"

const ConsultationSchema = new mongoose.Schema({
  appointmentId: { type: String, required: true, unique: true },
  doctorId: String,
  doctorName: String,
  patientId: String,
  patientName: String,
  startTime: Date,
  type: String,
  // Add any other fields you need
});

export const Consultation = mongoose.model('Consultation', ConsultationSchema);