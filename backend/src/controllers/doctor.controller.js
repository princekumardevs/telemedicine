import mongoose from 'mongoose';
import { Doctor } from '../models/Doctor.model.js';
import { User } from '../models/User.model.js';
import { normalizePhone, getPhoneCandidates } from '../utils/phone.js';

export function computeNextAvailable(doctor) {
  if (doctor.status === 'online') return 'Available now';
  if (Array.isArray(doctor.availability)) {
    const enabledDays = doctor.availability.filter((slot) => slot.enabled !== false);
    if (enabledDays.length > 0) {
      const first = enabledDays[0];
      return `${first.day} ${first.startTime || '09:00'}`;
    }
  }
  return 'Check schedule';
}

// Doctor registration (no self-verification!)
export const registerDoctor = async (req, res) => {
  try {
    const {
      phone: rawPhone,
      name,
      gender,
      dob,
      email,
      speciality,
      qualifications,
      experience,
      licenseNumber,
      bio,
      profilePicture,
      availability,
      languages,
      location,
    } = req.body || {};

    const phone = normalizePhone(rawPhone);

    if (!phone || !licenseNumber || !speciality || !name) {
      return res.status(400).json({
        error: 'Name, phone, speciality, and license number are required.',
      });
    }

    const existingUser = await User.findOne({ phone: { $in: getPhoneCandidates(rawPhone) } });
    if (existingUser) {
      return res.status(409).json({ error: 'An account with this phone number already exists.' });
    }

    const existingLicense = await Doctor.findOne({ licenseNumber: licenseNumber.trim() });
    if (existingLicense) {
      return res.status(409).json({ error: 'A doctor with this license number already exists.' });
    }

    const doctorData = {
      phone,
      name: name.trim(),
      gender,
      dob,
      email: email ? email.trim() : undefined,
      speciality: speciality.trim(),
      qualifications: Array.isArray(qualifications) ? qualifications : [],
      experience: typeof experience === 'number' ? experience : Number(experience) || 0,
      licenseNumber: licenseNumber.trim(),
      bio,
      ...(profilePicture ? { profilePicture } : {}),
      ...(Array.isArray(availability) ? { availability } : {}),
      ...(Array.isArray(languages) && languages.length > 0 ? { languages } : {}),
      ...(location ? { location: location.trim() } : {}),
      role: 'DOCTOR',
      verified: false,
      status: 'offline',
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

// GET /api/doctor?speciality=...&name=...&verified=true
export const searchDoctors = async (req, res) => {
  try {
    const { speciality, name, verified } = req.query;
    const filter = { active: { $ne: false } };

    if (speciality) filter.speciality = new RegExp(speciality, 'i');
    if (name) filter.name = new RegExp(name, 'i');
    if (verified !== undefined) filter.verified = verified === 'true';

    const doctors = await Doctor.find(filter).select('-__v');
    res.json({ doctors });
  } catch (err) {
    res.status(500).json({ error: 'Failed to search doctors', details: err.message });
  }
};

export const getAllDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find({ verified: true, active: { $ne: false } }).select('-__v');

    const formattedDoctors = doctors.map((d) => ({
      id: d._id,
      _id: d._id,
      name: d.name,
      speciality: d.speciality,
      qualifications: d.qualifications || [],
      experience: d.experience || 0,
      rating: d.rating || 4.5,
      status: d.status,
      availability: d.availability || [],
      nextAvailable: computeNextAvailable(d),
      languages: d.languages || ['English'],
      verified: d.verified,
      location: d.location || '',
      profilePicture: d.profilePicture,
      queueCount: d.queueCount || 0,
      estimatedWaitTime: d.estimatedWaitTime || 'N/A',
      bio: d.bio || '',
    }));

    res.status(200).json({ doctors: formattedDoctors });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch doctors', details: err.message });
  }
};

export const getDoctorById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid doctor ID' });
    }
    const doctor = await Doctor.findById(id).select('-__v');
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }
    res.json({
      doctor: {
        ...doctor.toObject(),
        id: doctor._id,
        nextAvailable: computeNextAvailable(doctor),
      },
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch doctor', details: err.message });
  }
};
