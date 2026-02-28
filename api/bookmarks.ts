import { kv } from '@vercel/kv';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import fs from 'fs';
import path from 'path';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Check if KV is configured
  if (!process.env.KV_REST_API_URL || !process.env.KV_REST_API_TOKEN) {
    console.warn('Vercel KV is not configured. Please create a KV database in your Vercel project settings.');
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
      return res.status(500).json({ error: 'Vercel KV is not configured. Cannot save bookmarks.' });
    }
  }

  if (req.method === 'GET') {
    try {
      const data = await kv.get('bookmarks_data');
      if (data) {
        return res.status(200).json(data);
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
              
            await kv.set('bookmarks_data', dataToSave);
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
      await kv.set('bookmarks_data', req.body);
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

