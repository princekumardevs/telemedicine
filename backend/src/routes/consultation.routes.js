import express from 'express';
import mongoose from 'mongoose';
import authMiddleware from '../middleware/auth.js';
import { Consultation } from '../models/Consultation.model.js';
import { Appointment } from '../models/Appointment.model.js';
import { Doctor } from '../models/Doctor.model.js';
import { Patient } from '../models/Patient.model.js';

const router = express.Router();

// GET /api/consultations/:appointmentId
router.get('/:appointmentId', authMiddleware, async (req, res) => {
  try {
    const { appointmentId } = req.params;
    let consultation = await Consultation.findOne({ appointmentId });

    // Auto-bootstrap consultation record if appointmentId matches a valid Appointment
    if (!consultation && mongoose.Types.ObjectId.isValid(appointmentId)) {
      const apt = await Appointment.findById(appointmentId)
        .populate('doctor', 'name speciality')
        .populate('patient', 'name phone gender dob allergies history');
      if (apt) {
        consultation = await Consultation.create({
          appointmentId,
          doctorId: apt.doctor?._id?.toString(),
          doctorName: apt.doctor?.name || 'Doctor',
          patientId: apt.patient?._id?.toString(),
          patientName: apt.patient?.name || 'Patient',
          startTime: apt.datetime || new Date(),
          status: 'active',
          type: apt.type || 'scheduled',
        });
      }
    }

    if (!consultation) {
      return res.status(404).json({ error: 'Consultation not found' });
    }

    // Verify caller participates in this consultation
    const userId = req.user._id.toString();
    if (
      req.user.role !== 'ADMIN' &&
      consultation.doctorId &&
      consultation.patientId &&
      consultation.doctorId !== userId &&
      consultation.patientId !== userId
    ) {
      return res.status(403).json({ error: 'Access denied to this consultation.' });
    }

    // Attach enriched patient/doctor summary for consultation room UI
    let patientDetails = null;
    if (consultation.patientId && mongoose.Types.ObjectId.isValid(consultation.patientId)) {
      patientDetails = await Patient.findById(consultation.patientId).select(
        'name phone gender dob allergies history bloodGroup'
      );
    }
    let doctorDetails = null;
    if (consultation.doctorId && mongoose.Types.ObjectId.isValid(consultation.doctorId)) {
      doctorDetails = await Doctor.findById(consultation.doctorId).select(
        'name speciality qualifications experience languages profilePicture'
      );
    }

    res.json({
      ...consultation.toObject(),
      patientDetails,
      doctorDetails,
    });
  } catch (err) {
    console.error('Error fetching consultation:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/consultations
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { appointmentId, doctorId, patientId, doctorName, patientName, startTime, type } =
      req.body || {};
    if (!appointmentId) return res.status(400).json({ error: 'appointmentId is required' });

    let consultation = await Consultation.findOne({ appointmentId });
    if (!consultation) {
      const resolvedPatientId =
        patientId || (req.user.role === 'PATIENT' ? req.user._id.toString() : undefined);
      const resolvedDoctorId =
        doctorId || (req.user.role === 'DOCTOR' ? req.user._id.toString() : undefined);

      consultation = await Consultation.create({
        appointmentId,
        doctorId: resolvedDoctorId,
        patientId: resolvedPatientId,
        doctorName: doctorName || 'Doctor',
        patientName: patientName || (req.user.role === 'PATIENT' ? req.user.name : 'Patient'),
        startTime: startTime || new Date(),
        status: 'active',
        type: type || 'scheduled',
      });
    }
    res.status(200).json(consultation);
  } catch (err) {
    console.error('Error creating consultation:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PATCH /api/consultations/:appointmentId/consent
router.patch('/:appointmentId/consent', authMiddleware, async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const update =
      req.user.role === 'DOCTOR'
        ? { consentGivenByDoctor: true }
        : { consentGivenByPatient: true };

    const consultation = await Consultation.findOneAndUpdate(
      { appointmentId },
      update,
      { new: true }
    );
    if (!consultation) return res.status(404).json({ error: 'Consultation not found' });
    res.json(consultation);
  } catch (err) {
    res.status(500).json({ error: 'Failed to record consent' });
  }
});

// POST /api/consultations/:appointmentId/messages
router.post('/:appointmentId/messages', authMiddleware, async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const { message, type, fileName, fileSize, fileData } = req.body || {};
    if (!message) return res.status(400).json({ error: 'Message is required' });

    const entry = {
      senderRole: req.user.role === 'DOCTOR' ? 'DOCTOR' : 'PATIENT',
      senderId: req.user._id.toString(),
      senderName: req.user.name || req.user.role,
      message,
      type: type === 'file' ? 'file' : 'text',
      fileName,
      fileSize,
      fileData,
      timestamp: new Date(),
    };

    const consultation = await Consultation.findOneAndUpdate(
      { appointmentId },
      { $push: { messages: entry } },
      { new: true }
    );
    if (!consultation) return res.status(404).json({ error: 'Consultation not found' });

    res.status(201).json(consultation.messages[consultation.messages.length - 1]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to save message' });
  }
});

// PATCH /api/consultations/:appointmentId/end
router.patch('/:appointmentId/end', authMiddleware, async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const consultation = await Consultation.findOneAndUpdate(
      { appointmentId },
      { status: 'completed', endedAt: new Date() },
      { new: true }
    );

    if (mongoose.Types.ObjectId.isValid(appointmentId)) {
      await Appointment.findByIdAndUpdate(appointmentId, { status: 'completed' });
    }

    if (consultation?.doctorId && mongoose.Types.ObjectId.isValid(consultation.doctorId)) {
      await Doctor.findByIdAndUpdate(consultation.doctorId, { status: 'online' });
    }

    if (!consultation) return res.status(404).json({ error: 'Consultation not found' });
    res.json(consultation);
  } catch (err) {
    res.status(500).json({ error: 'Failed to end consultation' });
  }
});

export default router;
