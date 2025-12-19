<template>
  <div class="form-preview-container">
    <ElCard shadow="never" class="form-preview-card">
      <template #header>
        <div class="form-preview-header">
          <span>表单预览</span>
        </div>
      </template>
      <designerForm
        :rule="formRule"
        :option="formOption"
        v-model:api="formApi"
        :locale="locale"
        @submit="handleSubmit"
        @reset="handleReset"
      />
    </ElCard>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElCard, ElMessage } from 'element-plus'
import { designerForm } from '@/components/FormCreateDesigner/utils/form' // 或直接 import ViewForm from '@/components/FormCreateDesigner/components/ViewForm.vue'
import { useI18n } from '@/hooks/web/useI18n'

const props = defineProps<{
  rule: any
  option: any
  locale?: string
}>()

const formRule = ref(props.rule)
const formOption = ref(props.option)
const formApi = ref()
const { localeLang } = useI18n()
const locale = props.locale || localeLang

watch(
  () => props.rule,
  (val) => {
    formRule.value = val
  }
)
watch(
  () => props.option,
  (val) => {
    formOption.value = val
  }
)

function handleSubmit(data) {
  // 这里可以做预览提交后的处理
  ElMessage.success('表单已提交（预览模式）')
}
function handleReset() {
  // 这里可以做预览重置后的处理
}
</script>

<style scoped>
.form-preview-container {
  padding: 32px;
  background: #f8f9fb;
  min-height: 100vh;
}
.form-preview-card {
  max-width: 800px;
  margin: 0 auto;
}
.form-preview-header {
  font-size: 18px;
  font-weight: bold;
}
</style>
