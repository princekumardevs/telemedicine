import mongoose from 'mongoose';
import { Appointment } from '../models/Appointment.model.js';
import { Doctor } from '../models/Doctor.model.js';
import { createNotification } from './notification.controller.js';

// Book a new appointment (PATIENT)
export const bookAppointment = async (req, res) => {
  try {
    const { doctor, datetime, reason, type } = req.body || {};
    const patient = req.user._id;

    if (!doctor || !datetime) {
      return res.status(400).json({ error: 'Doctor and datetime are required.' });
    }
    if (!mongoose.Types.ObjectId.isValid(doctor)) {
      return res.status(400).json({ error: 'Invalid doctor ID.' });
    }

    const doctorDoc = await Doctor.findOne({ _id: doctor, verified: true });
    if (!doctorDoc) {
      return res.status(404).json({ error: 'Verified doctor not found.' });
    }

    const parsedDate = new Date(datetime);
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ error: 'Invalid appointment datetime.' });
    }

    const appointment = await Appointment.create({
      doctor,
      patient,
      datetime: parsedDate,
      reason: typeof reason === 'string' ? reason.trim() : '',
      type: type === 'instant' ? 'instant' : 'scheduled',
      status: 'upcoming',
    });

    const populated = await Appointment.findById(appointment._id)
      .populate('doctor', 'name speciality profilePicture')
      .populate('patient', 'name phone gender dob');

    const whenStr = parsedDate.toLocaleString('en-IN');
    await Promise.all([
      createNotification({
        recipient: patient,
        patient,
        doctor,
        type: 'appointment-booked',
        title: 'Appointment Confirmed',
        message: `Your appointment with ${doctorDoc.name || 'Doctor'} is scheduled for ${whenStr}.`,
        link: `/consult/${appointment._id}`,
      }),
      createNotification({
        recipient: doctor,
        patient,
        doctor,
        type: 'appointment-booked',
        title: 'New Appointment Scheduled',
        message: `${populated.patient?.name || 'A patient'} booked an appointment for ${whenStr}.`,
        link: `/appointments`,
      }),
    ]);

    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ error: 'Booking failed.', details: err.message });
  }
};

// List appointments scoped to the authenticated user
export const listAppointments = async (req, res) => {
  try {
    const { doctor, patient, date, status, limit } = req.query;
    const filter = {};

    if (req.user.role === 'DOCTOR') {
      filter.doctor = req.user._id;
    } else if (req.user.role === 'PATIENT') {
      filter.patient = req.user._id;
    } else if (req.user.role === 'ADMIN') {
      if (doctor && mongoose.Types.ObjectId.isValid(doctor)) filter.doctor = doctor;
      if (patient && mongoose.Types.ObjectId.isValid(patient)) filter.patient = patient;
    } else {
      return res.status(403).json({ error: 'Access denied.' });
    }

    if (status && typeof status === 'string') {
      filter.status = status;
    }

    if (date && typeof date === 'string') {
      const start = new Date(`${date}T00:00:00.000Z`);
      const end = new Date(`${date}T23:59:59.999Z`);
      if (!Number.isNaN(start.getTime())) {
        filter.datetime = { $gte: start, $lte: end };
      }
    }

    let query = Appointment.find(filter)
      .populate('doctor', 'name speciality profilePicture')
      .populate('patient', 'name phone gender dob')
      .sort({ datetime: 1 });

    const parsedLimit = Number(limit);
    if (parsedLimit > 0) {
      query = query.limit(parsedLimit);
    }

    const appointments = await query;
    const formatted = appointments.map((apt) => ({
      ...apt.toObject(),
      joinUrl: `/consult/${apt._id}`,
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch appointments.', details: err.message });
  }
};

// Update appointment status (Doctor: own appointments; Patient: cancel own appointment)
export const updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid appointment ID.' });
    }

    const allowedStatuses = ['upcoming', 'in-progress', 'completed', 'cancelled', 'no-show'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status.' });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }

    const userId = req.user._id.toString();
    if (req.user.role === 'DOCTOR') {
      if (appointment.doctor.toString() !== userId) {
        return res.status(403).json({ error: 'You can only update your own appointments.' });
      }
    } else if (req.user.role === 'PATIENT') {
      if (appointment.patient.toString() !== userId || status !== 'cancelled') {
        return res.status(403).json({ error: 'Patients may only cancel their own appointments.' });
      }
    } else if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Access denied.' });
    }

    appointment.status = status;
    await appointment.save();

    const populated = await Appointment.findById(appointment._id)
      .populate('doctor', 'name speciality profilePicture')
      .populate('patient', 'name phone gender dob');

    const notifyTarget =
      req.user.role === 'DOCTOR' ? appointment.patient : appointment.doctor;
    await createNotification({
      recipient: notifyTarget,
      patient: appointment.patient,
      doctor: appointment.doctor,
      type: 'appointment-status',
      title: `Appointment ${status}`,
      message: `Appointment on ${new Date(appointment.datetime).toLocaleString('en-IN')} is now ${status}.`,
      link: req.user.role === 'DOCTOR' ? '/dashboard' : '/appointments',
    });

    res.json({
      ...populated.toObject(),
      joinUrl: `/consult/${populated._id}`,
    });
  } catch (err) {
    res.status(500).json({ error: 'Could not update appointment.', details: err.message });
  }
};

// Reschedule an appointment (Patient or Doctor owning the appointment)
export const rescheduleAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const { datetime } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid appointment ID.' });
    }
    const parsedDate = new Date(datetime);
    if (!datetime || Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ error: 'Valid datetime is required.' });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }

    const userId = req.user._id.toString();
    const isOwner =
      appointment.patient.toString() === userId ||
      appointment.doctor.toString() === userId ||
      req.user.role === 'ADMIN';

    if (!isOwner) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    appointment.datetime = parsedDate;
    appointment.status = 'upcoming';
    await appointment.save();

    const populated = await Appointment.findById(appointment._id)
      .populate('doctor', 'name speciality profilePicture')
      .populate('patient', 'name phone gender dob');

    const notifyTarget =
      req.user.role === 'DOCTOR' ? appointment.patient : appointment.doctor;
    await createNotification({
      recipient: notifyTarget,
      patient: appointment.patient,
      doctor: appointment.doctor,
      type: 'appointment-rescheduled',
      title: 'Appointment Rescheduled',
      message: `Appointment rescheduled to ${parsedDate.toLocaleString('en-IN')}.`,
      link: req.user.role === 'DOCTOR' ? '/dashboard' : '/appointments',
    });

    res.json({
      ...populated.toObject(),
      joinUrl: `/consult/${populated._id}`,
    });
  } catch (err) {
    res.status(500).json({ error: 'Could not reschedule appointment.', details: err.message });
  }
};
