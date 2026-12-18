import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  extractApiError,
  processInterviewGuess,
  processInterviewTurn,
} from './src/server/interviewHandlers.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

const PORT = Number(process.env.PORT) || 3000;

app.post('/api/interview/turn', async (req, res) => {
  try {
    const result = await processInterviewTurn(req.body);
    res.status(result.status).json(result.data);
  } catch (error) {
    const { status, message } = extractApiError(error);
    res.status(status).json({ error: message });
  }
});

app.post('/api/interview/guess', async (req, res) => {
  try {
    const result = await processInterviewGuess(req.body);
    res.status(result.status).json(result.data);
  } catch (error) {
    const { status, message } = extractApiError(error);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
