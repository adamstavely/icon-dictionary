<script setup>
// One icon's full entry. mode="panel": beside the dictionary grid (look-alikes switch the panel).
// mode="page": on the icon's own page (look-alikes are links).
import { withBase } from 'vitepress';
import Glyph from './Glyph.vue';
import GlyphTile from './GlyphTile.vue';
import ChangeBadge from './ChangeBadge.vue';
import { useDictionary } from '../useDictionary.js';
const props = defineProps({ icon: Object, mode: { type: String, default: 'panel' } });
defineEmits(['select']);
const d = useDictionary();
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
</script>
<template>
  <aside class="card id-detail" :aria-label="icon.name">
    <div class="id-detail__hero">
      <span class="id-detail__big"><Glyph :name="icon.glyph" :size="48" :sw="1.5" /></span>
      <div class="id-detail__sizes" aria-hidden="true">
        <span v-for="s in [16, 20, 24]" :key="s"><Glyph :name="icon.glyph" :size="s" /><em>{{ s }}</em></span>
      </div>
    </div>
    <div class="id-detail__body">
      <component :is="mode === 'page' ? 'h1' : 'h2'" class="id-detail__title">{{ icon.name }}</component>
      <p class="id-detail__def">{{ icon.definition }}</p>
      <dl class="id-facts">
        <div><dt>Use it to</dt><dd>{{ cap(icon.useItTo) }}</dd></div>
        <div><dt>How to spot it</dt><dd>{{ icon.spot }}</dd></div>
        <div><dt>Used in</dt><dd>{{ d.appList(icon) }}</dd></div>
      </dl>

      <div v-if="icon.changes.length" class="id-retire">
        <div style="display:flex;align-items:center;gap:var(--space-2)"><ChangeBadge /><div class="id-label">Meaning updated: older meanings, retiring</div></div>
        <div v-for="c in icon.changes" :key="c.app" class="id-retire__row">
          <span class="sec">{{ d.appName(c.app) }}:</span> <s class="muted">{{ c.was }}</s>
          <span class="muted"> → now </span><b>{{ c.now }}</b>
          <Glyph :name="c.nowIcon" :size="14" style="color:var(--secondary-foreground);margin-left:4px;vertical-align:-2px" />
        </div>
        <a class="linkish" :href="withBase('/changes')" style="display:inline-block;font-size:var(--text-sm);margin-top:var(--space-1-5)">See everything that’s changing</a>
      </div>

      <div v-if="icon.confusedWith.length">
        <div class="id-label">Not to be confused with</div>
        <div class="id-confuse">
          <component v-for="slug in icon.confusedWith" :key="slug" :is="mode === 'page' ? 'a' : 'button'"
            :type="mode === 'page' ? undefined : 'button'" :href="mode === 'page' ? withBase('/icons/' + slug) : undefined"
            class="id-confuse__row" @click="mode !== 'page' && $emit('select', slug)">
            <GlyphTile :name="d.icon(slug).glyph" :size="30" />
            <span style="flex:1;min-width:0"><b>{{ d.icon(slug).name }}</b><span class="muted"> — {{ d.icon(slug).spot }}</span></span>
            <Glyph name="chevron_right" :size="14" style="color:var(--ink-4);flex:none" />
          </component>
        </div>
      </div>

      <a v-if="mode === 'panel'" class="linkish" :href="withBase('/icons/' + icon.slug)" style="font-size:var(--text-sm)">Open this icon’s page to share it</a>
    </div>
  </aside>
</template>
