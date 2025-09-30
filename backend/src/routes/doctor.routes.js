import express from 'express';
import { registerDoctor, searchDoctors, getAllDoctors,getDoctorById } from '../controllers/doctor.controller.js';

const doctorRoutes = express.Router();

doctorRoutes.post('/register', registerDoctor);
doctorRoutes.get('/',searchDoctors)
doctorRoutes.get('/all', getAllDoctors)
doctorRoutes.get("/:id", getDoctorById);


export default doctorRoutes;