<script setup>
import { computed } from "vue";

const props = defineProps({
  count: {
    type: Number,
    required: true,
  },
  singularLabel: {
    type: String,
    default: "filme encontrado",
  },
  pluralLabel: {
    type: String,
    default: "filmes encontrados",
  },
  hideWhenZero: {
    type: Boolean,
    default: true,
  },
});

const label = computed(() =>
  props.count === 1 ? props.singularLabel : props.pluralLabel,
);
</script>

<template>
  <span
    v-if="!hideWhenZero || count > 0"
    class="text-xs text-center font-medium text-gray-500 dark:text-gray-400 block"
  >
    {{ count }} {{ label }}
  </span>
</template>
