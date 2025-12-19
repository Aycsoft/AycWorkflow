<template>
  <Node :show="false" @insertNode2="(type) => emit('insertNode', type)" />
</template>

<script setup lang="ts">
import Node from './Node.vue'

// const emit = defineEmits<{
//   (e: 'insertNode', type: string): void
// }>()
const emit = defineEmits(['insertNode'])
</script>

<style scoped></style>
