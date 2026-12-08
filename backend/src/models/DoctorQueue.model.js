import mongoose from 'mongoose';

const queueEntrySchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  reason: { type: String, default: '' },
  requestedAt: { type: Date, default: Date.now },
  notified: { type: Boolean, default: false }
});

const doctorQueueSchema = new mongoose.Schema({
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true, unique: true },
  queue: [queueEntrySchema]
});

export const DoctorQueue = mongoose.model('DoctorQueue', doctorQueueSchema);