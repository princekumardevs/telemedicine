import mongoose from 'mongoose';

const symptomSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  symptoms: [{ type: String }], // array of symptom ids (match your frontend)
  additionalInfo: String,
  duration: String,
  severity: String,
  createdAt: { type: Date, default: Date.now }
});
export const Symptom = mongoose.model('Symptom', symptomSchema);