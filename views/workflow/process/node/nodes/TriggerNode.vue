<template>
  <Node
    :title="config.name"
    :show-error="showError"
    :error-info="errorInfo"
    @selected="emit('selected')"
    @delNode="emit('delNode')"
    @insertNode2="(type) => emit('insertNode', type)"
    placeholder="请设置触发器"
    header-bgc="#47bc82"
    header-icon="vi-tdesign:dashboard"
  />
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import Node from './Node.vue'

const props = defineProps<{
  config: Record<string, any>
}>()

// const emit = defineEmits<{
//   (e: 'selected'): void
//   (e: 'delNode'): void
//   (e: 'insertNode', type: string): void
// }>()
const emit = defineEmits(['selected', 'delNode', 'insertNode'])

const showError = ref(false)
const errorInfo = ref('')

const content = computed(() => props.config)

// 校验数据配置的合法性
function validate() {
  showError.value = false
  console.log('trigger config', props.config)
  if (props.config.props?.http || props.config.props?.email) {
    showError.value = false
  } else {
    showError.value = true
    errorInfo.value = '请设置触发器详情'
  }
  return !showError.value
}

// 供外部调用
defineExpose({ validate })
</script>

<style scoped></style>
