import {User} from './User.model.js';
import mongoose from 'mongoose';

const patientSchema = new mongoose.Schema({
  healthRecords: [
    {
      date: Date,
      description: String,
      files: [String], // URLs or file IDs
    }
  ],
  history: [String], // e.g. previous illnesses or treatments
  allergies: [String],
  bloodGroup: String,
  emergencyContact: {
    name: String,
    phone: String,
    relation: String,
  },
});
export const Patient = User.discriminator('Patient',patientSchema)
