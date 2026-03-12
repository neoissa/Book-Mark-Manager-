import { kv } from '@vercel/kv';
import type { VercelRequest, VercelResponse } from '@vercel/node';

const REDIS_KEY = 'bookmarks_data';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  // Debug endpoint: /api/bookmarks?debug=1
  if (req.method === 'GET' && req.query?.debug === '1') {
    return res.status(200).json({
      hasKvUrl: !!process.env.KV_URL,
      hasKvRestUrl: !!process.env.KV_REST_API_URL,
      hasKvToken: !!process.env.KV_REST_API_TOKEN,
      envKeys: Object.keys(process.env).filter(key => key.includes('KV') || key.includes('REDIS')),
    });
  }

  // Check for KV configuration
  const isConfigured = !!(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);

  if (!isConfigured) {
    const msg = 'Vercel KV is not fully configured (missing KV_REST_API_URL or KV_REST_API_TOKEN).';
    console.error(msg);
    if (req.method === 'GET') {
      return res.status(200).json({ bookmarks: [], folders: [], dedicatedApps: [], _error: msg });
    }
    return res.status(503).json({ error: msg });
  }

  if (req.method === 'GET') {
    try {
      const data = await kv.get(REDIS_KEY);
      if (data) return res.status(200).json(data);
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
      await kv.set(REDIS_KEY, body);
      return res.status(200).json({ success: true });
    } catch (err: any) {
      console.error('PUT error:', err?.message);
      return res.status(500).json({ error: 'Failed to save', detail: err?.message });
    }
  }

  res.setHeader('Allow', ['GET', 'PUT', 'OPTIONS']);
  return res.status(405).end(`Method ${req.method} Not Allowed`);
}
