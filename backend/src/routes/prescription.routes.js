import express from 'express';
import mongoose from 'mongoose';
import authMiddleware from '../middleware/auth.js';
import roleAuth from '../middleware/roleAuth.js';
import { Prescription } from '../models/Prescription.model.js';
import { User } from '../models/User.model.js';

const router = express.Router();

// GET /api/prescriptions
router.get('/', authMiddleware, async (req, res) => {
  try {
    const filter = {};
    if (req.user.role === 'DOCTOR') {
      filter.doctor = req.user._id;
      if (req.query.patientId && mongoose.Types.ObjectId.isValid(req.query.patientId)) {
        filter.patient = req.query.patientId;
      }
    } else if (req.user.role === 'PATIENT') {
      filter.patient = req.user._id;
    } else if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Access denied.' });
    }

    if (req.query.appointmentId) {
      filter.appointmentId = String(req.query.appointmentId);
    }

    const prescriptions = await Prescription.find(filter)
      .populate('doctor', 'name speciality licenseNumber')
      .populate('patient', 'name phone gender dob')
      .sort({ issuedAt: -1, createdAt: -1 });

    res.json({ prescriptions });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch prescriptions.', details: err.message });
  }
});

// POST /api/prescriptions (DOCTOR)
router.post('/', authMiddleware, roleAuth('DOCTOR'), async (req, res) => {
  try {
    const { patientId, patientName, appointmentId, diagnosis, medications, notes, status } =
      req.body || {};

    if (!diagnosis || !Array.isArray(medications) || medications.length === 0) {
      return res.status(400).json({ error: 'Diagnosis and at least one medication are required.' });
    }

    let resolvedPatientName = patientName || 'Patient';
    let validPatientId = undefined;
    if (patientId && mongoose.Types.ObjectId.isValid(patientId)) {
      const patientDoc = await User.findById(patientId).select('name');
      if (patientDoc) {
        validPatientId = patientDoc._id;
        if (!patientName && patientDoc.name) resolvedPatientName = patientDoc.name;
      }
    }

    const prescription = await Prescription.create({
      doctor: req.user._id,
      patient: validPatientId,
      appointmentId: appointmentId || '',
      patientName: resolvedPatientName,
      doctorName: req.user.name || 'Doctor',
      diagnosis: diagnosis.trim(),
      medications,
      notes: notes || '',
      status: ['draft', 'issued', 'sent'].includes(status) ? status : 'issued',
      issuedAt: new Date(),
    });

    res.status(201).json({ prescription });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create prescription.', details: err.message });
  }
});

// PATCH /api/prescriptions/:id (DOCTOR)
router.patch('/:id', authMiddleware, roleAuth('DOCTOR'), async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid prescription ID.' });
    }

    const prescription = await Prescription.findOne({ _id: id, doctor: req.user._id });
    if (!prescription) {
      return res.status(404).json({ error: 'Prescription not found.' });
    }

    const { diagnosis, medications, notes, status } = req.body || {};
    if (diagnosis) prescription.diagnosis = diagnosis;
    if (Array.isArray(medications)) prescription.medications = medications;
    if (typeof notes === 'string') prescription.notes = notes;
    if (['draft', 'issued', 'sent'].includes(status)) prescription.status = status;

    await prescription.save();
    res.json({ prescription });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update prescription.', details: err.message });
  }
});

export default router;
