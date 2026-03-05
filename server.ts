import express from 'express';
import { createServer as createViteServer } from 'vite';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from 'redis';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'bookmarks_data.json');

app.use(express.json({ limit: '50mb' }));

// Initialize redis client
let redisClient: ReturnType<typeof createClient> | null = null;
if (process.env.KV_REST_API_URL) {
  // if user provided standard redis url or upstash redis url
  redisClient = createClient({
    url: process.env.KV_REST_API_URL // We'll just reuse the same env var name for simplicity
  });

  redisClient.on('error', (err) => console.error('Redis Client Error', err));

  // connect asynchronously
  redisClient.connect().catch(console.error);
}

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
app.get('/api/bookmarks', async (req, res) => {
  try {
    if (redisClient && redisClient.isOpen) {
      const dataString = await redisClient.get('bookmarks_data');
      if (dataString) {
        return res.json(JSON.parse(dataString));
      }

      // If KV is empty, try to migrate from local file
      console.log('Redis is empty, attempting to migrate local data...');
      if (fs.existsSync(DATA_FILE)) {
        const localData = fs.readFileSync(DATA_FILE, 'utf-8');
        const parsedData = JSON.parse(localData);

        // Only migrate if there's actual data
        if ((parsedData.bookmarks && parsedData.bookmarks.length > 0) || (Array.isArray(parsedData) && parsedData.length > 0)) {
          console.log('Migrating local data to Redis...');
          // Handle both old array format and new object format
          const dataToSave = Array.isArray(parsedData)
            ? { bookmarks: parsedData, folders: [] }
            : parsedData;

          await redisClient.set('bookmarks_data', JSON.stringify(dataToSave));
          return res.json(dataToSave);
        }
      }

      return res.json({ bookmarks: [], folders: [] });
    }
    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    res.json(JSON.parse(data));
  } catch (error) {
    console.error('Failed to read bookmarks:', error);
    res.status(500).json({ error: 'Failed to read bookmarks' });
  }
});

app.put('/api/bookmarks', async (req, res) => {
  try {
    if (redisClient && redisClient.isOpen) {
      await redisClient.set('bookmarks_data', JSON.stringify(req.body));
      return res.json({ success: true });
    }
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
