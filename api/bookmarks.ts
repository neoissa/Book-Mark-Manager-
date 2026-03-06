import { createClient } from 'redis';
import type { VercelRequest, VercelResponse } from '@vercel/node';

const REDIS_KEY = 'bookmarks_data';

let client: ReturnType<typeof createClient> | null = null;

async function getClient() {
  if (!process.env.REDIS_URL) return null;

  if (!client) {
    client = createClient({ url: process.env.REDIS_URL });
    client.on('error', (err) => console.error('Redis error:', err));
  }

  if (!client.isOpen) {
    await client.connect();
  }

  return client;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  // Debug endpoint: /api/bookmarks?debug=1
  if (req.method === 'GET' && req.query?.debug === '1') {
    return res.status(200).json({
      hasRedisUrl: !!process.env.REDIS_URL,
      redisUrlPrefix: process.env.REDIS_URL?.substring(0, 20) ?? 'NOT SET',
    });
  }

  const redis = await getClient();

  if (!redis) {
    const msg = 'REDIS_URL is not configured in environment variables.';
    console.error(msg);
    if (req.method === 'GET') {
      return res.status(200).json({ bookmarks: [], folders: [], dedicatedApps: [], _error: msg });
    }
    return res.status(503).json({ error: msg });
  }

  if (req.method === 'GET') {
    try {
      const raw = await redis.get(REDIS_KEY);
      if (raw) return res.status(200).json(JSON.parse(raw));
      return res.status(200).json({ bookmarks: [], folders: [], dedicatedApps: [] });
    } catch (err: any) {
      console.error('GET error:', err?.message);
      return res.status(500).json({ error: 'Failed to fetch', detail: err?.message });
    }
  }

  if (req.method === 'PUT') {
    try {
      const body = req.body;
      if (!body || typeof body !== 'object') {
        return res.status(400).json({ error: 'Invalid body' });
      }
      await redis.set(REDIS_KEY, JSON.stringify(body));
      return res.status(200).json({ success: true });
    } catch (err: any) {
      console.error('PUT error:', err?.message);
      return res.status(500).json({ error: 'Failed to save', detail: err?.message });
    }
  }

  res.setHeader('Allow', ['GET', 'PUT', 'OPTIONS']);
  return res.status(405).end(`Method ${req.method} Not Allowed`);
}
