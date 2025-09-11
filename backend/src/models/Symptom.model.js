import mongoose from 'mongoose';

const symptomSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  answers: [
    {
      question: String,
      answer: String,
    }
  ],
  createdAt: { type: Date, default: Date.now }
});
export const Symptom = mongoose.model('Symptom',symptomSchema)

