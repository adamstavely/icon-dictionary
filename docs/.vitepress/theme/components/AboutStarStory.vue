<script setup>
// The star, before and after: one shape that meant two things, and how Iconary settled it. Built from the star's own entry.
import Glyph from './Glyph.vue';
import { useDictionary } from '../useDictionary.js';
const d = useDictionary();
const star = d.icon('star');
const c = star.changes[0];
</script>
<template>
  <div v-if="c" class="id-story">
    <div class="id-story__col">
      <div class="id-label">Before</div>
      <div class="id-story__row"><span class="id-story__tile"><Glyph name="star" :size="20" /></span><span><b>{{ star.name }}</b><span class="muted">in most apps</span></span></div>
      <div class="id-story__row"><span class="id-story__tile id-story__tile--warn"><Glyph name="star" :size="20" /></span><span><b>{{ c.was }}</b><span class="muted">in {{ d.appName(c.app) }}</span></span></div>
    </div>
    <span class="id-story__arrow" aria-hidden="true"><Glyph name="arrow-right" :size="20" :sw="2.25" class="id-story__arrow-r" /><Glyph name="arrow-down" :size="20" :sw="2.25" class="id-story__arrow-d" /></span>
    <div class="id-story__col">
      <div class="id-label">Now, in every app</div>
      <div class="id-story__row"><span class="id-story__tile"><Glyph name="star" :size="20" /></span><span><b>{{ star.name }}</b><span class="muted">one meaning</span></span></div>
      <div class="id-story__row"><span class="id-story__tile"><Glyph :name="c.nowIcon" :size="20" /></span><span><b>{{ c.now }}</b><span class="muted">its own icon</span></span></div>
    </div>
  </div>
</template>
