import { kv } from '@vercel/kv';
import type { VercelRequest, VercelResponse } from '@vercel/node';

const REDIS_KEY = 'bookmarks_data';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Allow CORS for all origins
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Debug endpoint — visit /api/bookmarks?debug=1 in your browser to check env vars
  if (req.method === 'GET' && req.query?.debug === '1') {
    return res.status(200).json({
      hasKvUrl: !!process.env.KV_REST_API_URL,
      hasKvToken: !!process.env.KV_REST_API_TOKEN,
      kvUrlPrefix: process.env.KV_REST_API_URL?.substring(0, 30) ?? 'NOT SET',
    });
  }

  // Guard: if Vercel KV is not linked, tell the user clearly
  if (!process.env.KV_REST_API_URL || !process.env.KV_REST_API_TOKEN) {
    const message = 'Vercel KV environment variables are missing. Please link a KV store to this project in your Vercel dashboard under Storage.';
    console.error(message);
    if (req.method === 'GET') {
      return res.status(200).json({ bookmarks: [], folders: [], dedicatedApps: [], _error: message });
    }
    return res.status(503).json({ error: message });
  }

  if (req.method === 'GET') {
    try {
      const data = await kv.get<object>(REDIS_KEY);
      return res.status(200).json(data ?? { bookmarks: [], folders: [], dedicatedApps: [] });
    } catch (error: any) {
      console.error('KV GET error:', error?.message ?? error);
      return res.status(500).json({ error: 'Failed to fetch from KV', detail: error?.message });
    }
  }

  if (req.method === 'PUT') {
    try {
      const body = req.body;
      if (!body || typeof body !== 'object') {
        return res.status(400).json({ error: 'Invalid body: expected a JSON object.' });
      }
      await kv.set(REDIS_KEY, body);
      return res.status(200).json({ success: true });
    } catch (error: any) {
      console.error('KV PUT error:', error?.message ?? error);
      return res.status(500).json({ error: 'Failed to save to KV', detail: error?.message });
    }
  }

  res.setHeader('Allow', ['GET', 'PUT', 'OPTIONS']);
  return res.status(405).end(`Method ${req.method} Not Allowed`);
}
