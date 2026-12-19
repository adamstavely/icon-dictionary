<script setup>
import GlyphTile from './GlyphTile.vue';
import ChangeBadge from './ChangeBadge.vue';
import { useDictionary } from '../useDictionary.js';
const props = defineProps({ icon: Object, selected: Boolean, note: String });
defineEmits(['pick']);
const { changedIn } = useDictionary();
</script>
<template>
  <button type="button" class="id-tile" :aria-pressed="selected" @click="$emit('pick', icon.slug)">
    <div style="display:flex;align-items:center;gap:var(--space-3)">
      <GlyphTile :name="icon.glyph" :selected="selected" />
      <div class="id-tile__name" style="flex:1;min-width:0">{{ icon.name }}</div>
      <ChangeBadge v-if="icon.changes.length" :title="'Meaning updated in ' + changedIn(icon)" style="align-self:flex-start" />
    </div>
    <div class="id-tile__def"><span v-if="note" class="id-note">{{ note }}</span><template v-else>{{ icon.definition }}</template></div>  </button>
</template>
