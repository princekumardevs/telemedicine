import express from 'express';
import 'dotenv/config'
import connectDB from '../mongoClient.js';
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';

const app = express();
app.use(express.json());

connectDB();

app.use('/auth', authRoutes);
app.use('/user', userRoutes);

app.get('/', (req, res) => {
  res.send('Telemedicine API Running!');
});

export default app;