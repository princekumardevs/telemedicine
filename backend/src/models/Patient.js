import User from './User.js';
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

export default User.discriminator('PATIENT', patientSchema);