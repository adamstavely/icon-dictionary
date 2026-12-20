<script setup>
import { ref, computed } from 'vue';
import { useRouter, withBase } from 'vitepress';
import Glyph from './Glyph.vue';
import ChangeBadge from './ChangeBadge.vue';
import GlyphTile from './GlyphTile.vue';
import SegControl from './SegControl.vue';
import { useDictionary, CHANGED_FOR_DAYS } from '../useDictionary.js';

const d = useDictionary();
const router = useRouter();
const app = ref('all');
const appsWithChanges = d.apps.filter((a) => d.changesIn(a.id).length);
const options = [{ value: 'all', label: 'All apps', count: d.changes.length }, ...appsWithChanges.map((a) => ({ value: a.id, label: a.name, count: d.changesIn(a.id).length }))];
// newest first
const list = computed(() => (app.value === 'all' ? d.changes : d.changesIn(app.value)).slice().sort((a, b) => b.on.localeCompare(a.on)));
// split by age: the last 90 days, then everything older
const sections = computed(() => [
  { key: 'recent', title: 'Recently changed', note: `(within the last ${CHANGED_FOR_DAYS} days)`, rows: list.value.filter(d.isRecent), empty: `No icons changed meaning in the last ${CHANGED_FOR_DAYS} days.` },
  { key: 'earlier', title: 'Earlier changes', note: '', rows: list.value.filter((c) => !d.isRecent(c)), empty: '' },
].filter((sct) => sct.rows.length || sct.empty));
const changed = d.icons.filter((i) => i.changes.length);
const open = (slug) => router.go(withBase('/?icon=' + slug));
</script>

<template>
  <section class="id-hero">
    <div class="id-wrap">
      <h1 class="id-h1">What’s changing in your app</h1>
      <p class="id-lede">A few icons are getting new jobs so each one means the same thing everywhere. Nothing goes away: every old job moves to its own icon.</p>
      <p class="id-lede" style="display:flex;align-items:center;gap:var(--space-2);font-size:var(--text-sm)"><ChangeBadge />In the dictionary, these icons carry this badge for {{ CHANGED_FOR_DAYS }} days after the change.</p>
      <div style="display:flex;align-items:center;gap:var(--space-3);margin-top:var(--space-6)">
        <div style="flex:1;min-width:0"><SegControl v-model="app" :options="options" label="App" /></div>
        <button type="button" class="btn btn-secondary" onclick="window.print()"><Glyph name="download" :size="15" />Print a cheat sheet</button>
      </div>
    </div>
  </section>

  <div class="id-wrap" style="padding-top:var(--space-6);padding-bottom:var(--space-16)">
    <section v-for="(sct, n) in sections" :key="sct.key" :style="n ? 'margin-top:var(--space-10)' : ''" :aria-labelledby="'id-ch-' + sct.key">
      <h2 :id="'id-ch-' + sct.key" class="id-group__h">{{ sct.title }}<em v-if="sct.note" class="id-ch__note">{{ sct.note }}</em><span>{{ sct.rows.length }}</span></h2>
      <div v-if="sct.rows.length" class="card" style="overflow:hidden">
        <table class="tbl id-ch id-ch--list">
          <thead><tr><th scope="col">Icon</th><th scope="col">Changed</th><th v-if="app === 'all'" scope="col">App</th><th scope="col">Used to mean</th><th scope="col">Now means</th><th scope="col">Looking for the old one?</th></tr></thead>
          <tbody>
            <tr v-for="c in sct.rows" :key="c.app + c.icon.slug" @click="open(c.icon.slug)">
              <td><a :href="withBase('/?icon=' + c.icon.slug)" :aria-label="c.icon.name" @click.stop><GlyphTile :name="c.icon.glyph" :size="32" /></a></td>
              <td class="sec" style="white-space:nowrap">{{ d.formatDate(c.on) }}</td>
              <td v-if="app === 'all'" class="sec">{{ d.appName(c.app) }}</td>
              <td class="sec">{{ c.was }}</td>
              <td><b>{{ c.icon.name }}</b></td>
              <td><span style="display:inline-flex;align-items:center;gap:var(--space-2)"><span class="id-now"><Glyph :name="c.nowIcon" :size="15" /></span>{{ c.now }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else class="muted" style="margin:0">{{ sct.empty }}</p>
    </section>

    <h2 class="id-group__h" style="margin-top:var(--space-10)">Every app, side by side<span>{{ changed.length }}</span></h2>
    <div class="card" style="overflow-x:auto">
      <table class="tbl id-ch">
        <thead><tr><th scope="col">Icon</th><th v-for="a in d.apps" :key="a.id" scope="col">{{ a.name }}</th></tr></thead>
        <tbody>
          <tr v-for="i in changed" :key="i.slug" @click="open(i.slug)">
            <th scope="row"><span style="display:inline-flex;align-items:center;gap:var(--space-2-5)"><GlyphTile :name="i.glyph" :size="28" />{{ i.name }}</span></th>
            <td v-for="a in d.apps" :key="a.id">
              <span v-if="i.changes.find((c) => c.app === a.id)" class="id-was"><Glyph :name="i.glyph" :size="13" />was {{ i.changes.find((c) => c.app === a.id).was }}</span>
              <span v-else-if="i.apps.includes(a.id)" class="sec" style="display:inline-flex;align-items:center;gap:4px"><Glyph name="check" :size="13" style="color:var(--success)" />Same</span>
              <span v-else class="muted">Not used</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
