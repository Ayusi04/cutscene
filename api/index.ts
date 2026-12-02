import dotenv from 'dotenv';
import express from 'express';
import { registerApiRoutes } from '../server-api';

dotenv.config();

const app = express();
app.use(express.json({ limit: '4mb' }));
registerApiRoutes(app);

export default app;
