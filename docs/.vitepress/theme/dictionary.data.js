// Build-time data for every page. Fails the build if any source file has a mistake.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadDictionary } from '../lib/dictionary.js';

const docs = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export default {
  watch: ['../../icons/*.md', '../../data/*.yaml', '../glyphs.json'],
  load() {
    const { errors, data } = loadDictionary(docs);
    if (errors.length) throw new Error('Icon dictionary has ' + errors.length + ' problem(s):\n  ' + errors.join('\n  '));
    return data;
  },
};
