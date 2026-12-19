import { ref } from 'vue';
import { data } from './dictionary.data.js';

const appById = Object.fromEntries(data.apps.map((a) => [a.id, a]));
const bySlug = Object.fromEntries(data.icons.map((i) => [i.slug, i]));
const changes = data.icons.flatMap((i) => i.changes.map((c) => ({ ...c, icon: i })))
  .sort((a, b) => (appById[a.app]?.name || '').localeCompare(appById[b.app]?.name || '') || a.icon.name.localeCompare(b.icon.name));

// An icon counts as new for this many days after its "added" date.
export const NEW_FOR_DAYS = 90;
const DAY = 86400000;
// The build date until the page loads, then the visitor's own date (set in Layout.vue),
// so "New" stays right between builds without a hydration mismatch.
export const today = ref(data.builtOn);

export function useDictionary() {
  return {
    ...data,
    changes,
    icon: (slug) => bySlug[slug],
    appName: (id) => (appById[id] || {}).name || id,
    appList: (i) => (i.allApps ? 'All apps' : i.apps.map((a) => (appById[a] || {}).name || a).join(', ')),
    changedIn: (i) => i.changes.map((c) => (appById[c.app] || {}).name || c.app).join(', '),
    changesIn: (app) => changes.filter((c) => c.app === app),
    today,
    isNew: (i) => !!i.added && (new Date(today.value) - new Date(i.added)) / DAY < NEW_FOR_DAYS,
  };
}
