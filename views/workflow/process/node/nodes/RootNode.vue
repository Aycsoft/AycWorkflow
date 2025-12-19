<template>
  <Node
    title="发起人"
    :is-root="true"
    :content="content"
    @selected="emit('selected')"
    @insertNode2="(type) => emit('insertNode', type)"
    placeholder="所有人"
    header-bgc="#576a95"
    header-icon="vi-ep:user"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Node from './Node.vue'

const props = defineProps<{
  config: {
    props?: {
      assignedUser?: Array<{ label: string }>
    }
  }
}>()

// const emit = defineEmits<{
//   (e: 'selected'): void
//   (e: 'insertNode', type: string): void
// }>()
const emit = defineEmits(['selected', 'insertNode'])

const content = computed(() => {
  if (
    props.config.props &&
    Array.isArray(props.config.props.assignedUser) &&
    props.config.props.assignedUser.length > 0
  ) {
    const texts: string[] = []
    props.config.props.assignedUser.forEach((org: { label: string }) => texts.push(org.label))
    return texts.join('、')
  } else {
    return '所有人'
  }
})
</script>

<style scoped></style>
