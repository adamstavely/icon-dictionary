<script setup>
// The IMIN segmented control (seg-control classes), as a Vue component.
defineProps({ modelValue: String, options: Array, label: String, size: String });
const emit = defineEmits(['update:modelValue']);
</script>
<template>
  <div :class="['seg-control', size === 'sm' && 'seg-control--sm']" role="radiogroup" :aria-label="label">
    <button v-for="o in options" :key="o.value" type="button" role="radio" :aria-checked="o.value === modelValue"
      :class="['seg-control__item', o.value === modelValue && 'seg-control__item--active']" @click="emit('update:modelValue', o.value)">
      {{ o.label }}<span v-if="o.count != null" class="seg-control__count">{{ o.count }}</span>
    </button>
  </div>
</template>
