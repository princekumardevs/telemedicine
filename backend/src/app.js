import express from 'express';
import 'dotenv/config'
import connectDB from '../mongoClient.js';
import authRoutes from './routes/auth.routes.js'
import profileRoutes from './routes/profile.routes.js'
import doctorRoutes from './routes/doctor.routes.js'
import adminRoutes from './routes/doctor.routes.js'
import patientRoutes from './routes/patient.routes.js'

const app = express();
app.use(express.json());

connectDB();

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes)
app.use('/api/doctor', doctorRoutes); // doctor registration
app.use('/api/admin', adminRoutes);   // admin endpoints
app.use('/api/patient', patientRoutes);

app.get('/', (req, res) => {
  res.send('Telemedicine API Running!');
});

export default app;