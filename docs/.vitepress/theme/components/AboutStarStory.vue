<script setup>
// The star, before and after: one shape that meant two things, and how Iconary settled it. Each row pairs an old
// use with what it became, so the eye can follow it across. Built from the star's own entry.
import Glyph from './Glyph.vue';
import { useDictionary } from '../useDictionary.js';
const d = useDictionary();
const star = d.icon('star');
const c = star.changes[0];
const rows = c ? [
  { before: { glyph: 'star', name: star.name, where: 'in most apps' }, after: { glyph: 'star', name: star.name, where: 'stays the same' } },
  { before: { glyph: 'star', name: c.was, where: 'in ' + d.appName(c.app), warn: true }, after: { glyph: c.nowIcon, name: c.now, where: 'gets its own icon' } },
] : [];
</script>
<template>
  <div v-if="c" class="id-story" role="table" aria-label="The star, before and after">
    <div class="id-story__head" role="row">
      <span role="columnheader">Before</span><span aria-hidden="true"></span><span role="columnheader">Now, in every app</span>
    </div>
    <div v-for="(r, n) in rows" :key="n" class="id-story__pair" role="row">
      <div class="id-story__row" role="cell">
        <span :class="['id-story__tile', r.before.warn && 'id-story__tile--warn']"><Glyph :name="r.before.glyph" :size="20" /></span>
        <span><b>{{ r.before.name }}</b><span class="muted">{{ r.before.where }}</span></span>
      </div>
      <Glyph name="arrow-right" :size="18" class="id-story__to" aria-hidden="true" />
      <div class="id-story__row" role="cell">
        <span class="id-story__tile"><Glyph :name="r.after.glyph" :size="20" /></span>
        <span><b>{{ r.after.name }}</b><span class="muted">{{ r.after.where }}</span></span>
      </div>
    </div>
  </div>
</template>
