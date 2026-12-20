<script setup>
// One icon's full entry, beside the dictionary grid. Look-alikes switch the panel.
import { ref, computed, watch, onMounted } from 'vue';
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
const canShare = ref(false), swapReady = ref(false);
onMounted(async () => {
  canShare.value = typeof navigator.share === 'function';
  // Trenchcoat's elements run in the browser only. The swaps render once Icon Swap is defined, so it sees every state change.
  await import('@adamstavely/trenchcoat/icon-swap');
  swapReady.value = true;
});
// Copy link: the link icon turns into a tick (Trenchcoat Icon Swap) and a toast confirms it (Trenchcoat Toaster)
const copyState = ref('link');
async function copy() {
  await navigator.clipboard.writeText(link());
  copyState.value = 'done';
  const { toast } = await import('@adamstavely/trenchcoat/toaster');
  toast.success('Link copied', { description: `It opens Iconary at ${props.icon.name}.` });
}

// The forms of this icon. Pointing at one in "Other ways you'll see it" shows it in the big preview (Icon Swap).
const forms = computed(() => [
  { key: 'base', label: 'Outline', glyph: props.icon.glyph, filled: false, when: 'The usual form.' },
  ...props.icon.variants.map((v, n) => ({ key: 'v' + n, ...v })),
]);
const preview = ref('base');
const shown = computed(() => forms.value.find((f) => f.key === preview.value) || forms.value[0]);
watch(() => props.icon.slug, () => { preview.value = 'base'; copyState.value = 'link'; });
function share() {
  navigator.share({ title: props.icon.name + ' | Iconary', text: props.icon.definition, url: link() }).catch(() => {});
}
</script>
<template>
  <aside class="card id-detail" :aria-label="icon.name">
    <div class="id-detail__hero">
      <span class="id-detail__big">
        <tc-icon-swap v-if="swapReady" :key="icon.slug" :state.prop="preview">
          <Glyph v-for="f in forms" :key="f.key" :data-state="f.key" :name="f.glyph" :filled="f.filled" :size="48" :sw="1.5" />
        </tc-icon-swap>
        <Glyph v-else :name="icon.glyph" :size="48" :sw="1.5" />
      </span>
      <div class="id-detail__sizes" aria-hidden="true">
        <span v-for="s in [16, 20, 24]" :key="s"><Glyph :name="shown.glyph" :filled="shown.filled" :size="s" /><em>{{ s }}</em></span>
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
          <li v-for="f in forms" :key="f.key">
            <button type="button" :aria-pressed="preview === f.key" @mouseenter="preview = f.key" @focus="preview = f.key" @click="preview = f.key"
              @mouseleave="preview = 'base'">
              <span class="id-variants__tile"><Glyph :name="f.glyph" :size="20" :filled="f.filled" /></span>
              <span><b>{{ f.label }}</b><span class="muted">{{ f.when }}</span></span>
            </button>
          </li>
        </ul>
      </div>

      <div v-if="icon.changes.length" :class="['id-retire', !d.isChanged(icon) && 'id-retire--past']">
        <div style="display:flex;align-items:center;gap:var(--space-2)"><ChangeBadge v-if="d.isChanged(icon)" /><div class="id-label">{{ d.isChanged(icon) ? 'Meaning updated: older meanings, retiring' : 'Older meanings' }}</div></div>
        <div v-for="c in icon.changes" :key="c.app" class="id-retire__row">
          <span class="sec">{{ d.appName(c.app) }}:</span> <span>{{ c.was }}</span>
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
        <span class="muted">Share this icon</span>
        <span style="display:flex;gap:var(--space-1)">
          <button v-if="canShare" type="button" class="btn btn-ghost btn-sm" @click="share">Share…</button>
          <button type="button" class="btn btn-ghost btn-sm" @click="copy">
            <tc-icon-swap v-if="swapReady" :state.prop="copyState" revert-after="1600" @tc-state-change="copyState = 'link'">
              <Glyph data-state="link" name="link" :size="15" /><Glyph data-state="done" name="check" :size="15" />
            </tc-icon-swap><Glyph v-else name="link" :size="15" />Copy link</button>
        </span>
      </div>
    </div>
  </aside>
</template>
