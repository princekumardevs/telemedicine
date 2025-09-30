import express from 'express';
import { Consultation } from '../models/Consultation.model.js';

const router = express.Router();

// GET /api/consultations/:appointmentId
router.get('/:appointmentId', async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const consultation = await Consultation.findOne({ appointmentId });

    if (!consultation) {
      return res.status(404).json({ error: "Consultation not found" });
    }

    res.json(consultation);
  } catch (err) {
    console.error('Error fetching consultation:', err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/consultations
router.post('/', async (req, res) => {
  try {
    const { appointmentId, doctorId, patientId, doctorName, patientName, startTime, type } = req.body;
    if (!appointmentId) return res.status(400).json({ error: "appointmentId is required" });

    let consultation = await Consultation.findOne({ appointmentId });
    if (!consultation) {
      consultation = await Consultation.create({
        appointmentId,
        doctorId,
        patientId,
        doctorName,
        patientName,
        startTime,
        type
      });
    }
    res.status(200).json(consultation);
  } catch (err) {
    console.error('Error creating consultation:', err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;