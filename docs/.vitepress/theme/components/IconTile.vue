<script setup>
import GlyphTile from './GlyphTile.vue';
import IconMarks from './IconMarks.vue';
const props = defineProps({ icon: Object, selected: Boolean, note: String });
defineEmits(['pick']);
</script>
<template>
  <button type="button" class="id-tile" :aria-pressed="selected" @click="$emit('pick', icon.slug)">
    <div style="display:flex;align-items:center;gap:var(--space-3)">
      <GlyphTile :name="icon.glyph" :selected="selected" />
      <div class="id-tile__name" style="flex:1;min-width:0">{{ icon.name }}</div>
      <IconMarks :icon="icon" />
    </div>
    <div class="id-tile__def"><span v-if="note" class="id-note">{{ note }}</span><template v-else>{{ icon.definition }}</template></div>  </button>
</template>
