import {Doctor} from '../models/Doctor.model.js';

// Doctor registration (no self-verification!)
export const registerDoctor = async (req, res) => {
  try {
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
      bio,
      profilePicture,         // new, optional
      availability           // array of { day, startTime, endTime }
      // status is NOT accepted from frontend!
    } = req.body;

    // Check required fields
    if (!phone || !licenseNumber) {
      return res.status(400).json({ error: 'Phone and license number are required.' });
    }
    const existing = await Doctor.findOne({ $or: [{ phone }, { licenseNumber }] });
    if (existing) {
      return res.status(409).json({ error: 'A doctor with this phone or license already exists.' });
    }

    // Build doctor data
    const doctorData = {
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
      bio,
      profilePicture,        // optional
      availability,          // optional
      role: 'DOCTOR',        // forced
      verified: false,       // always false at registration
      status: 'offline'      // forced: cannot be set on registration, always offline
    };

    const doctor = await Doctor.create(doctorData);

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