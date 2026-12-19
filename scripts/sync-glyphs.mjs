// Copies the icon shapes from the IMIN design system into this site.
// Usage: npm run sync-glyphs -- /path/to/bookish-octo-fiesta/icons.jsx
// Writes docs/.vitepress/glyphs.json: { name: "<svg inner markup>" } for every icon in ICON_PATHS.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const babel = require('@babel/core');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

const src = process.argv[2] || process.env.IMIN_ICONS;
if (!src) { console.error('Give the path to IMIN icons.jsx: npm run sync-glyphs -- ../bookish-octo-fiesta/icons.jsx'); process.exit(1); }
const code = babel.transformSync(fs.readFileSync(src, 'utf8'), {
  babelrc: false, configFile: false, presets: [[require.resolve('@babel/preset-react'), { runtime: 'classic' }]],
}).code;
const sandbox = { React, window: {}, console };
vm.runInNewContext(code, sandbox);
const PATHS = sandbox.window.ICON_PATHS;
if (!PATHS) throw new Error('ICON_PATHS not found in ' + src);
const out = {};
for (const [name, el] of Object.entries(PATHS)) out[name] = renderToStaticMarkup(React.createElement(React.Fragment, null, el));
const dest = path.join(path.dirname(fileURLToPath(import.meta.url)), '../docs/.vitepress/glyphs.json');
fs.writeFileSync(dest, JSON.stringify({ source: 'IMIN design system, icons.jsx (ICON_PATHS)', synced: new Date().toISOString().slice(0, 10), stroke: 1.75, glyphs: out }, null, 1));
console.log('Wrote', Object.keys(out).length, 'icon shapes to', path.relative(process.cwd(), dest));
