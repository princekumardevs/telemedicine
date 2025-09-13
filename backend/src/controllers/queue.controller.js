import { DoctorQueue } from '../models/DoctorQueue.model.js';
import { Doctor } from '../models/Doctor.model.js';
import { ConsultationSession } from '../models/ConsultationSession.model.js';
import { Notification } from '../models/Notification.model.js';

// Add patient to instant consult queue
export const joinQueue = async (req, res) => {
  const { doctor, patient } = req.body;
  let queue = await DoctorQueue.findOne({ doctor });
  if (!queue) queue = await DoctorQueue.create({ doctor, queue: [] });
  queue.queue.push({ patient });
  await queue.save();
  res.json({ message: 'Added to queue', queuePosition: queue.queue.length });
};

// Doctor starts next consult (pops queue, creates session)
export const startNextConsult = async (req, res) => {
  const { doctor } = req.body;
  let queue = await DoctorQueue.findOne({ doctor }).populate('queue.patient');
  if (!queue || queue.queue.length === 0) {
    return res.json({ message: 'No patients in queue.' });
  }
  const nextPatientEntry = queue.queue.shift();
  await queue.save();
  const session = await ConsultationSession.create({
    doctor,
    patient: nextPatientEntry.patient._id,
    startedAt: new Date()
  });
  // Optionally send notification to patient (see notification function below)
  res.json({ message: 'Consult started', session, patient: nextPatientEntry.patient });
};

// End consultation, mark session completed
export const endConsult = async (req, res) => {
  const { sessionId } = req.body;
  const session = await ConsultationSession.findById(sessionId);
  if (!session) return res.status(404).json({ error: 'Session not found.' });
  session.endedAt = new Date();
  session.status = 'completed';
  await session.save();
  res.json({ message: 'Session completed', session });
};

// Get queue for doctor
export const getQueue = async (req, res) => {
  const { doctor } = req.query;
  const queue = await DoctorQueue.findOne({ doctor }).populate('queue.patient');
  res.json(queue ? queue.queue : []);
};