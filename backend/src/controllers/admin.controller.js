import {Doctor} from '../models/Doctor.model.js';

// Only admin can verify doctor
export const verifyDoctor = async (req, res) => {
  try {
    const { doctorId } = req.body;
    if (!doctorId) {
      return res.status(400).json({ error: 'doctorId is required.' });
    }
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ error: 'Doctor not found.' });

    doctor.verified = true;
    await doctor.save();

    res.json({ message: 'Doctor verified.', doctorId });
  } catch (err) {
    res.status(500).json({ error: 'Verification failed.', details: err.message });
  }
};