// npm run check: finds mistakes in the dictionary's files without building the site.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadDictionary } from '../docs/.vitepress/lib/dictionary.js';
const docs = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../docs');
const { errors, data } = loadDictionary(docs);
if (errors.length) { console.error(`✗ ${errors.length} problem(s):\n  ` + errors.join('\n  ')); process.exit(1); }
const changes = data.icons.reduce((n, i) => n + i.changes.length, 0);
const colorChanges = data.colors.reduce((n, c) => n + c.changes.length, 0);
console.log(`✓ ${data.icons.length} icons, ${data.colors.length} colors, ${data.apps.length} apps, ${changes + colorChanges} meaning changes. No problems found.`);
