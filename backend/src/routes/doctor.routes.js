import express from 'express';
import { registerDoctor, searchDoctors } from '../controllers/doctor.controller.js';

const doctorRoutes = express.Router();

doctorRoutes.post('/register', registerDoctor);
doctorRoutes.get('/',searchDoctors)

export default doctorRoutes;