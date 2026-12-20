// Reads the dictionary's source files and checks them. Used by the site build and by `npm run check`.
//   docs/data/apps.yaml     apps the dictionary covers
//   docs/data/groups.yaml   "By shape" and "By task" groups
//   docs/icons/*.md         one file per icon (front matter = the entry; body = optional extra notes)
//   docs/data/colors.yaml   the colors that carry a meaning, and the design tokens they come from
// Icon shapes come from Lucide (the `lucide` package): `glyph` and `now_icon` are Lucide names, such as circle-check.
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import matter from 'gray-matter';
import { icons as LUCIDE } from 'lucide';
import lucidePkg from 'lucide/package.json' with { type: 'json' };

// "circle-check" → the Lucide icon's SVG insides, or undefined if Lucide has no such icon
const pascal = (name) => String(name).split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join('');
const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
function lucideSvg(name) {
  const node = LUCIDE[pascal(name)];
  return node && node.map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).map(([k, v]) => `${k}="${esc(v)}"`).join(' ')}/>`).join('');
}

// Dates are written YYYY-MM-DD. YAML may hand them over as Date objects.
function asDate(v) {
  const t = v instanceof Date ? v.toISOString().slice(0, 10) : String(v);
  return /^\d{4}-\d{2}-\d{2}$/.test(t) && !isNaN(Date.parse(t)) ? t : null;
}

const REQUIRED = ['name', 'glyph', 'shape', 'task', 'definition', 'use_it_to', 'how_to_spot_it', 'apps'];

export function loadDictionary(docsDir) {
  const errors = [];
  const read = (p) => fs.readFileSync(path.join(docsDir, p), 'utf8');
  const apps = YAML.parse(read('data/apps.yaml')) || [];
  const groups = YAML.parse(read('data/groups.yaml')) || {};
  const shapes = groups.shapes || [], tasks = groups.tasks || [];
  const appIds = new Set(apps.map((a) => a.id));
  const shapeIds = new Set(shapes.map((s) => s.id));
  const taskIds = new Set(tasks.map((t) => t.id));

  const files = fs.readdirSync(path.join(docsDir, 'icons')).filter((f) => f.endsWith('.md')).sort();
  const icons = files.map((f) => {
    const slug = f.replace(/\.md$/, '');
    const { data } = matter(read('icons/' + f));
    const where = `icons/${f}`;
    for (const k of REQUIRED) if (data[k] == null || data[k] === '') errors.push(`${where}: missing "${k}"`);
    if (data.glyph && !lucideSvg(data.glyph)) errors.push(`${where}: glyph "${data.glyph}" is not a Lucide icon name (see lucide.dev/icons)`);
    const variants = Array.isArray(data.variants) ? data.variants : data.variants == null ? [] : (errors.push(`${where}: variants must be a list`), []);
    variants.forEach((v, n) => {
      const at = `${where}: variants[${n}]`;
      if (!v?.label) errors.push(`${at} needs a label, such as "Filled" or "Off"`);
      if (!v?.seen_when) errors.push(`${at} needs seen_when (when people see it this way)`);
      if (v?.icon && !lucideSvg(v.icon)) errors.push(`${at}: icon "${v.icon}" is not a Lucide icon name`);
      if (!v?.icon && !v?.filled) errors.push(`${at} needs icon (another Lucide icon) or filled: true`);
    });
    if (data.shape && !shapeIds.has(data.shape)) errors.push(`${where}: shape "${data.shape}" is not in data/groups.yaml`);
    if (data.task && !taskIds.has(data.task)) errors.push(`${where}: task "${data.task}" is not in data/groups.yaml`);
    const used = data.apps === 'all' ? [...appIds] : Array.isArray(data.apps) ? data.apps : [];
    if (data.apps !== 'all' && !Array.isArray(data.apps)) errors.push(`${where}: apps must be "all" or a list like [imin, mcaap]`);
    for (const a of used) if (!appIds.has(a)) errors.push(`${where}: app "${a}" is not in data/apps.yaml`);
    const changes = (data.meaning_changes || []).map((c, n) => {
      for (const k of ['app', 'changed', 'used_to_mean', 'now_icon']) if (!c[k]) errors.push(`${where}: meaning_changes #${n + 1} is missing "${k}"`);
      const on = c.changed ? asDate(c.changed) : null;
      if (c.changed && !on) errors.push(`${where}: meaning_changes #${n + 1} changed "${c.changed}" must be a date like 2026-12-01`);
      if (c.app && !appIds.has(c.app)) errors.push(`${where}: meaning_changes app "${c.app}" is not in data/apps.yaml`);
      if (c.now_icon && !lucideSvg(c.now_icon)) errors.push(`${where}: now_icon "${c.now_icon}" is not a Lucide icon name`);
      return { app: c.app, on, was: c.used_to_mean, now: c.now_find_it_under, nowIcon: c.now_icon };
    });
    // added: the date the icon joined the dictionary (YYYY-MM-DD). Recent ones show under "New".
    const added = data.added != null ? asDate(data.added) : null;
    if (data.added != null && !added) errors.push(`${where}: added "${data.added}" must be a date like 2026-12-01`);
    return {
      slug, name: data.name, glyph: data.glyph, shape: data.shape, task: data.task,
      definition: data.definition, useItTo: data.use_it_to, spot: data.how_to_spot_it,
      apps: used, allApps: data.apps === 'all', confusedWith: data.not_to_be_confused_with || [], changes, added,
      variants: variants.map((v) => ({ label: v.label, glyph: v.icon || data.glyph, filled: !!v.filled, when: v.seen_when })),
    };
  });

  const slugs = new Set(icons.map((i) => i.slug));
  const glyphOwner = {};
  for (const i of icons) {
    for (const c of i.confusedWith) if (!slugs.has(c)) errors.push(`icons/${i.slug}.md: not_to_be_confused_with "${c}" has no file icons/${c}.md`);
    // one meaning per icon: the same shape can't be defined twice
    if (i.glyph && glyphOwner[i.glyph]) errors.push(`icons/${i.slug}.md: glyph "${i.glyph}" is already defined by icons/${glyphOwner[i.glyph]}.md (one meaning per icon)`);
    else glyphOwner[i.glyph] = i.slug;
  }

  // A moved meaning is shown under the name of the icon that does that job now. When that icon has its own entry,
  // its entry's name is used, so the two can't disagree; now_find_it_under is only needed for icons without an entry.
  for (const i of icons) for (const [n, c] of i.changes.entries()) {
    const owner = icons.find((o) => o.glyph === c.nowIcon);
    if (owner) { c.now = owner.name; c.nowSlug = owner.slug; }
    else if (!c.now) errors.push(`icons/${i.slug}.md: meaning_changes #${n + 1} needs now_find_it_under, because no entry uses the icon "${c.nowIcon}"`);
  }

  // Colors: one meaning per color. Shades come from the IMIN design tokens, so check each named token exists.
  const tokenCss = ['.vitepress/theme/tokens.css', '.vitepress/theme/site.css'].map(read).join('\n');
  const hasToken = (t) => new RegExp(`--${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*:`).test(tokenCss);
  const rawColors = YAML.parse(read('data/colors.yaml')) || [];
  const colorIds = new Set(rawColors.map((c) => c.id));
  const colors = rawColors.map((c, n) => {
    const where = `data/colors.yaml: ${c.id || '#' + (n + 1)}`;
    for (const k of ['id', 'name', 'means', 'description', 'token', 'tint', 'ink', 'icon', 'example', 'seen_on', 'not_for', 'apps'])
      if (c[k] == null || c[k] === '') errors.push(`${where}: missing "${k}"`);
    for (const k of ['token', 'tint', 'ink']) if (c[k] && !hasToken(c[k])) errors.push(`${where}: ${k} "${c[k]}" is not a design token (no --${c[k]} in tokens.css)`);
    if (c.icon && !lucideSvg(c.icon)) errors.push(`${where}: icon "${c.icon}" is not a Lucide icon name`);
    const used = c.apps === 'all' ? [...appIds] : Array.isArray(c.apps) ? c.apps : [];
    if (c.apps !== 'all' && !Array.isArray(c.apps)) errors.push(`${where}: apps must be "all" or a list like [imin, mcaap]`);
    for (const a of used) if (!appIds.has(a)) errors.push(`${where}: app "${a}" is not in data/apps.yaml`);
    for (const o of c.not_to_be_confused_with || []) if (!colorIds.has(o)) errors.push(`${where}: not_to_be_confused_with "${o}" is not a color id`);
    const changes = (c.meaning_changes || []).map((m, k) => {
      for (const f of ['app', 'changed', 'used_to_mean', 'now_color']) if (!m[f]) errors.push(`${where}: meaning_changes #${k + 1} is missing "${f}"`);
      const on = m.changed ? asDate(m.changed) : null;
      if (m.changed && !on) errors.push(`${where}: meaning_changes #${k + 1} changed "${m.changed}" must be a date like 2026-12-01`);
      if (m.app && !appIds.has(m.app)) errors.push(`${where}: meaning_changes app "${m.app}" is not in data/apps.yaml`);
      if (m.now_color && !colorIds.has(m.now_color)) errors.push(`${where}: now_color "${m.now_color}" is not a color id`);
      return { app: m.app, on, was: m.used_to_mean, nowColor: m.now_color };
    });
    return { id: c.id, name: c.name, means: c.means, description: c.description, token: c.token, tint: c.tint, ink: c.ink, icon: c.icon,
      example: c.example, seenOn: c.seen_on || [], notFor: c.not_for, apps: used, allApps: c.apps === 'all', confusedWith: c.not_to_be_confused_with || [], changes };
  });

  // the site's own UI icons, plus every shape an entry uses
  const UI = ['book-open', 'message-square-exclamation-point', 'rotate-ccw-clock', 'chevron-right', 'search', 'x', 'download', 'check', 'link', 'sun', 'moon',
    'arrow-right', 'arrow-down', 'info', 'funnel', 'mouse-pointer-click', 'keyboard', 'bell', 'share-2', 'gauge', 'shield-check', 'accessibility', 'languages', 'users', 'scan-eye', 'palette', 'arrow-left-right', 'layers'];
  const usedGlyphs = new Set([...UI, ...icons.flatMap((i) => [i.glyph, ...i.changes.map((c) => c.nowIcon), ...i.variants.map((v) => v.glyph)]), ...colors.map((c) => c.icon)]);
  const glyphs = Object.fromEntries([...usedGlyphs].filter((g) => lucideSvg(g)).map((g) => [g, lucideSvg(g)]));
  return { errors, data: { apps, shapes, tasks, icons, colors, glyphs, lucideVersion: lucidePkg.version, builtOn: new Date().toISOString().slice(0, 10) } };
}
