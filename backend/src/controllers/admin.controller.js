import mongoose from 'mongoose';
import { Doctor } from '../models/Doctor.model.js';
import { Patient } from '../models/Patient.model.js';
import { Appointment } from '../models/Appointment.model.js';
import { Consultation } from '../models/Consultation.model.js';
import { Prescription } from '../models/Prescription.model.js';
import { MedicalRecord } from '../models/MedicalRecord.model.js';
import { createNotification } from './notification.controller.js';

// Verify or unverify a doctor
export const verifyDoctor = async (req, res) => {
  try {
    const { doctorId, verified = true } = req.body || {};
    if (!doctorId || !mongoose.Types.ObjectId.isValid(doctorId)) {
      return res.status(400).json({ error: 'Valid doctorId is required.' });
    }
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ error: 'Doctor not found.' });

    doctor.verified = Boolean(verified);
    await doctor.save();

    await createNotification({
      recipient: doctor._id,
      doctor: doctor._id,
      type: 'doctor-verification',
      title: doctor.verified ? 'Account Verified' : 'Verification Revoked',
      message: doctor.verified
        ? 'Your medical license has been verified by the platform admin. You can now accept patients.'
        : 'Your doctor verification status was revoked by the platform admin.',
      link: '/dashboard',
    });

    res.json({
      message: doctor.verified ? 'Doctor verified.' : 'Doctor verification revoked.',
      doctorId,
      verified: doctor.verified,
    });
  } catch (err) {
    res.status(500).json({ error: 'Verification failed.', details: err.message });
  }
};

// List all doctors (optionally filtered by verified=true|false)
export const listDoctors = async (req, res) => {
  try {
    const filter = {};
    if (req.query.verified === 'true') filter.verified = true;
    if (req.query.verified === 'false') filter.verified = false;

    const doctors = await Doctor.find(filter).select('-__v').sort({ createdAt: -1 });
    res.json({ doctors });
  } catch (err) {
    res.status(500).json({ error: 'Failed to list doctors.', details: err.message });
  }
};

// List all patients
export const listPatients = async (req, res) => {
  try {
    const patients = await Patient.find({}).select('-__v').sort({ createdAt: -1 });
    res.json({ patients });
  } catch (err) {
    res.status(500).json({ error: 'Failed to list patients.', details: err.message });
  }
};

// List all appointments for admin oversight
export const listAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({})
      .populate('doctor', 'name speciality phone')
      .populate('patient', 'name phone')
      .sort({ datetime: -1 })
      .limit(100);
    res.json({ appointments });
  } catch (err) {
    res.status(500).json({ error: 'Failed to list appointments.', details: err.message });
  }
};

// Platform analytics & system health overview
export const getAnalytics = async (req, res) => {
  try {
    const [
      totalDoctors,
      verifiedDoctors,
      pendingDoctors,
      onlineDoctors,
      totalPatients,
      totalAppointments,
      upcomingAppointments,
      completedAppointments,
      totalConsultations,
      completedConsultations,
      totalPrescriptions,
      totalRecords,
    ] = await Promise.all([
      Doctor.countDocuments({}),
      Doctor.countDocuments({ verified: true }),
      Doctor.countDocuments({ verified: false }),
      Doctor.countDocuments({ verified: true, status: 'online' }),
      Patient.countDocuments({}),
      Appointment.countDocuments({}),
      Appointment.countDocuments({ status: { $in: ['upcoming', 'scheduled', 'in-progress'] } }),
      Appointment.countDocuments({ status: 'completed' }),
      Consultation.countDocuments({}),
      Consultation.countDocuments({ status: 'completed' }),
      Prescription.countDocuments({}),
      MedicalRecord.countDocuments({}),
    ]);

    res.json({
      doctors: {
        total: totalDoctors,
        verified: verifiedDoctors,
        pending: pendingDoctors,
        online: onlineDoctors,
      },
      patients: {
        total: totalPatients,
      },
      appointments: {
        total: totalAppointments,
        upcoming: upcomingAppointments,
        completed: completedAppointments,
      },
      consultations: {
        total: totalConsultations,
        completed: completedConsultations,
        successRate:
          totalConsultations > 0
            ? Math.round((completedConsultations / totalConsultations) * 100)
            : 100,
      },
      records: {
        prescriptions: totalPrescriptions,
        medicalRecords: totalRecords,
      },
      system: {
        status: 'healthy',
        uptimeSeconds: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load analytics.', details: err.message });
  }
};
