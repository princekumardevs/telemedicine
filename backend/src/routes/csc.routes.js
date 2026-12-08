import express from 'express';
import mongoose from 'mongoose';
import { CscCenter } from '../models/CscCenter.model.js';
import { haversineKm } from '../utils/geo.js';
import auth from '../middleware/auth.js';
import roleAuth from '../middleware/roleAuth.js';

const router = express.Router();

const defaultCenters = [
  {
    name: 'Jan Aushadhi Common Service Center',
    address: '123 Main Street, Connaught Place, New Delhi',
    state: 'Delhi',
    pincode: '110001',
    phone: '+91-11-2345-6789',
    lat: 28.6315,
    lng: 77.2167,
    openHours: '9:00 AM - 6:00 PM',
    services: ['Telemedicine', 'Digital Services', 'Medicine', 'Health Checkup'],
    rating: 4.5,
    isOpen: true,
  },
  {
    name: 'Digital India CSC Center',
    address: '456 Gandhi Road, Daryaganj, Central Delhi',
    state: 'Delhi',
    pincode: '110002',
    phone: '+91-11-3456-7890',
    lat: 28.6448,
    lng: 77.2422,
    openHours: '8:00 AM - 8:00 PM',
    services: ['Telemedicine', 'Digital Services', 'Document Services'],
    rating: 4.2,
    isOpen: true,
  },
  {
    name: 'Seva Kendra CSC Center',
    address: '321 Lajpat Nagar, South Delhi',
    state: 'Delhi',
    pincode: '110024',
    phone: '+91-11-5678-9012',
    lat: 28.5677,
    lng: 77.2433,
    openHours: '9:00 AM - 7:00 PM',
    services: ['Telemedicine', 'Health Services', 'Government Schemes'],
    rating: 4.3,
    isOpen: true,
  },
  {
    name: 'e-Mitra Gramin CSC Kendra',
    address: '18 Station Road, Jaipur, Rajasthan',
    state: 'Rajasthan',
    pincode: '302006',
    phone: '+91-141-220-4411',
    lat: 26.9196,
    lng: 75.7878,
    openHours: '9:00 AM - 6:00 PM',
    services: ['Telemedicine', 'Health Records', 'Video Consultation Support'],
    rating: 4.4,
    isOpen: true,
  },
  {
    name: 'Maha e-Seva Telehealth CSC',
    address: '42 Shivaji Nagar, Pune, Maharashtra',
    state: 'Maharashtra',
    pincode: '411005',
    phone: '+91-20-2553-8822',
    lat: 18.5308,
    lng: 73.8475,
    openHours: '9:00 AM - 7:00 PM',
    services: ['Telemedicine', 'Medicine', 'ABHA Registration'],
    rating: 4.6,
    isOpen: true,
  },
  {
    name: 'TNeGA e-Sevai Telemedicine Center',
    address: '77 Anna Salai, Guindy, Chennai, Tamil Nadu',
    state: 'Tamil Nadu',
    pincode: '600032',
    phone: '+91-44-2250-1900',
    lat: 13.0067,
    lng: 80.2206,
    openHours: '8:30 AM - 6:30 PM',
    services: ['Telemedicine', 'Digital Health Records', 'Lab Coordination'],
    rating: 4.5,
    isOpen: true,
  },
];

// GET /api/csc?q=...&lat=...&lng=...
router.get('/', async (req, res) => {
  try {
    const count = await CscCenter.countDocuments({});
    if (count === 0) {
      await CscCenter.insertMany(defaultCenters);
    }

    const { q, lat, lng } = req.query;
    const filter = {};
    if (q && typeof q === 'string' && q.trim()) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$or = [{ name: regex }, { address: regex }, { state: regex }, { pincode: regex }];
    }

    const centers = await CscCenter.find(filter).lean();
    const userLat = lat !== undefined ? Number(lat) : NaN;
    const userLng = lng !== undefined ? Number(lng) : NaN;
    const hasCoords = !Number.isNaN(userLat) && !Number.isNaN(userLng);

    const enriched = centers.map((c) => {
      const distanceKm = hasCoords ? haversineKm(userLat, userLng, c.lat, c.lng) : null;
      return {
        id: String(c._id),
        ...c,
        distanceKm,
        distance: distanceKm !== null ? `${distanceKm} km` : c.state || 'Nearby',
      };
    });

    if (hasCoords) {
      enriched.sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
    }

    res.json({ centers: enriched });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch CSC centers.', details: err.message });
  }
});

// POST /api/csc (ADMIN)
router.post('/', auth, roleAuth('ADMIN'), async (req, res) => {
  try {
    const { name, address, state, pincode, phone, lat, lng, openHours, services } = req.body || {};
    if (!name || !address || !pincode || !phone || lat === undefined || lng === undefined) {
      return res.status(400).json({ error: 'name, address, pincode, phone, lat, lng are required.' });
    }
    const center = await CscCenter.create({
      name,
      address,
      state,
      pincode,
      phone,
      lat: Number(lat),
      lng: Number(lng),
      openHours,
      services,
    });
    res.status(201).json({ center });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create CSC center.', details: err.message });
  }
});

// DELETE /api/csc/:id (ADMIN)
router.delete('/:id', auth, roleAuth('ADMIN'), async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid CSC ID.' });
    }
    const deleted = await CscCenter.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ error: 'CSC center not found.' });
    res.json({ message: 'CSC center deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete CSC center.', details: err.message });
  }
});

export default router;
