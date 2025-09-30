import express from 'express';
import 'dotenv/config'
import cors from "cors"
import connectDB from '../mongoClient.js';
import authRoutes from './routes/auth.routes.js'
import profileRoutes from './routes/profile.routes.js'
import doctorRoutes from './routes/doctor.routes.js'
import adminRoutes from './routes/admin.routes.js'
import patientRoutes from './routes/patient.routes.js'
import appointmentRoutes from './routes/appointment.routes.js'
import queueRoutes from './routes/queue.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import consultationsRouter from './routes/consultation.routes.js'
const app = express();

// Allow localhost:3000 (Next.js frontend) to access your backend (on port 3001)
app.use(cors({
  origin: '*',
  credentials: true, // if you need cookies/auth
}));

app.use(express.json());

connectDB();

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes)
app.use('/api/doctor', doctorRoutes); 
app.use('/api/admin', adminRoutes);   
app.use('/api/patient', patientRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/queue', queueRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/consultations', consultationsRouter);

app.get('/', (req, res) => {
  res.send('Telemedicine API Running!');
});

export default app;