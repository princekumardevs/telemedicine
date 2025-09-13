import {Symptom} from '../models/Symptom.model.js'
import {symptomToSpeciality} from "../config/symptomToSpeciality.js"
// POST /api/patient/symptoms
export const submitSymptoms = async (req, res) => {
  try {
    const { answers } = req.body;
    if (!answers || !Array.isArray(answers) || answers.length === 0)
      return res.status(400).json({ error: 'Answers are required.' });

    const symptom = await Symptom.create({
      userId: req.user._id,
      answers,
    });
    res.status(201).json({ message: 'Symptoms submitted', symptomId: symptom._id });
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

export const getSuggestedSpecialities = (req, res) => {
  try {
    const { answers } = req.body;
    if (!answers || !Array.isArray(answers) || answers.length === 0)
      return res.status(400).json({ error: 'Answers are required.' });

    const foundSpecialities = new Set();
    answers.forEach(({ answer }) => {
      if (!answer) return;
      Object.keys(symptomToSpeciality).forEach(symptom => {
        if (answer.toLowerCase().includes(symptom)) {
          symptomToSpeciality[symptom].forEach(spec => foundSpecialities.add(spec));
        }
      });
    });
    res.json({ specialities: Array.from(foundSpecialities) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to get suggested specialities', details: err.message });
  }
};