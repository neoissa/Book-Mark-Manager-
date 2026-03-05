import { createClient } from 'redis';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import fs from 'fs';
import path from 'path';

// Using module scope to persist connection across invocations if possible
let redisClient: ReturnType<typeof createClient> | null = null;
let isConnecting = false;

async function getRedisClient() {
  if (!process.env.KV_REST_API_URL) return null;

  if (!redisClient) {
    redisClient = createClient({
      url: process.env.KV_REST_API_URL
    });
    redisClient.on('error', (err) => console.error('Redis Client Error', err));
  }

  if (!redisClient.isOpen && !isConnecting) {
    isConnecting = true;
    try {
      await redisClient.connect();
    } catch (e) {
      console.error("Failed connecting to redis", e);
    } finally {
      isConnecting = false;
    }
  }

  return redisClient.isOpen ? redisClient : null;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const client = await getRedisClient();

  // Check if KV is configured
  if (!client) {
    console.warn('Redis is not configured or failed to connect.');
    if (req.method === 'GET') {
      try {
        const dataFile = path.join(process.cwd(), 'bookmarks_data.json');
        if (fs.existsSync(dataFile)) {
          const localData = fs.readFileSync(dataFile, 'utf-8');
          const parsedData = JSON.parse(localData);
          const dataToReturn = Array.isArray(parsedData) ? { bookmarks: parsedData, folders: [] } : parsedData;
          return res.status(200).json(dataToReturn);
        }
      } catch (e) {
        console.error('Failed to read local fallback data', e);
      }
      return res.status(200).json({ bookmarks: [], folders: [] });
    } else {
      return res.status(500).json({ error: 'Redis is not configured. Cannot save bookmarks.' });
    }
  }

  if (req.method === 'GET') {
    try {
      const dataString = await client.get('bookmarks_data');
      if (dataString) {
        return res.status(200).json(JSON.parse(dataString));
      }

      // If KV is empty, try to migrate from local file
      console.log('KV is empty on Vercel, attempting to migrate local data...');
      try {
        const dataFile = path.join(process.cwd(), 'bookmarks_data.json');
        if (fs.existsSync(dataFile)) {
          const localData = fs.readFileSync(dataFile, 'utf-8');
          const parsedData = JSON.parse(localData);

          if ((parsedData.bookmarks && parsedData.bookmarks.length > 0) || (Array.isArray(parsedData) && parsedData.length > 0)) {
            console.log('Migrating local data to KV on Vercel...');
            const dataToSave = Array.isArray(parsedData)
              ? { bookmarks: parsedData, folders: [] }
              : parsedData;

            await client.set('bookmarks_data', JSON.stringify(dataToSave));
            return res.status(200).json(dataToSave);
          }
        }
      } catch (e) {
        console.error('Failed to migrate local data', e);
      }

      res.status(200).json({ bookmarks: [], folders: [] });
    } catch (error) {
      console.error('Failed to fetch from KV', error);
      res.status(500).json({ error: 'Failed to fetch from KV' });
    }
  } else if (req.method === 'PUT') {
    try {
      await client.set('bookmarks_data', JSON.stringify(req.body));
      res.status(200).json({ success: true });
    } catch (error) {
      console.error('Failed to save to KV', error);
      res.status(500).json({ error: 'Failed to save to KV' });
    }
  } else {
    res.setHeader('Allow', ['GET', 'PUT']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}

