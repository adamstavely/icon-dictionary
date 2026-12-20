<script setup>
// One "how to use Iconary" step on the About page: an icon, a short title and a line or two of text.
import Glyph from './Glyph.vue';
defineProps({ icon: String, title: String });
</script>
<template>
  <div class="id-step">
    <span class="id-step__icon"><Glyph :name="icon" :size="18" /></span>
    <div><b>{{ title }}</b><span><slot /></span></div>
  </div>
</template>
