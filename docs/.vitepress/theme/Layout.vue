<script setup>
import { computed, onMounted } from 'vue';
import { useData, withBase, Content } from 'vitepress';
import TopBar from './components/TopBar.vue';
import DictionaryPage from './components/DictionaryPage.vue';
import ChangesPage from './components/ChangesPage.vue';
import IconPage from './components/IconPage.vue';
import { useDictionary, today } from './useDictionary.js';
const { page, frontmatter } = useData();
const d = useDictionary();
onMounted(() => { today.value = Date.now(); });
const kind = computed(() => page.value.isNotFound ? '404'
  : page.value.relativePath.startsWith('icons/') ? 'icon'
  : frontmatter.value.layout === 'dictionary' ? 'dictionary'
  : frontmatter.value.layout === 'changes' ? 'changes'
  : frontmatter.value.layout === 'wide' ? 'wide' : 'doc');
</script>
<template>
  <TopBar :active="kind === 'icon' ? 'dictionary' : kind" />
  <main>
    <DictionaryPage v-if="kind === 'dictionary'" />
    <ChangesPage v-else-if="kind === 'changes'" />
    <IconPage v-else-if="kind === 'icon'" />
    <div v-else-if="kind === '404'" class="id-wrap id-doc"><h1>Page not found</h1><p><a :href="withBase('/')">Go to the icon dictionary</a></p></div>
    <div v-else-if="kind === 'wide'" class="id-wrap"><Content /></div>
    <div v-else class="id-wrap id-doc"><Content /></div>
  </main>
  <footer class="id-foot">
    <div class="id-wrap">
      <span>Icon shapes from the IMIN design system, last copied {{ d.glyphsSynced }}.</span>
      <a class="linkish" :href="withBase('/contributing')">How to update this dictionary</a>
    </div>
  </footer>
</template>
