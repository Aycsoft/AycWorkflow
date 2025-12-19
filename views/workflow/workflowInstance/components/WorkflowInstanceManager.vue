<template>
  <div class="workflow-instance-manager">
    <InstanceDialog
      :initial-panel="initialPanel"
      @confirm="handleConfirm"
      @save-draft="handleSaveDraft"
      @update-draft="handleUpdateDraft"
      @submit-draft="handleSubmitDraft"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import InstanceDialog from '../instance/instanceDialog.vue'

interface Props {
  initialPanel?: 'select' | 'form' | 'history'
}

const props = withDefaults(defineProps<Props>(), {
  initialPanel: 'select'
})

const emit = defineEmits(['confirm', 'save-draft', 'update-draft', 'submit-draft'])

const handleConfirm = (data: any) => {
  emit('confirm', data)
}

const handleSaveDraft = (data: any) => {
  emit('save-draft', data)
}

const handleUpdateDraft = (data: any) => {
  emit('update-draft', data)
}

const handleSubmitDraft = (data: any) => {
  emit('submit-draft', data)
}
</script>

<style scoped lang="less">
.workflow-instance-manager {
  width: 100%;
  height: 100%;
}
</style>
