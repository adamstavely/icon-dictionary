<script setup>
// A row of real entries from the dictionary, side by side, each linking to its card. Used on the About page.
import { withBase } from 'vitepress';
import GlyphTile from './GlyphTile.vue';
import { useDictionary } from '../useDictionary.js';
const props = defineProps({ slugs: Array });
const d = useDictionary();
</script>
<template>
  <div class="id-lookalikes">
    <a v-for="s in slugs" :key="s" class="id-lookalikes__card" :href="withBase('/') + '?icon=' + s">
      <GlyphTile :name="d.icon(s).glyph" :size="40" />
      <b>{{ d.icon(s).name }}</b>
      <span>{{ d.icon(s).definition }}</span>
    </a>
  </div>
</template>
