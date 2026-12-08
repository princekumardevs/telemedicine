import express from 'express';
import mongoose from 'mongoose';
import authMiddleware from '../middleware/auth.js';
import roleAuth from '../middleware/roleAuth.js';
import { MedicalRecord } from '../models/MedicalRecord.model.js';

const router = express.Router();

// GET /api/records
router.get('/', authMiddleware, async (req, res) => {
  try {
    const filter = {};
    if (req.user.role === 'PATIENT') {
      filter.patient = req.user._id;
    } else if (req.user.role === 'DOCTOR' || req.user.role === 'ADMIN') {
      if (req.query.patientId && mongoose.Types.ObjectId.isValid(req.query.patientId)) {
        filter.patient = req.query.patientId;
      } else {
        return res.status(400).json({ error: 'patientId query parameter is required.' });
      }
    } else {
      return res.status(403).json({ error: 'Access denied.' });
    }

    const records = await MedicalRecord.find(filter).sort({ uploadedAt: -1, createdAt: -1 });
    res.json({ records });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch medical records.', details: err.message });
  }
});

// POST /api/records (PATIENT)
router.post('/', authMiddleware, roleAuth('PATIENT'), async (req, res) => {
  try {
    const { title, category, fileName, mimeType, fileSize, fileData, notes } = req.body || {};
    if (!title || !fileName || !fileData) {
      return res.status(400).json({ error: 'Title, fileName, and fileData are required.' });
    }

    const record = await MedicalRecord.create({
      patient: req.user._id,
      title: String(title).trim(),
      category: ['Lab Report', 'Imaging', 'Prescription', 'Discharge Summary', 'Other'].includes(category)
        ? category
        : 'Lab Report',
      fileName: String(fileName).trim(),
      mimeType: mimeType || 'application/octet-stream',
      fileSize: fileSize || '',
      fileData,
      notes: notes || '',
      uploadedAt: new Date(),
    });

    res.status(201).json({ record });
  } catch (err) {
    res.status(500).json({ error: 'Failed to upload medical record.', details: err.message });
  }
});

// DELETE /api/records/:id (PATIENT)
router.delete('/:id', authMiddleware, roleAuth('PATIENT'), async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid record ID.' });
    }
    const deleted = await MedicalRecord.findOneAndDelete({ _id: id, patient: req.user._id });
    if (!deleted) return res.status(404).json({ error: 'Record not found.' });
    res.json({ message: 'Record deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete record.', details: err.message });
  }
});

export default router;
