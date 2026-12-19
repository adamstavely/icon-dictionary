<script setup>
import { useDictionary } from '../useDictionary.js';
defineProps({ name: String, size: { type: Number, default: 20 }, sw: { type: Number, default: 1.75 } });
const { glyphs } = useDictionary();
</script>
<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" :stroke-width="sw"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" v-html="glyphs[name] || ''" />
</template>
