import { User } from './User.model.js';
import mongoose from 'mongoose';

const doctorSchema = new mongoose.Schema({
  speciality: { type: String, required: true, index: true },
  qualifications: { type: [String], default: [] },
  experience: { type: Number, min: 0 },
  licenseNumber: { type: String, required: true, unique: true },
  bio: { type: String },
  verified: { type: Boolean, default: false },
  profilePicture: { type: String, default: 'https://drfootpain.com/wp-content/uploads/2023/08/doctor-placeholder-1.png' },
  status: { type: String, enum: ['online', 'busy', 'offline'], default: 'offline', index: true },
  rating: { type: Number, min: 0, max: 5, default: 4.5 }, // Added rating for frontend
  languages: { type: [String], default: ['English'] },     // Added languages for frontend
  location: { type: String, default: '' },                 // Added location for frontend
  queueCount: { type: Number, default: 0 },                // Added queueCount for frontend
  estimatedWaitTime: { type: String, default: 'N/A' }      // Added estimatedWaitTime for frontend
});

// Discriminator value should be 'DOCTOR'
export const Doctor = User.discriminator('DOCTOR', doctorSchema);