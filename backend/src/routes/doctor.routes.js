import express from 'express';
import { registerDoctor } from '../controllers/doctor.controller.js';

const doctorRoutes = express.Router();

doctorRoutes.post('/register', registerDoctor);

export default doctorRoutes;