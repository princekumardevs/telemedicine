import {Doctor} from '../models/Doctor.model.js';

// Doctor registration (no self-verification!)
export const registerDoctor = async (req, res) => {
  try {
    // Only required fields here, add more as needed
    const {
      phone,
      name,
      gender,
      dob,
      email,
      speciality,
      qualifications,
      experience,
      licenseNumber,
      clinic,
      timings,
      bio,
    } = req.body;

    // Check phone, license uniqueness
    if (!phone || !licenseNumber) {
      return res.status(400).json({ error: 'Phone and license number are required.' });
    }
    const existing = await Doctor.findOne({ $or: [{ phone }, { licenseNumber }] });
    if (existing) {
      return res.status(409).json({ error: 'A doctor with this phone or license already exists.' });
    }

    // Create doctor (role and verified forced by backend)
    const doctor = await Doctor.create({
      phone,
      name,
      gender,
      dob,
      email,
      speciality,
      qualifications,
      experience,
      licenseNumber,
      clinic,
      timings,
      bio,
      role: 'DOCTOR',
      verified: false, // default, cannot be set from frontend
    });

    res.status(201).json({
      message: 'Doctor registered. Awaiting admin verification.',
      doctorId: doctor._id,
    });
  } catch (err) {
    res.status(500).json({ error: 'Registration failed.', details: err.message });
  }
};

// GET /api/doctors?speciality=...&name=...&verified=true
export const searchDoctors = async (req, res) => {
  try {
    const { speciality, name, verified } = req.query;
    const filter = {};

    if (speciality) filter.speciality = new RegExp(speciality, 'i');
    if (name) filter.name = new RegExp(name, 'i');
    if (verified !== undefined) filter.verified = verified === 'true';

    const doctors = await Doctor.find(filter);
    res.json({ doctors });
  } catch (err) {
    res.status(500).json({ error: 'Failed to search doctors', details: err.message });
  }
};