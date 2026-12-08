import mongoose from 'mongoose';

const consultationNoteSchema = new mongoose.Schema(
  {
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    appointmentId: { type: String, default: '' },
    patientName: { type: String, default: 'Patient' },
    title: { type: String, default: '' },
    category: {
      type: String,
      enum: ['observation', 'diagnosis', 'treatment', 'follow-up', 'general'],
      default: 'observation',
    },
    content: { type: String, required: true },
    tags: { type: [String], default: [] },
  },
  { timestamps: true }
);

export const ConsultationNote = mongoose.model('ConsultationNote', consultationNoteSchema);
