import express from 'express';
import cors from 'cors';
import path from 'path';
import { registerTelegram } from './adapters/telegram';
import { registerLine } from './adapters/line';
import { registerWhatsApp } from './adapters/whatsapp';
import apiRouter from './api/apiRouter';

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  // Platform webhooks
  registerTelegram(app);
  registerLine(app);
  registerWhatsApp(app);

  // Health check
  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

  // REST API
  app.use('/api', apiRouter);

  // Serve React frontend (built to dist/web/)
  const webDist = path.join(__dirname, '..', 'dist', 'web');
  app.use(express.static(webDist));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(webDist, 'index.html'));
  });

  return app;
}
