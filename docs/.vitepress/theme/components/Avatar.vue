<script setup>
// The signed-in person's avatar, copied from Trenchcoat's Header Nav (tc-header-nav, Trenchcoat 0.22.1):
// the same initials, the same tone picked from the name, and the same styles (see trenchcoat.css).
// Re-copy rather than edit, so it keeps matching the apps.
import { computed, ref, watch } from 'vue';
const props = defineProps({ user: { type: Object, default: null } });
const TONES = ['teal', 'violet', 'amber', 'pink', 'rose'];
/** One or two initials from a name: "Ada Lovelace" → "AL" */
function initials(name) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = words[0]?.[0] ?? '';
  const last = words.length > 1 ? words[words.length - 1][0] : '';
  return (first + last).toUpperCase();
}
/** The tone a name gets when the user has none – the same every time */
const toneFor = (name) => TONES[[...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % TONES.length];
const broken = ref('');
watch(() => props.user?.avatar, () => { broken.value = ''; });
const name = computed(() => props.user?.name?.trim() || '');
const photo = computed(() => props.user?.avatar && props.user.avatar !== broken.value ? props.user.avatar : '');
</script>
<template>
  <span v-if="name" class="ui-hn__me" role="img" :aria-label="`Account: ${name}`" :title="name">
    <img v-if="photo" class="ui-hn__face" :src="photo" alt="" draggable="false" @error="broken = photo" />
    <span v-else class="ui-hn__face" :data-tone="user.tone || toneFor(name)" :data-initials="initials(name)" aria-hidden="true"></span>
  </span>
</template>
