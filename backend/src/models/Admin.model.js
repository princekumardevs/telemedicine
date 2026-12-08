import { User } from './User.model.js';
import mongoose from 'mongoose';

const adminSchema = new mongoose.Schema({
  permissions: [String], // e.g., ['manage_users', 'view_reports']
  staffId: String
});

export const Admin = User.discriminator('ADMIN',adminSchema)

