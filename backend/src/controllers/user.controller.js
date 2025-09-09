import User from '../models/User.js';

export const getMyProfile = async (req, res) => {
  const userId = req.user.userId;
  const user = await User.findById(userId).select('-__v');
  res.json({ user });
};

export const updateMyProfile = async (req, res) => {
  const userId = req.user.userId;
  const { name, gender, dob } = req.body;
  const updated = await User.findByIdAndUpdate(
    userId,
    { name, gender, dob },
    { new: true }
  ).select('-__v');
  res.json({ user: updated });
};