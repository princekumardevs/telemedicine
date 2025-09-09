import User from './User.js';
import mongoose from 'mongoose';

const doctorSchema = new mongoose.Schema({
  specialization: String,
  qualifications: [String],
  experience: Number, // years
  licenseNumber: String,
  clinic: String,
  timings: String,
  bio: String,
  verified: { type: Boolean, default: false }
});

export default User.discriminator('DOCTOR', doctorSchema);