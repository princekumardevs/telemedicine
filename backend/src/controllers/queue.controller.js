import mongoose from 'mongoose';
import { DoctorQueue } from '../models/DoctorQueue.model.js';
import { Doctor } from '../models/Doctor.model.js';
import { ConsultationSession } from '../models/ConsultationSession.model.js';
import { Consultation } from '../models/Consultation.model.js';
import { createNotification } from './notification.controller.js';
import '../models/Patient.model.js';

async function syncDoctorQueueStats(doctorId, queueLength) {
  const estimatedWaitTime = queueLength > 0 ? `${queueLength * 8}-${queueLength * 12} mins` : 'N/A';
  await Doctor.findByIdAndUpdate(doctorId, {
    queueCount: queueLength,
    estimatedWaitTime,
  });
}

function emitQueueUpdate(req, doctorId, extra = {}) {
  const io = req.app?.get('io');
  if (io) {
    io.to(`queue:${doctorId}`).emit('queue-updated', { doctorId: String(doctorId), ...extra });
  }
}

// Add patient to instant consult queue
export const joinQueue = async (req, res) => {
  try {
    const doctorId = req.body?.doctor;
    const patientId = req.user.role === 'PATIENT' ? req.user._id.toString() : req.body?.patient;
    const reason = typeof req.body?.reason === 'string' ? req.body.reason.trim() : '';

    if (!doctorId || !patientId) {
      return res.status(400).json({ error: 'Doctor and patient are required.' });
    }
    if (!mongoose.Types.ObjectId.isValid(doctorId) || !mongoose.Types.ObjectId.isValid(patientId)) {
      return res.status(400).json({ error: 'Invalid doctor or patient ID.' });
    }

    const doctor = await Doctor.findOne({ _id: doctorId, verified: true });
    if (!doctor) {
      return res.status(404).json({ error: 'Verified doctor not found.' });
    }

    let queue = await DoctorQueue.findOne({ doctor: doctorId });
    if (!queue) queue = await DoctorQueue.create({ doctor: doctorId, queue: [] });

    const existingIdx = queue.queue.findIndex((q) => q.patient.toString() === patientId);
    if (existingIdx !== -1) {
      return res.status(200).json({
        message: 'Already in queue',
        queuePosition: existingIdx + 1,
      });
    }

    queue.queue.push({ patient: patientId, reason });
    await queue.save();
    await syncDoctorQueueStats(doctorId, queue.queue.length);
    emitQueueUpdate(req, doctorId);

    res.status(200).json({
      message: 'Added to queue',
      queuePosition: queue.queue.length,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to join queue.', details: error.message });
  }
};

// Patient leaves queue (or Doctor removes patient)
export const leaveQueue = async (req, res) => {
  try {
    const doctorId = req.body?.doctor;
    const patientId = req.user.role === 'PATIENT' ? req.user._id.toString() : req.body?.patient;

    if (!doctorId || !patientId) {
      return res.status(400).json({ error: 'Doctor and patient are required.' });
    }

    const queue = await DoctorQueue.findOne({ doctor: doctorId });
    if (!queue) {
      return res.status(200).json({ message: 'Removed from queue', queueLength: 0 });
    }

    queue.queue = queue.queue.filter((entry) => entry.patient.toString() !== patientId);
    await queue.save();
    await syncDoctorQueueStats(doctorId, queue.queue.length);
    emitQueueUpdate(req, doctorId);

    res.status(200).json({ message: 'Removed from queue', queueLength: queue.queue.length });
  } catch (error) {
    res.status(500).json({ error: 'Failed to leave queue.', details: error.message });
  }
};

// Doctor starts next consult (pops queue, creates ConsultationSession + Consultation)
export const startNextConsult = async (req, res) => {
  try {
    const doctorId = req.user.role === 'DOCTOR' ? req.user._id.toString() : req.body?.doctor;
    const targetPatientId = req.body?.patientId;

    if (!doctorId || !mongoose.Types.ObjectId.isValid(doctorId)) {
      return res.status(400).json({ error: 'Valid doctor ID is required.' });
    }

    const doctorDoc = await Doctor.findById(doctorId);
    if (!doctorDoc) {
      return res.status(404).json({ error: 'Doctor not found.' });
    }

    const queue = await DoctorQueue.findOne({ doctor: doctorId }).populate({
      path: 'queue.patient',
      model: 'User',
      match: { role: 'PATIENT' },
      select: 'name phone gender dob',
    });

    if (!queue || queue.queue.length === 0) {
      return res.status(200).json({ message: 'No patients in queue.' });
    }

    let entryIndex = 0;
    if (targetPatientId) {
      const idx = queue.queue.findIndex(
        (entry) => entry.patient && entry.patient._id.toString() === targetPatientId
      );
      if (idx !== -1) entryIndex = idx;
    }

    const [nextPatientEntry] = queue.queue.splice(entryIndex, 1);
    if (!nextPatientEntry || !nextPatientEntry.patient) {
      await queue.save();
      await syncDoctorQueueStats(doctorId, queue.queue.length);
      return res.status(404).json({ error: 'Queued patient record no longer exists.' });
    }

    await queue.save();
    await syncDoctorQueueStats(doctorId, queue.queue.length);

    const session = await ConsultationSession.create({
      doctor: doctorId,
      patient: nextPatientEntry.patient._id,
      startedAt: new Date(),
      status: 'active',
    });

    const appointmentId = session._id.toString();
    const consultation = await Consultation.create({
      appointmentId,
      doctorId,
      doctorName: doctorDoc.name || 'Doctor',
      patientId: nextPatientEntry.patient._id.toString(),
      patientName: nextPatientEntry.patient.name || 'Patient',
      startTime: new Date(),
      status: 'active',
      type: 'queue',
    });

    await Doctor.findByIdAndUpdate(doctorId, { status: 'busy' });

    await createNotification({
      recipient: nextPatientEntry.patient._id,
      patient: nextPatientEntry.patient._id,
      doctor: doctorId,
      type: 'consult-ready',
      title: 'Doctor Ready for Consultation',
      message: `${doctorDoc.name || 'Your doctor'} has started your consultation room.`,
      link: `/consult/${appointmentId}`,
    });

    emitQueueUpdate(req, doctorId, {
      startedConsultation: {
        appointmentId,
        patientId: nextPatientEntry.patient._id.toString(),
        doctorId,
      },
    });

    res.status(200).json({
      message: 'Consult started',
      appointmentId,
      session,
      consultation,
      patient: nextPatientEntry.patient,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to start consult.', details: error.message });
  }
};

// End consultation, mark session completed
export const endConsult = async (req, res) => {
  try {
    const { sessionId, appointmentId } = req.body || {};
    const targetId = sessionId || appointmentId;
    if (!targetId) {
      return res.status(400).json({ error: 'sessionId or appointmentId is required.' });
    }

    let session = null;
    if (mongoose.Types.ObjectId.isValid(targetId)) {
      session = await ConsultationSession.findById(targetId);
    }

    if (session) {
      session.endedAt = new Date();
      session.status = 'completed';
      await session.save();
      await Doctor.findByIdAndUpdate(session.doctor, { status: 'online' });
    }

    const consultation = await Consultation.findOneAndUpdate(
      { appointmentId: targetId },
      { status: 'completed', endedAt: new Date() },
      { new: true }
    );

    if (!session && !consultation) {
      return res.status(404).json({ error: 'Session not found.' });
    }

    res.status(200).json({ message: 'Session completed', session, consultation });
  } catch (error) {
    res.status(500).json({ error: 'Failed to complete session.', details: error.message });
  }
};

// Get queue for doctor
export const getQueue = async (req, res) => {
  try {
    const doctorId =
      req.query?.doctor || (req.user?.role === 'DOCTOR' ? req.user._id.toString() : '');

    if (!doctorId || !mongoose.Types.ObjectId.isValid(doctorId)) {
      return res.status(400).json({ error: 'Valid doctor ID is required.' });
    }

    const doctorDoc = await Doctor.findById(doctorId).select('name speciality status');
    const queue = await DoctorQueue.findOne({ doctor: doctorId }).populate({
      path: 'queue.patient',
      model: 'User',
      match: { role: 'PATIENT' },
      select: 'name phone gender dob allergies history',
    });

    const entries = (queue ? queue.queue : []).filter((entry) => entry.patient !== null);

    res.status(200).json({
      doctor: doctorId,
      doctorName: doctorDoc?.name || 'Doctor',
      doctorSpeciality: doctorDoc?.speciality || '',
      queue: entries,
      queueLength: entries.length,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch queue.', details: error.message });
  }
};
