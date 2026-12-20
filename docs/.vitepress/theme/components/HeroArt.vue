<script setup>
// Decoration behind a page title. "icons": a drift of icon tiles. "colors": a fanned deck of the meaning colors.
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
  <div :class="['id-art', 'id-art--' + props.kind]" aria-hidden="true">
    <template v-if="props.kind === 'icons'">
      <span v-for="(t, n) in tiles" :key="n" class="id-art__tile"
        :style="{ left: t.x + '%', top: t.y + '%', '--depth': t.depth, '--rot': t.rot + 'deg', animationDelay: t.delay + 's' }">
        <Glyph :name="t.glyph" :size="20" />
      </span>
    </template>
    <div v-else-if="props.kind === 'colors'" class="id-art__deck">
      <span v-for="(c, n) in d.colors" :key="c.id" class="id-art__chip"
        :style="{ background: 'var(--' + c.token + ')', '--i': n - (d.colors.length - 1) / 2 }"></span>
    </div>
  </div>
</template>
