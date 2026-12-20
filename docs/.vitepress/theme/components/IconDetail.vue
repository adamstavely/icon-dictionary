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
// the dictionary entry for the icon a moved meaning now lives under, when there is one
const nowEntry = (c) => c.nowSlug && d.icon(c.nowSlug);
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
// the size the stage shows the icon at; 24 is how most apps draw it
const sizes = [16, 20, 24, 32, 48];
const size = ref(48);
const shown = computed(() => forms.value.find((f) => f.key === preview.value) || forms.value[0]);
watch(() => props.icon.slug, () => { preview.value = 'base'; copyState.value = 'link'; });
function share() {
  navigator.share({ title: props.icon.name + ' | Iconary', text: props.icon.definition, url: link() }).catch(() => {});
}
</script>
<template>
  <aside class="card id-detail" :aria-label="icon.name">
    <div class="id-detail__hero">
      <div class="id-stage">
        <span class="id-stage__guide" aria-hidden="true"></span>
        <span :class="['id-stage__icon', 'id-stage__icon--' + size]">
          <tc-icon-swap v-if="swapReady" :key="icon.slug + size" :state.prop="preview">
            <Glyph v-for="f in forms" :key="f.key" :data-state="f.key" :name="f.glyph" :filled="f.filled" :size="size" :sw="size >= 32 ? 1.5 : 2" />
          </tc-icon-swap>
          <Glyph v-else :name="icon.glyph" :size="size" :sw="size >= 32 ? 1.5 : 2" />
        </span>
      </div>
      <div class="id-sizes" role="group" aria-label="Preview size">
        <button v-for="s in sizes" :key="s" type="button" :aria-pressed="size === s" @click="size = s">{{ s }}<span class="sr-only"> pixels</span></button>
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

      <section v-if="icon.variants.length" class="id-psec" aria-labelledby="id-variants-title">
        <h3 id="id-variants-title" class="id-psec__h"><Glyph name="layers" :size="14" :sw="2.25" />Other ways you’ll see it</h3>
        <ul class="id-variants">
          <li v-for="f in forms" :key="f.key">
            <button type="button" :aria-pressed="preview === f.key" @mouseenter="preview = f.key" @focus="preview = f.key" @click="preview = f.key"
              @mouseleave="preview = 'base'">
              <span class="id-variants__tile"><Glyph :name="f.glyph" :size="20" :filled="f.filled" /></span>
              <span><b>{{ f.label }}</b><span class="muted">{{ f.when }}</span></span>
            </button>
          </li>
        </ul>
      </section>

      <section v-if="icon.changes.length" :class="['id-mc', !d.isChanged(icon) && 'id-mc--past']" aria-labelledby="id-mc-title">
        <header class="id-mc__head">
          <ChangeBadge v-if="d.isChanged(icon)" />
          <div>
            <h3 id="id-mc-title" class="id-mc__title">{{ d.isChanged(icon) ? 'Meaning changed recently' : 'Past meanings' }}</h3>
            <p class="id-mc__sub">{{ d.isChanged(icon) ? 'Some apps used this icon for something else. That job has moved to its own icon.' : 'Some apps once used this icon for something else.' }}</p>
          </div>
        </header>
        <div v-for="c in icon.changes" :key="c.app" class="id-mc__item">
          <div class="id-mc__app"><b>{{ d.appName(c.app) }}</b><span>{{ d.formatDate(c.on) }}</span></div>
          <p class="id-mc__was"><span>Used to mean</span><b>{{ c.was }}</b></p>
          <p class="id-mc__nowline">For “{{ c.was.toLowerCase() }}”, you’ll now see:</p>
          <button v-if="nowEntry(c)" type="button" class="id-mc__now" @click="$emit('select', nowEntry(c).slug)">
            <span class="id-mc__tile"><Glyph :name="c.nowIcon" :size="16" /></span><b>{{ c.now }}</b><Glyph name="chevron-right" :size="14" class="id-mc__chev" />
          </button>
          <span v-else class="id-mc__now id-mc__now--static"><span class="id-mc__tile"><Glyph :name="c.nowIcon" :size="16" /></span><b>{{ c.now }}</b></span>
        </div>
        <a class="id-mc__all" :href="withBase('/changes')">See everything that’s changing<Glyph name="chevron-right" :size="14" /></a>
      </section>

      <section v-if="icon.confusedWith.length" class="id-psec" aria-labelledby="id-alike-title">
        <h3 id="id-alike-title" class="id-psec__h"><Glyph name="arrow-left-right" :size="14" :sw="2.25" />Not to be confused with</h3>
        <ul class="id-variants">
          <li v-for="slug in icon.confusedWith" :key="slug">
            <button type="button" @click="$emit('select', slug)">
              <GlyphTile :name="d.icon(slug).glyph" :size="30" />
              <span class="id-psec__text"><b>{{ d.icon(slug).name }}</b><span class="muted">{{ d.icon(slug).spot }}</span></span>
              <Glyph name="chevron-right" :size="14" class="id-psec__chev" />
            </button>
          </li>
        </ul>
      </section>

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
