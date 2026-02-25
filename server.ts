import express from 'express';
import { createServer as createViteServer } from 'vite';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'bookmarks_data.json');

app.use(express.json({ limit: '50mb' }));

// Initialize data file if it doesn't exist
if (!fs.existsSync(DATA_FILE)) {
  try {
    const initialData = fs.readFileSync(path.join(__dirname, 'src/data.json'), 'utf-8');
    fs.writeFileSync(DATA_FILE, initialData);
  } catch {
    fs.writeFileSync(DATA_FILE, '[]');
  }
}

// API Routes
app.get('/api/bookmarks', (req, res) => {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    res.json(JSON.parse(data));
  } catch (error) {
    res.status(500).json({ error: 'Failed to read bookmarks' });
  }
});

app.put('/api/bookmarks', (req, res) => {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(req.body, null, 2));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save bookmarks' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
