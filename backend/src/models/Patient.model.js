import { User } from './User.model.js';
import mongoose from 'mongoose';

const patientSchema = new mongoose.Schema({
  healthRecords: [
    {
      date: { type: Date, default: Date.now },
      description: { type: String },
      files: { type: [String], default: [] }, // URLs or file IDs
    }
  ],
  history: { type: [String], default: [] }, // e.g. previous illnesses or treatments
  allergies: { type: [String], default: [] },
  bloodGroup: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', null],
  },
  emergencyContact: {
    name: { type: String },
    phone: { type: String },
    relation: { type: String },
  },
});

export const Patient = User.discriminator('PATIENT', patientSchema);
// ^^^ Capitalized for consistency with Doctor discriminator