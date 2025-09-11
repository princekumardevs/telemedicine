import express from 'express';
import { getProfile, updateProfile } from '../controllers/profile.controller.js';
import authMiddleware from '../middleware/auth.js';


const profileRoutes = express.Router();

profileRoutes.get('/', authMiddleware, getProfile);
profileRoutes.put('/', authMiddleware, updateProfile);

export default profileRoutes;