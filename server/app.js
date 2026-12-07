import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/authRoutes.js';
import diagramRoutes from './routes/diagramRoutes.js';
import { jwtSecret } from './authConfig.js';

jwtSecret();
const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: 'http://localhost:5173',
    credentials: true,
  }),
);

app.use('/api/auth', authRoutes);
app.use('/api/diagrams', diagramRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Modelynx API Server is running!' });
});

app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed')
    return res.status(400).json({ message: 'Некоректний JSON у запиті.' });
  if (error.type === 'entity.too.large')
    return res.status(413).json({ message: 'Запит завеликий.' });
  next(error);
});

export default app;
