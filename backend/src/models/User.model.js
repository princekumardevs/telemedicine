import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  phone: { type: String, unique: true, required: true },
  name: String,
  gender: String,
  dob: Date,
  email: { type: String, unique: true, sparse: true },
  role: { type: String, enum: ['PATIENT', 'DOCTOR', 'ADMIN'], required: true },
}, { discriminatorKey: 'role', timestamps: true });

export const User = mongoose.model('User', userSchema)
