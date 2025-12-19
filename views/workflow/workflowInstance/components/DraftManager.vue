<template>
  <div class="draft-manager">
    <InstanceHistoryPanel
      :title="title"
      :show-back-button="showBackButton"
      :fetch-api="fetchApi"
      :delete-api="deleteApi"
      :custom-columns="customColumns"
      @back="handleBack"
      @open-draft="handleOpenDraft"
      @edit="handleEdit"
      @delete="handleDelete"
    >
      <template #header-actions>
        <slot name="header-actions"></slot>
      </template>
    </InstanceHistoryPanel>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import InstanceHistoryPanel from '../instance/instanceHistoryPanel.vue'
import { getMyDraftsApi, batchDeleteWorkflowInstanceApi } from '@/api/workflow/workflowInstance'
import type { TableColumn } from '@/components/Table'

interface Props {
  title?: string
  showBackButton?: boolean
  fetchApi?: Function
  deleteApi?: Function
  customColumns?: TableColumn[]
}

const props = withDefaults(defineProps<Props>(), {
  title: '草稿记录',
  showBackButton: true,
  fetchApi: getMyDraftsApi,
  deleteApi: batchDeleteWorkflowInstanceApi
})

const emit = defineEmits(['back', 'open-draft', 'edit', 'delete'])

const handleBack = () => {
  emit('back')
}

const handleOpenDraft = (draft: any) => {
  emit('open-draft', draft)
}

const handleEdit = (draft: any) => {
  emit('edit', draft)
}

const handleDelete = (data: any) => {
  emit('delete', data)
}
</script>

<style scoped lang="less">
.draft-manager {
  width: 100%;
  height: 100%;
}
</style>
