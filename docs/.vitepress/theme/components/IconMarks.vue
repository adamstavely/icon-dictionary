<script setup>
// The New and changed marks on a card or row. Pointing at one shows what it means, in Trenchcoat's tooltip style;
// screen readers get the same words as part of the card.
import ChangeBadge from './ChangeBadge.vue';
import { useDictionary } from '../useDictionary.js';
defineProps({ icon: Object });
const d = useDictionary();
</script>
<template>
  <span v-if="d.isNew(icon) || d.isChanged(icon)" class="id-tile__marks">
    <span v-if="d.isNew(icon)" class="id-tip" :data-tip="d.newTip(icon)"><span class="id-new" aria-hidden="true">New</span><span class="sr-only">{{ d.newTip(icon) }}.</span></span>
    <span v-if="d.isChanged(icon)" class="id-tip" :data-tip="d.changedTip(icon)"><ChangeBadge /><span class="sr-only">{{ d.changedTip(icon) }}.</span></span>
  </span>
</template>
