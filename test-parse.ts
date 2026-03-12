import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'bookmarks_data.json');

try {
  const data = fs.readFileSync(DATA_FILE, 'utf-8');
  const parsed = JSON.parse(data);
  console.log("Success. Parsed keys:", Object.keys(parsed));
} catch (error) {
  console.error("Error:", error);
}
