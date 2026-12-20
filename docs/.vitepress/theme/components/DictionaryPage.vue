<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { withBase } from 'vitepress';
import Glyph from './Glyph.vue';
import HeroArt from './HeroArt.vue';
import ChangeBadge from './ChangeBadge.vue';
import GlyphTile from './GlyphTile.vue';
import IconTile from './IconTile.vue';
import IconMarks from './IconMarks.vue';
import IconDetail from './IconDetail.vue';
import SegControl from './SegControl.vue';
import { useDictionary, NEW_FOR_DAYS, CHANGED_FOR_DAYS } from '../useDictionary.js';

const d = useDictionary();
const q = ref(''), app = ref('all'), view = ref('az'), show = ref('all'), sel = ref(null);

// Press / anywhere (outside a field) to jump to the search, as on most reference sites
const qBox = ref(null);
function slash(e) {
  if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
  const t = e.target;
  if (t.closest && t.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')) return;
  e.preventDefault();
  qBox.value?.focus();
  qBox.value?.select();
}
onMounted(() => window.addEventListener('keydown', slash));
onBeforeUnmount(() => window.removeEventListener('keydown', slash));

// keep the search in the address, so a search or a selected icon can be shared
onMounted(() => {
  const p = new URLSearchParams(location.search);
  if (p.get('q')) q.value = p.get('q');
  if (p.get('app')) app.value = p.get('app');
  if (p.get('view')) view.value = p.get('view');
  if (['new', 'changed'].includes(p.get('show'))) show.value = p.get('show');
  if (p.get('icon') && d.icon(p.get('icon'))) sel.value = p.get('icon');
});
watch([q, app, view, show, sel], () => {
  const p = new URLSearchParams();
  if (q.value.trim()) p.set('q', q.value.trim());
  if (app.value !== 'all') p.set('app', app.value);
  if (view.value !== 'az') p.set('view', view.value);
  if (show.value !== 'all') p.set('show', show.value);
  if (sel.value) p.set('icon', sel.value);
  history.replaceState(history.state, '', location.pathname + '?' + p.toString());
});

const ql = computed(() => q.value.trim().toLowerCase());
const shapeLabel = Object.fromEntries(d.shapes.map((s) => [s.id, s.label]));
const taskLabel = Object.fromEntries(d.tasks.map((t) => [t.id, t.label]));
const text = (i) => [i.name, i.glyph, i.definition, i.useItTo, i.spot, shapeLabel[i.shape], taskLabel[i.task]].join(' ').toLowerCase();
const oldHit = (i) => ql.value && i.changes.find((c) => c.was.toLowerCase().includes(ql.value));
const matching = computed(() => d.icons.filter((i) => (app.value === 'all' || i.apps.includes(app.value)) && (!ql.value || text(i).includes(ql.value) || oldHit(i))));
const kinds = { all: () => true, new: (i) => d.isNew(i), changed: (i) => d.isChanged(i) };
const shown = computed(() => matching.value.filter(kinds[show.value]));
const shows = computed(() => [
  { value: 'all', label: 'All', count: matching.value.length },
  { value: 'new', label: 'New', count: matching.value.filter(kinds.new).length },
  { value: 'changed', label: 'Changed', count: matching.value.filter(kinds.changed).length },
]);
const summary = computed(() => {
  const what = { all: 'icons', new: 'new icons', changed: 'recently changed icons' }[show.value];
  return `${shown.value.length} ${what}` + (ql.value ? ` match “${q.value.trim()}”` : '') + (app.value !== 'all' ? ` in ${d.appName(app.value)}` : '');
});
const sorted = computed(() => shown.value.slice().sort((a, b) => a.name.localeCompare(b.name)));
const noteFor = (i) => { const h = ql.value && !text(i).includes(ql.value) && oldHit(i); return h ? `In ${d.appName(h.app)}, “${h.was}” is now ${h.now}. This icon now means ${i.name}.` : null; };
// the panel shows the picked icon while it's in the results, otherwise the first result
const firstShown = computed(() => view.value === 'az' ? sorted.value[0] : view.value === 'shape'
  ? d.shapes.map((s) => shown.value.find((i) => i.shape === s.id)).find(Boolean)
  : d.tasks.map((t) => shown.value.find((i) => i.task === t.id)).find(Boolean));
const current = computed(() => (sel.value && shown.value.some((i) => i.slug === sel.value) ? d.icon(sel.value) : firstShown.value) || d.icons[0]);
const clear = () => { q.value = ''; app.value = 'all'; show.value = 'all'; };
const views = [{ value: 'az', label: 'A–Z' }, { value: 'shape', label: 'By shape' }, { value: 'task', label: 'By task' }];
</script>

<template>
  <section class="id-hero">
    <div class="id-wrap">
      <HeroArt kind="icons" />
      <h1 class="id-h1">What does this icon mean?</h1>
      <p class="id-lede">Every icon in our apps has one meaning. Search by its name, what it looks like, or what you want to do.</p>
      <div class="id-filters">
        <div style="flex:1;min-width:0">
          <label for="id-q" class="field-label">Search</label>
          <div class="id-search">
            <Glyph name="search" :size="19" style="color:var(--secondary-foreground);flex:none" />
            <input id="id-q" ref="qBox" v-model="q" placeholder="Try “star”, “arrow” or “priority”" autocomplete="off" aria-keyshortcuts="/" @keydown.esc="q ? (q = '') : $event.target.blur()" />
            <kbd v-if="!q" class="id-kbd" title="Press / to search">/</kbd>
            <button v-if="q" type="button" class="btn btn-ghost btn-icon btn-sm" aria-label="Clear search" @click="q = ''"><Glyph name="x" :size="15" /></button>
          </div>
        </div>
        <div style="width:240px;flex:none">
          <label for="id-app" class="field-label">Show icons used in</label>
          <div class="id-appsel">
            <select id="id-app" v-model="app">
              <option value="all">All apps</option>
              <option v-for="a in d.apps" :key="a.id" :value="a.id">{{ a.name }}</option>
            </select>
          </div>
        </div>
      </div>
      <div class="id-meta">
        <span>{{ d.icons.length }} icons across {{ d.apps.length }} apps</span>
        <span class="id-legend"><span class="id-new">New</span><span>marks an icon added in the last {{ NEW_FOR_DAYS }} days.</span></span>
        <span class="id-legend"><ChangeBadge /><span>marks one whose meaning changed in some apps in the last {{ CHANGED_FOR_DAYS }} days.</span> <a class="linkish" :href="withBase('/changes')">See what changed</a></span>
      </div>
    </div>
  </section>

  <div class="id-wrap id-main">
    <div style="min-width:0">
      <div class="id-bar">
        <SegControl v-model="show" :options="shows" size="sm" label="Show" />
        <span class="sr-only" aria-live="polite">{{ summary }}</span>
        <SegControl v-model="view" :options="views" size="sm" label="Browse by" />
      </div>

      <div v-if="!shown.length && matching.length" class="card empty" role="status">
        <div class="empty__title">{{ show === 'new' ? 'No new icons' : 'No changed meanings' }}<template v-if="ql"> match “{{ q.trim() }}”</template><template v-if="app !== 'all'"> in {{ d.appName(app) }}</template></div>
        <div class="empty__text">{{ show === 'new' ? `Icons show here for ${NEW_FOR_DAYS} days after they’re added.` : `Icons show here for ${CHANGED_FOR_DAYS} days after their meaning changes.` }}</div>
        <div class="empty__action"><button type="button" class="btn btn-secondary" @click="show = 'all'">Show all icons</button></div>
      </div>
      <div v-else-if="!shown.length" class="card empty" role="status">
        <div class="empty__title">No icons match “{{ q.trim() }}”</div>
        <div class="empty__text">Describe its shape, like “arrow” or “circle”, or what you wanted to do.</div>
        <div class="empty__action"><button type="button" class="btn btn-secondary" @click="clear">Clear search</button></div>
      </div>

      <div v-if="view === 'az' && shown.length" class="id-grid">
        <IconTile v-for="i in sorted" :key="i.slug" :icon="i" :note="noteFor(i)" :selected="current.slug === i.slug" @pick="sel = $event" />
      </div>

      <template v-if="view === 'shape'">
        <template v-for="s in d.shapes" :key="s.id">
          <section v-if="shown.some((i) => i.shape === s.id)" class="id-group">
            <h2 class="id-group__h">{{ s.label }}<span>{{ shown.filter((i) => i.shape === s.id).length }}</span></h2>
            <div class="id-grid">
              <IconTile v-for="i in shown.filter((i) => i.shape === s.id)" :key="i.slug" :icon="i" :note="noteFor(i)" :selected="current.slug === i.slug" @pick="sel = $event" />
            </div>
          </section>
        </template>
      </template>

      <template v-if="view === 'task'">
        <template v-for="t in d.tasks" :key="t.id">
          <section v-if="shown.some((i) => i.task === t.id)" class="id-group">
            <h2 class="id-group__h">{{ t.label }}<span>{{ shown.filter((i) => i.task === t.id).length }}</span></h2>
            <div class="card id-rows">
              <button v-for="i in shown.filter((i) => i.task === t.id)" :key="i.slug" type="button" class="id-row" :aria-pressed="current.slug === i.slug" @click="sel = i.slug">
                <span style="flex:1;min-width:0"><span class="muted">I want to </span>{{ i.useItTo }}</span>
                <span class="id-row__ans"><GlyphTile :name="i.glyph" :size="28" :selected="current.slug === i.slug" />{{ i.name }}<IconMarks :icon="i" style="align-self:center;margin-left:auto" /></span>
              </button>
            </div>
          </section>
        </template>
      </template>
    </div>
    <div v-if="shown.length" class="id-side"><IconDetail :icon="current" @select="sel = $event" /></div>
  </div>
</template>
