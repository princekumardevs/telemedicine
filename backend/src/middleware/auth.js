import jwt from 'jsonwebtoken';
import { User } from '../models/User.model.js';

const authMiddleware = async (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token provided' });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    // Optionally exclude sensitive fields
    const user = await User.findById(payload.userId).select('-password');
    if (!user) return res.status(401).json({ error: 'Invalid token user' });
    if (user.active === false) {
      return res.status(403).json({ error: 'Account has been deactivated by admin.' });
    }

    req.user = user; // req.user.role is now available
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid/expired token' });
  }
};

export default authMiddleware;