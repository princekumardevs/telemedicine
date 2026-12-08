import { Patient } from '../models/Patient.model.js';
import { Doctor } from '../models/Doctor.model.js';

function filterFields(data, allowed) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return {};
  }
  return Object.fromEntries(Object.entries(data).filter(([k]) => allowed.includes(k)));
}

export const getProfile = async (req, res) => {
  try {
    const { role, _id } = req.user;
    let userDoc = null;
    if (role === 'PATIENT') {
      userDoc = await Patient.findById(_id).select('-__v');
    } else if (role === 'DOCTOR') {
      userDoc = await Doctor.findById(_id).select('-__v');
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
    let Model = null;
    let allowedFields = [];

    if (role === 'PATIENT') {
      Model = Patient;
      allowedFields = [
        'name',
        'gender',
        'dob',
        'email',
        'healthRecords',
        'history',
        'allergies',
        'bloodGroup',
        'emergencyContact',
      ];
    } else if (role === 'DOCTOR') {
      Model = Doctor;
      allowedFields = [
        'name',
        'gender',
        'dob',
        'email',
        'speciality',
        'qualifications',
        'experience',
        'availability',
        'status',
        'languages',
        'location',
        'bio',
        'profilePicture',
      ];
    } else {
      return res.status(403).json({ error: 'Profile update only for patient/doctor' });
    }

    const filtered = filterFields(req.body, allowedFields);
    const unsetFields = {};
    if (filtered.email === '' || filtered.email === null) {
      delete filtered.email;
      unsetFields.email = 1;
    }

    if (Object.keys(filtered).length === 0 && Object.keys(unsetFields).length === 0) {
      return res.status(400).json({ error: 'No valid fields provided for update' });
    }

    const updateDoc =
      Object.keys(unsetFields).length > 0
        ? { ...(Object.keys(filtered).length > 0 ? { $set: filtered } : {}), $unset: unsetFields }
        : filtered;

    const updated = await Model.findByIdAndUpdate(_id, updateDoc, {
      new: true,
      runValidators: true,
    }).select('-__v');

    if (!updated) return res.status(404).json({ error: 'User not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: 'Update failed', details: err.message });
  }
};
