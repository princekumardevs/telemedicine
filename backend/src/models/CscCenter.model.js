import mongoose from 'mongoose';

const cscCenterSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    address: { type: String, required: true },
    state: { type: String, default: '' },
    pincode: { type: String, required: true, index: true },
    phone: { type: String, required: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    openHours: { type: String, default: '9:00 AM - 6:00 PM' },
    services: { type: [String], default: ['Telemedicine', 'Digital Health Records'] },
    rating: { type: Number, min: 0, max: 5, default: 4.3 },
    isOpen: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const CscCenter = mongoose.model('CscCenter', cscCenterSchema);
