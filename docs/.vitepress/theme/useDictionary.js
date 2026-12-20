import { ref } from 'vue';
import { data } from './dictionary.data.js';

const appById = Object.fromEntries(data.apps.map((a) => [a.id, a]));
const bySlug = Object.fromEntries(data.icons.map((i) => [i.slug, i]));
const changes = data.icons.flatMap((i) => i.changes.map((c) => ({ ...c, icon: i })))
  .sort((a, b) => (appById[a.app]?.name || '').localeCompare(appById[b.app]?.name || '') || a.icon.name.localeCompare(b.icon.name));

const byColor = Object.fromEntries(data.colors.map((c) => [c.id, c]));
const colorChanges = data.colors.flatMap((c) => c.changes.map((m) => ({ ...m, color: c, now: byColor[m.nowColor] })));

// An icon counts as new for this many days after its "added" date,
// and shows the changed badge for this many days after a meaning change.
export const NEW_FOR_DAYS = 90;
export const CHANGED_FOR_DAYS = 90;
const DAY = 86400000;
// The build date until the page loads, then the visitor's own date (set in Layout.vue),
// so "New" stays right between builds without a hydration mismatch.
export const today = ref(data.builtOn);

const age = (date) => (new Date(today.value) - new Date(date)) / DAY;
const isRecent = (c) => age(c.on) < CHANGED_FOR_DAYS;
const fmt = (s) => new Date(s + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export function useDictionary() {
  return {
    ...data,
    changes,
    icon: (slug) => bySlug[slug],
    color: (id) => byColor[id],
    colorChanges,
    // a color whose meaning changed in some app within the last CHANGED_FOR_DAYS days
    isColorChanged: (c) => c.changes.some(isRecent),
    colorChangedTip: (c) => 'Meaning changed in ' + c.changes.filter(isRecent).map((m) => `${(appById[m.app] || {}).name || m.app} on ${fmt(m.on)}`).join(', and in '),
    appName: (id) => (appById[id] || {}).name || id,
    appList: (i) => (i.allApps ? 'All apps' : i.apps.map((a) => (appById[a] || {}).name || a).join(', ')),
    changedIn: (i) => i.changes.filter(isRecent).map((c) => (appById[c.app] || {}).name || c.app).join(', '),
    changesIn: (app) => changes.filter((c) => c.app === app),
    today,
    isNew: (i) => !!i.added && age(i.added) < NEW_FOR_DAYS,
    isRecent,
    // has a meaning change within the last CHANGED_FOR_DAYS days
    isChanged: (i) => i.changes.some(isRecent),
    // what the New and changed marks say when pointed at
    newTip: (i) => `New: added on ${fmt(i.added)}`,
    changedTip: (i) => 'Meaning changed in ' + i.changes.filter(isRecent).map((c) => `${(appById[c.app] || {}).name || c.app} on ${fmt(c.on)}`).join(', and in '),
    formatDate: (s) => new Date(s + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
  };
}
