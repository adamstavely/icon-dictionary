<script setup>
// Decoration behind a page title: a drift of tiles. "icons" fills them with icons, "colors" with the meaning colors.
// Hidden from screen readers; it says nothing the page doesn't.
import Glyph from './Glyph.vue';
import { useDictionary } from '../useDictionary.js';
const props = defineProps({ kind: { type: String, default: 'icons' } });
const d = useDictionary();
// fixed spots so the pattern looks placed, not random, and is the same on every visit
const spots = [
  [10, 30, 0.5, -6], [24, 66, 0.8, 4], [37, 22, 0.7, 8], [50, 60, 1, -3], [62, 24, 0.85, 5], [74, 66, 0.7, -7],
  [84, 28, 0.95, 3], [93, 66, 0.6, -4],
];
const picks = ['star', 'bell', 'flag', 'bookmark', 'pin', 'share-2', 'trash-2', 'eye', 'calendar', 'sparkles', 'filter', 'folder'];
const have = new Set(d.icons.map((i) => i.glyph));
const glyphs = [...picks.filter((g) => have.has(g)), ...d.icons.map((i) => i.glyph).filter((g) => !picks.includes(g))];
const tiles = spots.map(([x, y, depth, rot], n) => ({ x, y, depth, rot, glyph: glyphs[n % glyphs.length], delay: (n % 6) * -1.3 }));
</script>
<template>
  <div class="id-art" aria-hidden="true">
    <span v-for="(t, n) in tiles" :key="n" class="id-art__tile"
      :style="{ left: t.x + '%', top: t.y + '%', '--depth': t.depth, '--rot': t.rot + 'deg', animationDelay: t.delay + 's' }">
      <Glyph v-if="props.kind === 'icons'" :name="t.glyph" :size="20" />
      <span v-else class="id-art__swatch" :style="{ background: 'var(--' + d.colors[n % d.colors.length].token + ')' }"></span>
    </span>
  </div>
</template>
