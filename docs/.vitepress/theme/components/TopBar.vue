<script setup>
import { useData, withBase } from 'vitepress';
import Glyph from './Glyph.vue';
defineProps({ active: String });
const { theme, isDark } = useData();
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
      <a class="btn btn-secondary" :href="theme.reportUrl"><Glyph name="issue" :size="15" />Report a mismatch</a>
      <span class="id-top__div"></span>
      <button class="btn btn-ghost btn-icon" type="button" :title="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
        :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'" @click="isDark = !isDark">
        <Glyph :name="isDark ? 'sun' : 'moon'" :size="21" />
      </button>
      <span class="av av-me id-acct__av" aria-hidden="true"><Glyph name="user" :size="17" /></span>
    </div>
  </header>
</template>
