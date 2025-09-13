import { User } from './User.model.js';
import mongoose from 'mongoose';

const doctorSchema = new mongoose.Schema({
  speciality: { type: String, required: true, index: true },
  qualifications: { type: [String], default: [] },
  experience: { type: Number, min: 0 },
  licenseNumber: { type: String, required: true, unique: true },
  clinic: { type: String },
  availability: [
    {
      day: { type: String, required: true }, // e.g., "Monday"
      startTime: { type: String, required: true }, // "09:00"
      endTime: { type: String, required: true }    // "17:00"
    }
  ],
  bio: { type: String },
  verified: { type: Boolean, default: false },
  profilePicture: { type: String , default: 'https://drfootpain.com/wp-content/uploads/2023/08/doctor-placeholder-1.png'}, // URL to image
  status: { type: String, enum: ['online', 'busy', 'offline'], default: 'offline', index: true }

});

// Discriminator value should be 'DOCTOR' to match the 'role' field and enum in User
export const Doctor = User.discriminator('DOCTOR', doctorSchema);