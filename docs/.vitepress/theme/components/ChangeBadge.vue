<script setup>
import Glyph from './Glyph.vue';
defineProps({ title: String });
</script>
<template>
  <span class="id-badge id-badge--inline" :title="title" :aria-label="title" :role="title ? 'img' : undefined" :aria-hidden="title ? undefined : 'true'">
    <Glyph name="rotate-ccw-clock" :size="12" :sw="2.5" />
  </span>
</template>
