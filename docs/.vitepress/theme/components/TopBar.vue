<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { useData, withBase } from 'vitepress';
import Glyph from './Glyph.vue';
defineProps({ active: String });
const { theme, isDark } = useData();
const open = ref(false);
const menu = ref(null);
function setDark(v) { isDark.value = v; open.value = false; }
function onDoc(e) { if (open.value && menu.value && !menu.value.contains(e.target)) open.value = false; }
function onKey(e) { if (e.key === 'Escape') open.value = false; }
onMounted(() => { document.addEventListener('pointerdown', onDoc); document.addEventListener('keydown', onKey); });
onBeforeUnmount(() => { document.removeEventListener('pointerdown', onDoc); document.removeEventListener('keydown', onKey); });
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
      <span class="id-top__div"></span>
      <a class="btn btn-ghost btn-icon" title="How to update this dictionary" aria-label="How to update this dictionary" :href="withBase('/contributing')"><Glyph name="help" :size="21" /></a>
      <button class="btn btn-ghost btn-icon" type="button" :title="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
        :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'" @click="isDark = !isDark">
        <Glyph :name="isDark ? 'sun' : 'moon'" :size="21" />
      </button>
      <div ref="menu" class="id-acct">
        <button class="id-acct__btn" type="button" aria-label="Account and display" aria-haspopup="menu" :aria-expanded="open" @click="open = !open">
          <span class="av av-me id-acct__av" aria-hidden="true"><Glyph name="user" :size="17" /></span>
        </button>
        <div v-if="open" class="menu id-acct__menu" role="menu" aria-label="Account and display">
          <div class="menu__group">Appearance</div>
          <button class="menu__item" role="menuitemradio" :aria-checked="!isDark" @click="setDark(false)"><span class="menu__icon"><Glyph name="sun" :size="16" /></span><span class="menu__text">Light</span><Glyph v-if="!isDark" class="menu__check" name="check" :size="15" /></button>
          <button class="menu__item" role="menuitemradio" :aria-checked="isDark" @click="setDark(true)"><span class="menu__icon"><Glyph name="moon" :size="16" /></span><span class="menu__text">Dark</span><Glyph v-if="isDark" class="menu__check" name="check" :size="15" /></button>
          <div class="menu__sep"></div>
          <a class="menu__item" role="menuitem" :href="withBase('/contributing')"><span class="menu__icon"><Glyph name="help" :size="16" /></span>How to update this dictionary</a>
          <a class="menu__item" role="menuitem" :href="theme.reportUrl || withBase('/contributing#report-a-mismatch')"><span class="menu__icon"><Glyph name="issue" :size="16" /></span>Report a mismatch</a>
        </div>
      </div>
    </div>
  </header>
</template>
