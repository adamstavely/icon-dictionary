<script setup>
// A Lucide icon, drawn the way Lucide draws it: 24px grid, 2px round strokes. `filled` fills its shapes too.
import { useDictionary } from '../useDictionary.js';
defineProps({ name: String, size: { type: Number, default: 20 }, sw: { type: Number, default: 2 }, filled: Boolean });
const { glyphs } = useDictionary();
</script>
<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" :fill="filled ? 'currentColor' : 'none'" stroke="currentColor" :stroke-width="sw"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" v-html="glyphs[name] || ''" />
</template>
