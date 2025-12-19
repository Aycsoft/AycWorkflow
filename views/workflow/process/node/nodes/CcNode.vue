<template>
  <Node
    :title="config.name"
    :show-error="showError"
    :content="content"
    :error-info="errorInfo"
    @selected="emit('selected')"
    @delNode="emit('delNode')"
    @insertNode2="(type) => emit('insertNode', type)"
    left-icon="vi-ep:promotion"
    placeholder="请设置抄送人"
    header-bgc="#3296fa"
    header-icon="vi-ep:promotion"
  />
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import Node from './Node.vue'

const props = defineProps<{
  config: {
    name?: string
    props?: {
      assignedUser?: Array<{ label: string }>
    }
  }
}>()

const emit = defineEmits(['selected', 'delNode', 'insertNode'])

const showError = ref(false)
const errorInfo = ref('')

const content = computed(() => {
  if (props.config.props?.assignedUser && props.config.props.assignedUser.length > 0) {
    const texts: string[] = []
    props.config.props.assignedUser.forEach((org: { label: string }) => texts.push(org.label))
    return texts.join('、')
  } else {
    return null
  }
}) as any

// 校验数据配置的合法性
function validate() {
  showError.value = false
  if (props.config.props?.assignedUser && props.config.props.assignedUser.length > 0) {
    showError.value = false
  } else {
    showError.value = true
    errorInfo.value = '请选择需要抄送的人员'
  }
  return !showError.value
}

defineExpose({ validate })
</script>

<style scoped></style>
