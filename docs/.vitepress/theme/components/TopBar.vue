<script setup>
import { useData, withBase } from 'vitepress';
import Glyph from './Glyph.vue';
defineProps({ active: String });
const { theme } = useData();
</script>
<template>
  <header class="id-top">
    <div class="id-top__in">
      <a class="id-brand" :href="withBase('/')">
        <span class="id-brand__mark"><Glyph name="book" :size="16" /></span>
        <span>Icon dictionary</span>
      </a>
      <span class="id-top__div"></span>
      <nav aria-label="Sections" style="display:flex;align-items:center;gap:var(--space-1)">
        <a :class="['navlink', active === 'dictionary' && 'active']" :aria-current="active === 'dictionary' ? 'page' : undefined" :href="withBase('/')">Dictionary</a>
        <a :class="['navlink', active === 'changes' && 'active']" :aria-current="active === 'changes' ? 'page' : undefined" :href="withBase('/changes')">What’s changing</a>
      </nav>
      <div style="flex:1"></div>
      <a class="btn btn-secondary" :href="theme.reportUrl || withBase('/contributing#report-a-mismatch')"><Glyph name="issue" :size="15" />Report a mismatch</a>
    </div>
  </header>
</template>
