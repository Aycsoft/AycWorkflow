<template>
  <Dialog v-model="dialogVisible" title="流程详情" width="80%" maxHeight="80vh">
    <WorkflowApproval
      ref="workflowApproval"
      :instanceId="instanceId"
      @submitSuccess="handleSubmitSuccess"
    />

    <template #footer>
      <ElButton v-if="hasAvailableActions('CANCEL')" @click="handleAction('CANCEL')">
        <Icon icon="vi-ant-design:close-circle-twotone" />
        <span>撤销</span>
      </ElButton>

      <ElButton v-if="hasAvailableActions('RETURN')" @click="handleAction('RETURN')">
        <Icon icon="vi-ant-design:delivered-procedure-outlined" />
        <span>退回</span>
      </ElButton>

      <ElButton v-if="hasAvailableActions('TRANSFER')" @click="handleAction('TRANSFER')">
        <Icon icon="vi-ant-design:user-switch-outlined" />
        <span>转交</span>
      </ElButton>

      <ElButton v-if="hasAvailableActions('REFUSE')" type="danger" @click="handleAction('REFUSE')">
        <Icon icon="vi-ant-design:minus-circle-twotone" />
        <span>拒绝</span>
      </ElButton>

      <ElButton v-if="hasAvailableActions('AGREE')" type="primary" @click="handleAction('AGREE')">
        <Icon icon="vi-ant-design:check-circle-twotone" />
        <span>同意</span>
      </ElButton>

      <ElButton @click="dialogVisible = false">关闭</ElButton>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { ElButton, ElMessage } from 'element-plus'
import { Dialog } from '@/components/Dialog'
import WorkflowApproval from '../components/workflowApproval.vue'
import { getAvailableActionsApi } from '@/api/workflow/workflowInstance'

interface Props {
  modelValue: boolean
  instanceId: string
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
  (e: 'submit-success'): void
  (e: 'action', action: string): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const dialogVisible = ref(props.modelValue)
const workflowApproval = ref()
const availableActions = ref<string[]>([])

// 监听modelValue变化
watch(
  () => props.modelValue,
  (newVal) => {
    dialogVisible.value = newVal
    if (newVal && props.instanceId) {
      // 对话框打开时加载权限
      nextTick(() => {
        loadAvailableActions(props.instanceId)
      })
    }
  }
)

// 监听dialogVisible变化
watch(dialogVisible, (newVal) => {
  emit('update:modelValue', newVal)
})

// 监听instanceId变化
watch(
  () => props.instanceId,
  (newVal) => {
    if (newVal && dialogVisible.value) {
      loadAvailableActions(newVal)
    }
  }
)

// 加载可用操作权限
const loadAvailableActions = async (instanceId: string) => {
  availableActions.value = []
  try {
    const res = await getAvailableActionsApi(instanceId)
    const { Item } = res
    availableActions.value = Item || []
  } catch (error) {
    console.error('加载可用操作失败', error)
    availableActions.value = []
  }
}

// 检查是否有可用操作
const hasAvailableActions = (action: string): boolean => {
  return availableActions.value.includes(action)
}

// 处理操作按钮点击
const handleAction = async (action: string) => {
  if (!props.instanceId) return

  try {
    await workflowApproval.value?.submitApproval(action)
  } catch (error) {
    ElMessage.error('操作失败')
    console.error(error)
  }
}

// 处理提交成功
const handleSubmitSuccess = () => {
  // 重新加载权限
  if (props.instanceId) {
    loadAvailableActions(props.instanceId)
  }
  emit('submit-success')
}
</script>
