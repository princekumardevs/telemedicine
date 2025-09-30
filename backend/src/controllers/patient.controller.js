import { Symptom } from '../models/Symptom.model.js';
import { Doctor } from '../models/Doctor.model.js';
import { symptomToSpeciality } from "../config/symptomToSpeciality.js";

// POST /api/patient/symptoms
export const submitSymptoms = async (req, res) => {
  try {
    const { symptoms, additionalInfo, duration, severity } = req.body;
    if ((!symptoms || !Array.isArray(symptoms) || symptoms.length === 0) &&
        (!additionalInfo || !duration || !severity)) {
      return res.status(400).json({ error: 'Symptoms or additional details are required.' });
    }

    // Save the symptoms
    const symptom = await Symptom.create({
      userId: req.user._id,
      symptoms,
      additionalInfo,
      duration,
      severity,
    });

    // Optionally: suggest specialities based on mapped ids (if you want)
    // Otherwise, just acknowledge receipt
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
    const { symptoms } = req.body
    if (!symptoms || !Array.isArray(symptoms) || symptoms.length === 0) {
      return res.status(400).json({ error: "Symptoms are required." })
    }

    // Collect all specialities for the given symptoms
    const foundSpecialities = new Set()
    symptoms.forEach((symptomId) => {
      const mapped = symptomToSpeciality[symptomId]
      if (mapped) mapped.forEach((s) => foundSpecialities.add(s))
    })

    if (foundSpecialities.size === 0)
      return res.status(200).json({ doctors: [], specialities: [] })

    // Find verified doctors in any of the specialities
    const doctors = await Doctor.find({
      speciality: { $in: Array.from(foundSpecialities) },
      verified: true,
    }).select("-password") // do not return password hash or sensitive data

    // Format for frontend
    // Inside formattedDoctors mapping
    const formattedDoctors = doctors.map((d) => ({
      id: d._id,
      name: d.name,
      speciality: d.speciality,
      experience: d.experience,
      rating: d.rating || 4.5, // or remove if you want
      availability: d.status,
      nextAvailable: getNextAvailableString(d.availability),
      languages: d.languages || ['English'],
      verified: d.verified,
      profilePicture: d.profilePicture,
    }))

    res.json({
      doctors: formattedDoctors,
      specialities: Array.from(foundSpecialities)
    })
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch suggested doctors", details: err.message })
  }
}

// Helper (you may want to implement proper availability logic)
function getNextAvailableString(availabilityArr) {
  // Placeholder: always "Available now"
  if (!availabilityArr || !Array.isArray(availabilityArr) || availabilityArr.length === 0) return "Check schedule"
  return "Available now"
}