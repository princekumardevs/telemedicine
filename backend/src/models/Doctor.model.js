import { User } from './User.model.js';
import mongoose from 'mongoose';

const doctorSchema = new mongoose.Schema({
  speciality: { type: String, required: true, index: true },
  qualifications: { type: [String], default: [] },
  experience: { type: Number, min: 0 },
  licenseNumber: { type: String, required: true, unique: true },
  clinic: { type: String },
  timings: { type: String },
  bio: { type: String },
  verified: { type: Boolean, default: false },
  // profilePicture: { type: String }, // optional
});

// Discriminator value should be 'DOCTOR' to match the 'role' field and enum in User
export const Doctor = User.discriminator('DOCTOR', doctorSchema);