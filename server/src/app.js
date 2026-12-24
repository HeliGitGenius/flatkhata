import path from 'node:path';
import express from 'express';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import groupRoutes from './routes/groupRoutes.js';

const app = express();

app.use(express.json());
app.use((req, res, next) => {
  // Express leaves req.body undefined when nothing was sent.
  req.body ??= {};
  next();
});

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/groups', groupRoutes);
app.use('/api', notFound);

// In production Express also serves the built React app, so one server is enough.
// In development Vite does this job.
if (process.env.NODE_ENV === 'production') {
  const clientDist = path.resolve(import.meta.dirname, '../../client/dist');
  app.use(express.static(clientDist));
  app.get('/{*path}', (req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

app.use(errorHandler);

export default app;
