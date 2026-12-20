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
// Icon and color changes, in one shape so they share the tables
const all = [
  ...d.changes.map((c) => ({ key: 'i:' + c.app + c.icon.slug, app: c.app, on: c.on, was: c.was, href: withBase('/?icon=' + c.icon.slug),
    label: c.icon.name, glyph: c.icon.glyph, nowMeans: c.icon.name, nowName: c.now, nowGlyph: c.nowIcon })),
  ...d.colorChanges.map((c) => ({ key: 'c:' + c.app + c.color.id, app: c.app, on: c.on, was: c.was, href: withBase('/colors#' + c.color.id),
    label: c.color.name, token: c.color.token, nowMeans: c.color.means, nowName: c.now.name, nowToken: c.now.token })),
];
const inApp = (id) => all.filter((c) => c.app === id);
const appsWithChanges = d.apps.filter((a) => inApp(a.id).length);
const options = [{ value: 'all', label: 'All apps', count: all.length }, ...appsWithChanges.map((a) => ({ value: a.id, label: a.name, count: inApp(a.id).length }))];
// newest first
const list = computed(() => (app.value === 'all' ? all : inApp(app.value)).slice().sort((a, b) => b.on.localeCompare(a.on)));
// split by age: the last 90 days, then everything older
const sections = computed(() => [
  { key: 'recent', title: 'Recently changed', note: `(within the last ${CHANGED_FOR_DAYS} days)`, rows: list.value.filter(d.isRecent), empty: `No icons or colors changed meaning in the last ${CHANGED_FOR_DAYS} days.` },
  { key: 'earlier', title: 'Earlier changes', note: '', rows: list.value.filter((c) => !d.isRecent(c)), empty: '' },
].filter((sct) => sct.rows.length || sct.empty));
const open = (href) => router.go(href);
</script>

<template>
  <section class="id-hero">
    <div class="id-wrap">
      <h1 class="id-h1">What’s changing in your app</h1>
      <p class="id-lede">A few icons and colors are getting new jobs so each one means the same thing everywhere. Nothing goes away: every old job moves to its own icon or color.</p>
      <p class="id-lede" style="display:flex;align-items:center;gap:var(--space-2);font-size:var(--text-sm)"><ChangeBadge />On the Icons and Colors pages, these carry this mark for {{ CHANGED_FOR_DAYS }} days after the change.</p>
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
          <thead><tr><th scope="col">Icon or color</th><th scope="col">Changed</th><th v-if="app === 'all'" scope="col">App</th><th scope="col">Used to mean</th><th scope="col">Now means</th><th scope="col">Looking for the old one?</th></tr></thead>
          <tbody>
            <tr v-for="c in sct.rows" :key="c.key" @click="open(c.href)">
              <td><a :href="c.href" :aria-label="c.label" @click.stop>
                <GlyphTile v-if="c.glyph" :name="c.glyph" :size="32" />
                <span v-else class="id-ch__swatch" :style="{ background: 'var(--' + c.token + ')' }"></span>
              </a></td>
              <td class="sec" style="white-space:nowrap">{{ d.formatDate(c.on) }}</td>
              <td v-if="app === 'all'" class="sec">{{ d.appName(c.app) }}</td>
              <td class="sec">{{ c.was }}</td>
              <td><b>{{ c.nowMeans }}</b></td>
              <td><span style="display:inline-flex;align-items:center;gap:var(--space-2)">
                <span v-if="c.nowGlyph" class="id-now"><Glyph :name="c.nowGlyph" :size="15" /></span><span v-else class="id-now id-now--swatch" :style="{ background: 'var(--' + c.nowToken + ')' }"></span>{{ c.nowName }}
              </span></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else class="muted" style="margin:0">{{ sct.empty }}</p>
    </section>

  </div>
</template>
