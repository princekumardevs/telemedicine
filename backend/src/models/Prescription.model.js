import mongoose from 'mongoose';

const medicationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    dosage: { type: String, required: true },
    frequency: { type: String, required: true },
    duration: { type: String, required: true },
    instructions: { type: String, default: '' },
  },
  { _id: false }
);

const prescriptionSchema = new mongoose.Schema(
  {
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    appointmentId: { type: String, default: '' },
    patientName: { type: String, default: 'Patient' },
    doctorName: { type: String, default: 'Doctor' },
    diagnosis: { type: String, required: true },
    medications: { type: [medicationSchema], default: [] },
    notes: { type: String, default: '' },
    status: {
      type: String,
      enum: ['draft', 'issued', 'sent'],
      default: 'issued',
    },
    issuedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Prescription = mongoose.model('Prescription', prescriptionSchema);
