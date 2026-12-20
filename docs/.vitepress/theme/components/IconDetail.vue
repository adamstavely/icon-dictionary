<script setup>
// One icon's full entry, beside the dictionary grid. Look-alikes switch the panel.
import { ref, onMounted } from 'vue';
import { withBase } from 'vitepress';
import Glyph from './Glyph.vue';
import GlyphTile from './GlyphTile.vue';
import ChangeBadge from './ChangeBadge.vue';
import { useDictionary } from '../useDictionary.js';
const props = defineProps({ icon: Object });
defineEmits(['select']);
const d = useDictionary();
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// A link that opens the dictionary with this icon selected
const link = () => location.origin + withBase('/') + '?icon=' + props.icon.slug;
const canShare = ref(false), copied = ref(false);
onMounted(() => { canShare.value = typeof navigator.share === 'function'; });
let timer;
async function copy() {
  await navigator.clipboard.writeText(link());
  copied.value = true; clearTimeout(timer); timer = setTimeout(() => (copied.value = false), 2000);
}
function share() {
  navigator.share({ title: props.icon.name + ' | Icon dictionary', text: props.icon.definition, url: link() }).catch(() => {});
}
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
      <h2 class="id-detail__title">{{ icon.name }}</h2>
      <p class="id-detail__def">{{ icon.definition }}</p>
      <dl class="id-facts">
        <div><dt>Use it to</dt><dd>{{ cap(icon.useItTo) }}</dd></div>
        <div><dt>How to spot it</dt><dd>{{ icon.spot }}</dd></div>
        <div><dt>Used in</dt><dd>{{ d.appList(icon) }}</dd></div>
      </dl>

      <div v-if="icon.variants.length">
        <div class="id-label">Other ways you’ll see it</div>
        <ul class="id-variants">
          <li>
            <span class="id-variants__tile"><Glyph :name="icon.glyph" :size="20" /></span>
            <span><b>Outline</b><span class="muted">The usual form.</span></span>
          </li>
          <li v-for="v in icon.variants" :key="v.label">
            <span class="id-variants__tile"><Glyph :name="v.glyph" :size="20" :filled="v.filled" /></span>
            <span><b>{{ v.label }}</b><span class="muted">{{ v.when }}</span></span>
          </li>
        </ul>
      </div>

      <div v-if="icon.changes.length" :class="['id-retire', !d.isChanged(icon) && 'id-retire--past']">
        <div style="display:flex;align-items:center;gap:var(--space-2)"><ChangeBadge v-if="d.isChanged(icon)" /><div class="id-label">{{ d.isChanged(icon) ? 'Meaning updated: older meanings, retiring' : 'Older meanings' }}</div></div>
        <div v-for="c in icon.changes" :key="c.app" class="id-retire__row">
          <span class="sec">{{ d.appName(c.app) }}:</span> <s class="muted">{{ c.was }}</s>
          <span class="muted"> → now </span><b>{{ c.now }}</b>
          <Glyph :name="c.nowIcon" :size="14" style="color:var(--secondary-foreground);margin-left:4px;vertical-align:-2px" />
          <span class="muted" style="font-size:var(--text-xs);margin-left:var(--space-1-5)">since {{ d.formatDate(c.on) }}</span>
        </div>
        <a class="linkish" :href="withBase('/changes')" style="display:inline-block;font-size:var(--text-sm);margin-top:var(--space-1-5)">See everything that’s changing</a>
      </div>

      <div v-if="icon.confusedWith.length">
        <div class="id-label">Not to be confused with</div>
        <div class="id-confuse">
          <button v-for="slug in icon.confusedWith" :key="slug" type="button" class="id-confuse__row" @click="$emit('select', slug)">
            <GlyphTile :name="d.icon(slug).glyph" :size="30" />
            <span style="flex:1;min-width:0"><b>{{ d.icon(slug).name }}</b><span class="muted"> — {{ d.icon(slug).spot }}</span></span>
            <Glyph name="chevron-right" :size="14" style="color:var(--ink-4);flex:none" />
          </button>
        </div>
      </div>

      <div class="id-share">
        <span class="muted" aria-live="polite">{{ copied ? 'Link copied' : 'Share this icon' }}</span>
        <span style="display:flex;gap:var(--space-1)">
          <button v-if="canShare" type="button" class="btn btn-ghost btn-sm" @click="share">Share…</button>
          <button type="button" class="btn btn-ghost btn-sm" @click="copy"><Glyph :name="copied ? 'check' : 'link'" :size="15" />Copy link</button>
        </span>
      </div>
    </div>
  </aside>
</template>
