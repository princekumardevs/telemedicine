import express from 'express';
import 'dotenv/config';
import cors from 'cors';
import authRoutes from './routes/auth.routes.js';
import profileRoutes from './routes/profile.routes.js';
import doctorRoutes from './routes/doctor.routes.js';
import adminRoutes from './routes/admin.routes.js';
import patientRoutes from './routes/patient.routes.js';
import appointmentRoutes from './routes/appointment.routes.js';
import queueRoutes from './routes/queue.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import consultationsRouter from './routes/consultation.routes.js';
import prescriptionRoutes from './routes/prescription.routes.js';
import noteRoutes from './routes/note.routes.js';
import recordRoutes from './routes/record.routes.js';
import cscRoutes from './routes/csc.routes.js';

const app = express();

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

app.use(express.json({ limit: '10mb' }));

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/doctor', doctorRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/patient', patientRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/queue', queueRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/consultations', consultationsRouter);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/records', recordRoutes);
app.use('/api/csc', cscRoutes);

app.get('/', (req, res) => {
  res.send('Telemedicine API Running!');
});

export default app;
