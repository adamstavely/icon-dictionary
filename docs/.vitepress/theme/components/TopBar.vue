<script setup>
// The site header. Its right end is Trenchcoat's Header Nav (tc-header-nav), used whole: the notifications bell,
// the app picker and the signed-in person's avatar with their account card.
import { computed, onMounted, ref } from 'vue';
import { useData, withBase } from 'vitepress';
import Glyph from './Glyph.vue';
import { useDictionary } from '../useDictionary.js';
defineProps({ active: String });
const { theme, isDark } = useData();
const d = useDictionary();

// What's new in the dictionary is what the bell tells people about: icons added, and meanings that changed
const READ_KEY = 'icon-dictionary:read';
const readIds = ref(new Set());
const feed = computed(() => {
  const added = d.icons.filter(d.isNew).map((i) => ({ id: 'new:' + i.slug, slug: i.slug, title: `New icon: ${i.name}`, body: i.definition, time: i.added + 'T12:00:00' }));
  const changed = d.icons.flatMap((i) => i.changes.filter(d.isRecent).map((c) => ({
    id: `changed:${i.slug}:${c.app}`, slug: i.slug, title: `${i.name} changed meaning in ${d.appName(c.app)}`,
    body: `It used to mean “${c.was}”. For that, you’ll now see the ${c.now} icon.`, time: c.on + 'T12:00:00',
  })));
  const colorChanged = d.colorChanges.filter(d.isRecent).map((c) => ({
    id: `color:${c.color.id}:${c.app}`, href: withBase('/colors#' + c.color.id), title: `${c.color.name} changed meaning in ${d.appName(c.app)}`,
    body: `It used to mean “${c.was}”. For that, you’ll now see ${c.now.name.toLowerCase()}.`, time: c.on + 'T12:00:00',
  }));
  return [...added, ...changed, ...colorChanged].sort((a, b) => b.time.localeCompare(a.time))
    .map((n) => ({ ...n, context: 'Iconary', href: n.href || withBase('/') + '?icon=' + n.slug, read: readIds.value.has(n.id) }));
});
function keepRead(e) {
  readIds.value = new Set(e.detail.items.filter((n) => n.read).map((n) => n.id));
  try { localStorage.setItem(READ_KEY, JSON.stringify([...readIds.value])); } catch {}
}
const apps = computed(() => d.apps.map((a) => ({ id: a.id, name: a.name, href: a.url, description: a.description })));

onMounted(async () => {
  try { readIds.value = new Set(JSON.parse(localStorage.getItem(READ_KEY) || '[]')); } catch {}
  // Trenchcoat's elements run in the browser only
  await Promise.all([
    import('@adamstavely/trenchcoat/header-nav'),
    import('@adamstavely/trenchcoat/notifications'),
    import('@adamstavely/trenchcoat/app-picker'),
    import('@adamstavely/trenchcoat/toaster'),
  ]);
});
</script>
<template>
  <header class="id-top">
    <div class="id-top__in">
      <a class="id-brand" :href="withBase('/')">
        <span class="id-brand__mark"><Glyph name="book-open" :size="16" /></span>
        <span>Iconary</span>
      </a>
      <span class="id-top__div"></span>
      <nav aria-label="Sections" style="display:flex;align-items:center;gap:var(--space-1)">
        <a :class="['navlink', active === 'dictionary' && 'active']" :aria-current="active === 'dictionary' ? 'page' : undefined" :href="withBase('/')">Icons</a>
        <a :class="['navlink', active === 'colors' && 'active']" :aria-current="active === 'colors' ? 'page' : undefined" :href="withBase('/colors')">Colors</a>
        <a :class="['navlink', active === 'changes' && 'active']" :aria-current="active === 'changes' ? 'page' : undefined" :href="withBase('/changes')">What’s changing</a>
        <a :class="['navlink', active === 'about' && 'active']" :aria-current="active === 'about' ? 'page' : undefined" :href="withBase('/about')">About</a>
      </nav>
      <div style="flex:1"></div>
      <a class="btn btn-secondary" :href="theme.reportUrl"><Glyph name="message-square-exclamation-point" :size="15" />Report a mismatch</a>
      <div class="id-top__end">
      <button class="id-theme" type="button" :title="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
        :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'" @click="isDark = !isDark">
        <Glyph :name="isDark ? 'sun' : 'moon'" :size="18" />
      </button>
      <tc-header-nav :user.prop="theme.user">
        <tc-notifications heading="What’s new" :items.prop="feed" @tc-read-change="keepRead" @tc-mark-all-read="keepRead"></tc-notifications>
        <tc-app-picker label="Apps" :apps.prop="apps"></tc-app-picker>
      </tc-header-nav>
      </div>
    </div>
  </header>
  <!-- Trenchcoat's toast stack, for confirmations such as "Link copied" -->
  <tc-toaster position="bottom-right" label="Iconary messages"></tc-toaster>
</template>
