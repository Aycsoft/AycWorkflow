<template>
  <!-- 流程详情弹窗 -->
  <Dialog v-model="dialogDetailVisible" title="流程详情" width="80%" maxHeight="80vh">
    <WorkflowApproval
      ref="workflowApproval"
      :instanceId="selectedInstanceId"
      @submitSuccess="handleSubmitSuccess"
    />
    <template #footer>
      <ElButton v-if="hasAvailableActions('DELETE')" @click="handleAction('DELETE')">
        <Icon icon="vi-ant-design:delete-twotone" />
        <span>删除</span>
      </ElButton>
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
      <ElButton @click="emit('close')">关闭</ElButton>
    </template>
  </Dialog>
</template>

<script setup lang="tsx">
// ================== 导入 ==================
//#region  导入数据
import { ref, unref, reactive, computed, watch } from 'vue'
import { ElAvatar, ElDivider, ElLink, ElMessage, ElTag } from 'element-plus'
// 接口，数据实体相关
import { getAvailableActionsApi } from '@/api/workflow/workflowInstance'

// 缓存,字典,选项相关
import { useOptionCacheStore } from '@/store/modules/optionCache'

// 工具相关
import { useI18n } from '@/hooks/web/useI18n'
const { t } = useI18n()
// 用户信息
import { useUserStore } from '@/store/modules/user'
const userStore = useUserStore()
// ================== 用户数据 ==================
const userInfo = computed(() => userStore.getUserInfo || {})

import WorkflowApproval from './workflowApproval.vue'

import { useClipboard } from '@/hooks/web/useClipboard'
import Icon from '@/components/Icon/src/Icon.vue'
const { copy, copied, text, isSupported } = useClipboard()

const optionCache = useOptionCacheStore()

const props = defineProps({
  instanceId: {
    type: String,
    default: () => ''
  },
  loadDataMethod: {
    type: Function,
    default: () => {}
  },
  dialogVisible: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close'])
// ================== 流程详情 ==================
const dialogDetailVisible = ref(props.dialogVisible)

watch(
  () => props.dialogVisible,
  (newVal) => {
    dialogDetailVisible.value = newVal
  }
)

watch(
  () => props.instanceId,
  (newVal) => {
    viewWorkflowDetail(newVal)
  }
)

const selectedInstanceId = ref<string>(props.instanceId)
const viewWorkflowDetail = (instanceId: string) => {
  selectedInstanceId.value = instanceId
  // 打开流程详情页
  dialogDetailVisible.value = true
  loadAvailableActions(instanceId)
}
const workflowApproval = ref()
const hasAvailableActions = (action: string) => {
  return availableActions.value.includes(action)
}
const availableActions = ref<string[]>([])
const loadAvailableActions = async (instanceId: string) => {
  availableActions.value = []
  try {
    getAvailableActionsApi(instanceId).then((res) => {
      const { Item } = res
      availableActions.value = Item || []
    })
    // availableActions.value = Item || []
  } catch (error) {
    console.error('加载可用操作失败', error)
    availableActions.value = []
  }
}
// 审批成功后的回调
const handleSubmitSuccess = (dialog: any, result: any) => {
  // 流程审批成功后的回调
  loadAvailableActions(selectedInstanceId.value)
  props.loadDataMethod()
  dialogDetailVisible.value = false
}

// 触发弹框
const handleAction = async (action: string) => {
  if (!selectedInstanceId.value) return
  try {
    workflowApproval.value?.submitApproval(action)
  } catch (error) {
    ElMessage.error('操作失败')
    console.error(error)
  }
}

defineExpose({
  viewWorkflowDetail
})
</script>
