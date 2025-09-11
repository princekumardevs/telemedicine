// Example JWT middleware
import jwt from 'jsonwebtoken';
import {User} from '../models/User.model.js';

const authMiddleware = async (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token provided' });
  // console.log(token);
  
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    
    const user = await User.findById(payload.userId);
    
    
    if (!user) return res.status(401).json({ error: 'Invalid token user' });
    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid/expired token' });
  }
};

export default authMiddleware;