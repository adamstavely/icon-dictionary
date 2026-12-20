<script setup>
import { computed, onMounted } from 'vue';
import { useData, withBase, Content } from 'vitepress';
import TopBar from './components/TopBar.vue';
import DictionaryPage from './components/DictionaryPage.vue';
import ChangesPage from './components/ChangesPage.vue';
import ColorsPage from './components/ColorsPage.vue';
import { today } from './useDictionary.js';
const { page, frontmatter } = useData();
onMounted(() => { today.value = Date.now(); });
const kind = computed(() => page.value.isNotFound ? '404'
  : frontmatter.value.layout === 'dictionary' ? 'dictionary'
  : frontmatter.value.layout === 'changes' ? 'changes'
  : frontmatter.value.layout === 'colors' ? 'colors'
  : frontmatter.value.layout === 'about' ? 'about'
  : frontmatter.value.layout === 'wide' ? 'wide' : 'doc');
</script>
<template>
  <div class="mesh-bg" aria-hidden="true"></div>
  <div class="id-shell">
  <TopBar :active="kind" />
  <main>
    <DictionaryPage v-if="kind === 'dictionary'" />
    <ChangesPage v-else-if="kind === 'changes'" />
    <ColorsPage v-else-if="kind === 'colors'" />
    <template v-else-if="kind === 'about'">
      <section class="id-hero"><div class="id-wrap id-about__head">
        <h1 class="id-h1">{{ frontmatter.title }}</h1>
        <p class="id-lede">{{ frontmatter.lede }}</p>
      </div></section>
      <div class="id-wrap id-doc id-about"><Content /></div>
    </template>
    <div v-else-if="kind === '404'" class="id-wrap id-doc"><h1>Page not found</h1><p><a :href="withBase('/')">Go to Iconary</a></p></div>
    <div v-else-if="kind === 'wide'" class="id-wrap"><Content /></div>
    <div v-else class="id-wrap id-doc"><Content /></div>
  </main>
  </div>
</template>
