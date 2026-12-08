import { Symptom } from '../models/Symptom.model.js';
import { Doctor } from '../models/Doctor.model.js';
import { symptomToSpeciality } from '../config/symptomToSpeciality.js';
import { computeNextAvailable } from './doctor.controller.js';

// POST /api/patient/symptoms
export const submitSymptoms = async (req, res) => {
  try {
    const { symptoms, additionalInfo, duration, severity } = req.body || {};
    const hasSymptoms = Array.isArray(symptoms) && symptoms.length > 0;
    const hasAdditional = typeof additionalInfo === 'string' && additionalInfo.trim().length > 0;

    if (!hasSymptoms && !hasAdditional) {
      return res.status(400).json({ error: 'Symptoms or additional details are required.' });
    }

    const symptom = await Symptom.create({
      userId: req.user._id,
      symptoms: hasSymptoms ? symptoms : [],
      additionalInfo: hasAdditional ? additionalInfo.trim() : '',
      duration: duration || '',
      severity: severity || '',
    });

    res.status(201).json({
      message: 'Symptoms submitted',
      symptomId: symptom._id,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit symptoms', details: err.message });
  }
};

// GET /api/patient/symptoms
export const getSymptomsHistory = async (req, res) => {
  try {
    const symptoms = await Symptom.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ symptoms });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch symptoms', details: err.message });
  }
};

// POST /api/patient/suggested-doctors
export const suggestedDoctors = async (req, res) => {
  try {
    const { symptoms, additionalInfo } = req.body || {};
    const hasSymptoms = Array.isArray(symptoms) && symptoms.length > 0;
    const hasAdditional = typeof additionalInfo === 'string' && additionalInfo.trim().length > 0;

    if (!hasSymptoms && !hasAdditional) {
      return res.status(400).json({ error: 'Symptoms or description are required.' });
    }

    const foundSpecialities = new Set();
    if (hasSymptoms) {
      symptoms.forEach((symptomId) => {
        const mapped = symptomToSpeciality[symptomId];
        if (mapped) mapped.forEach((s) => foundSpecialities.add(s));
      });
    }

    // Fallback to General Medicine if user entered free-text symptoms only
    if (foundSpecialities.size === 0 && hasAdditional) {
      foundSpecialities.add('General Medicine');
    }

    if (foundSpecialities.size === 0) {
      return res.status(200).json({ doctors: [], specialities: [] });
    }

    const doctors = await Doctor.find({
      speciality: { $in: Array.from(foundSpecialities) },
      verified: true,
      active: { $ne: false },
    }).select('-__v');

    const formattedDoctors = doctors.map((d) => ({
      id: d._id,
      _id: d._id,
      name: d.name,
      speciality: d.speciality,
      qualifications: d.qualifications || [],
      experience: d.experience || 0,
      rating: d.rating || 4.5,
      status: d.status,
      availability: d.status,
      schedule: d.availability || [],
      nextAvailable: computeNextAvailable(d),
      languages: d.languages || ['English'],
      verified: d.verified,
      location: d.location || '',
      profilePicture: d.profilePicture,
      queueCount: d.queueCount || 0,
    }));

    res.json({
      doctors: formattedDoctors,
      specialities: Array.from(foundSpecialities),
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch suggested doctors', details: err.message });
  }
};
