import { Appointment } from '../models/Appointment.model.js';

// Book a new appointment
export const bookAppointment = async (req, res) => {
  try {
    const { doctor, patient, datetime } = req.body;
    if (!doctor || !patient || !datetime) {
      return res.status(400).json({ error: 'Doctor, patient, and datetime are required.' });
    }
    // status will automatically default to 'scheduled' per schema
    const appointment = await Appointment.create({ doctor, patient, datetime });
    res.status(201).json(appointment);
  } catch (err) {
    res.status(500).json({ error: 'Booking failed.', details: err.message });
  }
};

// List appointments for a doctor or patient
export const listAppointments = async (req, res) => {
  try {
    const { doctor, patient } = req.query;
    let filter = {};
    if (doctor) filter.doctor = doctor;
    if (patient) filter.patient = patient;
    const appointments = await Appointment.find(filter)
      .populate('doctor', 'name speciality')
      .populate('patient', 'name');
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch appointments.', details: err.message });
  }
};

// Update appointment status (complete, cancel, no-show)
export const updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    // Only allow valid statuses as per model (but exclude 'upcoming' for manual update)
    if (!['completed', 'cancelled', 'no-show'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status.' });
    }
    const appointment = await Appointment.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );
    if (!appointment) return res.status(404).json({ error: 'Appointment not found.' });
    res.json(appointment);
  } catch (err) {
    res.status(500).json({ error: 'Could not update appointment.', details: err.message });
  }
};