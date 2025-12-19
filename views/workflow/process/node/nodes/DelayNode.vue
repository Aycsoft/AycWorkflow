<template>
  <Node
    :title="config.name"
    :show-error="showError"
    :content="content"
    :error-info="errorInfo"
    @selected="emit('selected')"
    @delNode="emit('delNode')"
    @insertNode2="(type) => emit('insertNode', type)"
    placeholder="请设置延时时间"
    header-bgc="#f25643"
    header-icon="el-icon-time"
  />
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import Node from './Node.vue'

const props = defineProps<{
  config: {
    name?: string
    type?: string
    time?: number
    dateTime?: string
    props?: {
      type?: string
      time?: number
      unit?: string
      dateTime?: string
    }
  }
}>()

const emit = defineEmits(['selected', 'delNode', 'insertNode'])

const showError = ref(false)
const errorInfo = ref('')

const content = computed(() => {
  if (props.config.props?.type === 'FIXED') {
    return `等待 ${props.config.props.time} ${getName(props.config.props.unit)}`
  } else if (props.config.props?.type === 'AUTO') {
    return `至当天 ${props.config.props.dateTime}`
  } else {
    return null
  }
}) as any

// 校验数据配置的合法性
function validate() {
  showError.value = false
  try {
    if (props.config.props?.type === 'AUTO') {
      if (!props.config.props.dateTime) {
        showError.value = true
        errorInfo.value = '请选择时间点'
      }
    } else {
      if (!props.config.props?.time || props.config.props.time <= 0) {
        showError.value = true
        errorInfo.value = '请设置延时时长'
      }
    }
  } catch (e) {
    showError.value = true
    errorInfo.value = '配置出现问题'
  }
  return !showError.value
}

function getName(unit?: string) {
  switch (unit) {
    case 'D':
      return '天'
    case 'H':
      return '小时'
    case 'M':
      return '分钟'
    default:
      return '未知'
  }
}

defineExpose({ validate })
</script>

<style scoped></style>
