<script setup>
import Glyph from './Glyph.vue';
const props = defineProps({ name: String, size: { type: Number, default: 40 }, selected: Boolean });
</script>
<template>
  <span class="idg" :data-sel="selected ? '1' : undefined" :style="{ width: size + 'px', height: size + 'px', borderRadius: Math.round(size * .26) + 'px' }">
    <Glyph :name="name" :size="Math.round(size * .5)" />
  </span>
</template>
