<script setup>
// Every color that carries a meaning, as a row of swatches that link to their cards. Used on the About page.
import { withBase } from 'vitepress';
import { useDictionary } from '../useDictionary.js';
const d = useDictionary();
</script>
<template>
  <div class="id-about-colors">
    <a v-for="c in d.colors" :key="c.id" class="id-about-colors__item" :href="withBase('/colors#' + c.id)">
      <span class="id-about-colors__chip" :style="{ background: 'var(--' + c.token + ')' }"></span>
      <b>{{ c.name }}</b><span>{{ c.means }}</span>
    </a>
  </div>
</template>
