<script setup>
import { computed } from 'vue';
import { useData, withBase, Content } from 'vitepress';
import IconDetail from './IconDetail.vue';
import { useDictionary } from '../useDictionary.js';
const { page } = useData();
const d = useDictionary();
const icon = computed(() => d.icon(page.value.relativePath.replace(/^icons\//, '').replace(/\.md$/, '')));
</script>
<template>
  <div class="id-wrap id-page">
    <nav class="id-crumbs" aria-label="Breadcrumb"><a :href="withBase('/')">Dictionary</a><span>/</span><span>{{ icon.name }}</span></nav>
    <div style="margin-top:var(--space-4)"><IconDetail :icon="icon" mode="page" /></div>
    <Content class="id-doc id-notes" style="padding:0" />
  </div>
</template>
