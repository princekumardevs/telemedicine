import express from 'express';
import mongoose from 'mongoose';
import authMiddleware from '../middleware/auth.js';
import roleAuth from '../middleware/roleAuth.js';
import { ConsultationNote } from '../models/ConsultationNote.model.js';
import { User } from '../models/User.model.js';

const router = express.Router();

// GET /api/notes (DOCTOR)
router.get('/', authMiddleware, roleAuth('DOCTOR'), async (req, res) => {
  try {
    const filter = { doctor: req.user._id };
    if (req.query.patientId && mongoose.Types.ObjectId.isValid(req.query.patientId)) {
      filter.patient = req.query.patientId;
    }
    if (req.query.appointmentId) {
      filter.appointmentId = String(req.query.appointmentId);
    }

    const notes = await ConsultationNote.find(filter)
      .populate('patient', 'name phone')
      .sort({ createdAt: -1 });

    res.json({ notes });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch notes.', details: err.message });
  }
});

// POST /api/notes (DOCTOR)
router.post('/', authMiddleware, roleAuth('DOCTOR'), async (req, res) => {
  try {
    const { patientId, patientName, appointmentId, title, category, content, tags } =
      req.body || {};

    if (!content || !String(content).trim()) {
      return res.status(400).json({ error: 'Note content is required.' });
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

    const note = await ConsultationNote.create({
      doctor: req.user._id,
      patient: validPatientId,
      appointmentId: appointmentId || '',
      patientName: resolvedPatientName,
      title: title || '',
      category: ['observation', 'diagnosis', 'treatment', 'follow-up', 'general'].includes(category)
        ? category
        : 'observation',
      content: String(content).trim(),
      tags: Array.isArray(tags) ? tags : [],
    });

    res.status(201).json({ note });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create note.', details: err.message });
  }
});

// PATCH /api/notes/:id (DOCTOR)
router.patch('/:id', authMiddleware, roleAuth('DOCTOR'), async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid note ID.' });
    }

    const note = await ConsultationNote.findOne({ _id: id, doctor: req.user._id });
    if (!note) return res.status(404).json({ error: 'Note not found.' });

    const { title, category, content, tags } = req.body || {};
    if (typeof title === 'string') note.title = title;
    if (['observation', 'diagnosis', 'treatment', 'follow-up', 'general'].includes(category)) {
      note.category = category;
    }
    if (typeof content === 'string' && content.trim()) note.content = content.trim();
    if (Array.isArray(tags)) note.tags = tags;

    await note.save();
    res.json({ note });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update note.', details: err.message });
  }
});

// DELETE /api/notes/:id (DOCTOR)
router.delete('/:id', authMiddleware, roleAuth('DOCTOR'), async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid note ID.' });
    }
    const deleted = await ConsultationNote.findOneAndDelete({ _id: id, doctor: req.user._id });
    if (!deleted) return res.status(404).json({ error: 'Note not found.' });
    res.json({ message: 'Note deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete note.', details: err.message });
  }
});

export default router;
