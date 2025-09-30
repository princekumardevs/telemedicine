import {Patient} from '../models/Patient.model.js';
import {Doctor} from '../models/Doctor.model.js';


// Utility: filter allowed fields to prevent improper updates
function filterFields(data, allowed) {
  return Object.fromEntries(Object.entries(data).filter(([k]) => allowed.includes(k)));
}

export const getProfile = async (req, res) => {
  try {
    const { role, _id } = req.user;
    let userDoc = null;
    if (role === 'PATIENT') {
      userDoc = await Patient.findById(_id).select('-password -__v');
    } else if (role === 'DOCTOR') {
      userDoc = await Doctor.findById(_id).select('-password -__v');
    } else {
      return res.status(403).json({ error: 'Profile access only for patient/doctor' });
    }
    if (!userDoc) return res.status(404).json({ error: 'User not found' });
    res.json(userDoc);
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { role, _id } = req.user;
    let Model = null, allowedFields = [];
    if (role === 'PATIENT') {
      Model = Patient;
      allowedFields = ['name', 'gender', 'dob', 'email', 'healthRecords', 'history', 'allergies', 'bloodGroup', 'emergencyContact'];
    } else if (role === 'DOCTOR') {
      Model = Doctor;
      allowedFields = ['name', 'gender', 'dob', 'email', 'speciality', 'qualifications', 'experience', 'licenseNumber', 'availability', 'bio','profilePicture'];
    } else {
      return res.status(403).json({ error: 'Profile update only for patient/doctor' });
    }
    const filtered = filterFields(req.body, allowedFields);
    const updated = await Model.findByIdAndUpdate(_id, filtered, { new: true, runValidators: true }).select('-password -__v');
    if (!updated) return res.status(404).json({ error: 'User not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: 'Update failed', details: err.message });
  }
};
