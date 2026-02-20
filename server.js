import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

import setupAssociations from './models/index.js';
import { run } from './config/database.js';
import authRoutes from './routes/authRoutes.js';
import restaurantRoutes from './routes/restaurantRoutes.js';
import productRoutes from './routes/productRoutes.js';

import { errorHandler } from './middleware/errorHandler.js';

const app = express();
app.use(express.json());
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api', restaurantRoutes);
app.use('/api/restaurants/:restaurantId/products', productRoutes);

app.get('/health', (req, res) => res.json({ success: true, status: 'ok' }));

app.use(errorHandler);

const PORT = Number(process.env.PORT || 3000);

const start = async () => {
  await run();
  setupAssociations();
  app.listen(PORT, () => {
    console.log(`Server running on port 3000`);
  });
};

start();