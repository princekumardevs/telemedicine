import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient' },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
    type: { type: String, required: true },
    title: { type: String, default: 'Notification' },
    message: { type: String, required: true },
    sent: { type: Boolean, default: false },
    read: { type: Boolean, default: false },
    link: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Notification = mongoose.model('Notification', notificationSchema);
