// Reads the dictionary's source files and checks them. Used by the site build and by `npm run check`.
//   docs/data/apps.yaml     apps the dictionary covers
//   docs/data/groups.yaml   "By shape" and "By task" groups
//   docs/icons/*.md         one file per icon (front matter = the entry; body = optional extra notes)
//   docs/.vitepress/glyphs.json  icon shapes, copied from IMIN by `npm run sync-glyphs`
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import matter from 'gray-matter';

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
  const glyphFile = JSON.parse(read('.vitepress/glyphs.json'));
  const appIds = new Set(apps.map((a) => a.id));
  const shapeIds = new Set(shapes.map((s) => s.id));
  const taskIds = new Set(tasks.map((t) => t.id));

  const files = fs.readdirSync(path.join(docsDir, 'icons')).filter((f) => f.endsWith('.md')).sort();
  const icons = files.map((f) => {
    const slug = f.replace(/\.md$/, '');
    const { data } = matter(read('icons/' + f));
    const where = `icons/${f}`;
    for (const k of REQUIRED) if (data[k] == null || data[k] === '') errors.push(`${where}: missing "${k}"`);
    if (data.glyph && !glyphFile.glyphs[data.glyph]) errors.push(`${where}: glyph "${data.glyph}" is not an IMIN icon (run npm run sync-glyphs, or fix the name)`);
    if (data.shape && !shapeIds.has(data.shape)) errors.push(`${where}: shape "${data.shape}" is not in data/groups.yaml`);
    if (data.task && !taskIds.has(data.task)) errors.push(`${where}: task "${data.task}" is not in data/groups.yaml`);
    const used = data.apps === 'all' ? [...appIds] : Array.isArray(data.apps) ? data.apps : [];
    if (data.apps !== 'all' && !Array.isArray(data.apps)) errors.push(`${where}: apps must be "all" or a list like [imin, mcaap]`);
    for (const a of used) if (!appIds.has(a)) errors.push(`${where}: app "${a}" is not in data/apps.yaml`);
    const changes = (data.meaning_changes || []).map((c, n) => {
      for (const k of ['app', 'changed', 'used_to_mean', 'now_find_it_under', 'now_icon']) if (!c[k]) errors.push(`${where}: meaning_changes #${n + 1} is missing "${k}"`);
      const on = c.changed ? asDate(c.changed) : null;
      if (c.changed && !on) errors.push(`${where}: meaning_changes #${n + 1} changed "${c.changed}" must be a date like 2026-12-01`);
      if (c.app && !appIds.has(c.app)) errors.push(`${where}: meaning_changes app "${c.app}" is not in data/apps.yaml`);
      if (c.now_icon && !glyphFile.glyphs[c.now_icon]) errors.push(`${where}: now_icon "${c.now_icon}" is not an IMIN icon`);
      return { app: c.app, on, was: c.used_to_mean, now: c.now_find_it_under, nowIcon: c.now_icon };
    });
    // added: the date the icon joined the dictionary (YYYY-MM-DD). Recent ones show under "New".
    const added = data.added != null ? asDate(data.added) : null;
    if (data.added != null && !added) errors.push(`${where}: added "${data.added}" must be a date like 2026-12-01`);
    return {
      slug, name: data.name, glyph: data.glyph, shape: data.shape, task: data.task,
      definition: data.definition, useItTo: data.use_it_to, spot: data.how_to_spot_it,
      apps: used, allApps: data.apps === 'all', confusedWith: data.not_to_be_confused_with || [], changes, added,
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

  // the site's own UI icons, plus every shape an entry uses
  const UI = ['book', 'issue', 'history', 'chevron_right', 'search', 'x', 'download', 'check', 'link', 'sun', 'moon', 'user', 'help'];
  const usedGlyphs = new Set([...UI, ...icons.flatMap((i) => [i.glyph, ...i.changes.map((c) => c.nowIcon)])]);
  const glyphs = Object.fromEntries([...usedGlyphs].filter((g) => glyphFile.glyphs[g]).map((g) => [g, glyphFile.glyphs[g]]));
  return { errors, data: { apps, shapes, tasks, icons, glyphs, glyphsSynced: glyphFile.synced, builtOn: new Date().toISOString().slice(0, 10) } };
}
