import { DoctorQueue } from '../models/DoctorQueue.model.js';
import { Doctor } from '../models/Doctor.model.js';
import { ConsultationSession } from '../models/ConsultationSession.model.js';
import { Notification } from '../models/Notification.model.js';
import { Patient } from '../models/Patient.model.js'; // Make sure this import is correct and the model is registered

// Add patient to instant consult queue
export const joinQueue = async (req, res) => {
  try {
    const { doctor, patient } = req.body;
    if (!doctor || !patient) {
      return res.status(400).json({ error: 'Doctor and patient are required.' });
    }
    let queue = await DoctorQueue.findOne({ doctor });
    if (!queue) queue = await DoctorQueue.create({ doctor, queue: [] });

    // Prevent duplicate in queue
    if (queue.queue.some(q => q.patient.toString() === patient)) {
      return res.status(409).json({ error: 'Patient is already in the queue.' });
    }

    queue.queue.push({ patient });
    await queue.save();
    res.status(200).json({ message: 'Added to queue', queuePosition: queue.queue.length });
  } catch (error) {
    res.status(500).json({ error: 'Failed to join queue.', details: error.message });
  }
};

// Doctor starts next consult (pops queue, creates session)
export const startNextConsult = async (req, res) => {
  try {
    const { doctor } = req.body;
    if (!doctor) return res.status(400).json({ error: 'Doctor is required.' });

    let queue = await DoctorQueue.findOne({ doctor }).populate({
      path: 'queue.patient',
      model: 'User' ,// Explicitly set model name here
      match: { __t: 'PATIENT' }
    });
    if (!queue || queue.queue.length === 0) {
      return res.status(200).json({ message: 'No patients in queue.' });
    }
    const nextPatientEntry = queue.queue.shift();
    await queue.save();

    const session = await ConsultationSession.create({
      doctor,
      patient: nextPatientEntry.patient._id, // Should be populated object now
      startedAt: new Date(),
      status: 'in-progress'
    });

    // Optionally: Notification logic here

    res.status(200).json({
      message: 'Consult started',
      session,
      patient: nextPatientEntry.patient
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to start consult.', details: error.message });
  }
};

// End consultation, mark session completed
export const endConsult = async (req, res) => {
  try {
    const { sessionId } = req.body;
    if (!sessionId) return res.status(400).json({ error: 'SessionId is required.' });

    const session = await ConsultationSession.findById(sessionId);
    if (!session) return res.status(404).json({ error: 'Session not found.' });

    session.endedAt = new Date();
    session.status = 'completed';
    await session.save();

    res.status(200).json({ message: 'Session completed', session });
  } catch (error) {
    res.status(500).json({ error: 'Failed to complete session.', details: error.message });
  }
};

// Get queue for doctor
export const getQueue = async (req, res) => {
  try {
    const { doctor } = req.query;
    if (!doctor) return res.status(400).json({ error: 'Doctor is required.' });

    const queue = await DoctorQueue.findOne({ doctor }).populate({
      path: 'queue.patient',
      model: 'User', // Use base model for discriminators
      match: { __t: 'PATIENT' } // Only match patients
    });
    res.status(200).json({
      queue: queue ? queue.queue : [],
      queueLength: queue ? queue.queue.length : 0
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch queue.', details: error.message });
  }
};