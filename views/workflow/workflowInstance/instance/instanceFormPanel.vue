<template>
  <div class="instance-form-layout">
    <div class="form-header">
      <div class="form-header-left">
        <ElButton type="default" @click="$emit('back')" circle>
          <Icon icon="vi-ep:arrow-left" />
        </ElButton>
      </div>
      <div class="form-header-center">
        <div
          class="form-header-icon"
          :style="{
            background: schemeInfo.IconBg || '#409eff',
            color: schemeInfo.IconColor || '#fff'
          }"
        >
          <Icon :size="20" :icon="schemeInfo.Icon || 'vi-tdesign:list'" />
        </div>
        <div class="form-header-title">
          {{ schemeInfo.Name }}
          <span v-if="mode === 'draft'" class="draft-tip"> (草稿)</span>
          <span v-else-if="mode === 'resubmit'" class="resubmit-tip">(重新提交)</span>
          <span style="color: var(--el-text-color-placeholder)">
            <ElTooltip :content="tooltipContent">
              <Icon icon="vi-ant-design:question-circle-twotone" />
            </ElTooltip>
          </span>
        </div>
      </div>
      <div class="form-header-right">
        <ElButton type="default" @click="handleRefreshNode" round>
          <Icon icon="vi-ep:refresh" />
          <span>验证表单</span>
        </ElButton>

        <!-- 草稿模式按钮 -->
        <template v-if="mode === 'draft'">
          <ElButton type="primary" @click="handleSubmit('submit-draft')" round>
            <Icon icon="vi-ant-design:send-outlined" />
            <span>提交草稿</span>
          </ElButton>
          <ElButton type="default" @click="handleSubmit('update-draft')" round>
            <Icon icon="vi-ant-design:save-twotone" />
            <span>更新草稿</span>
          </ElButton>
        </template>

        <!-- 重新提交模式按钮 -->
        <template v-else-if="mode === 'resubmit'">
          <ElButton type="primary" @click="handleSubmit('resubmit')" round>
            <Icon icon="vi-ant-design:send-outlined" />
            <span>重新提交</span>
          </ElButton>
        </template>

        <!-- 新建模式按钮 -->
        <template v-else>
          <ElButton type="primary" @click="handleSubmit('submit')" round>
            <Icon icon="vi-ant-design:send-outlined" />
            <span>提交申请</span>
          </ElButton>
          <ElButton type="default" @click="handleSubmit('draft')" round>
            <Icon icon="vi-ant-design:save-twotone" />
            <span>保存草稿</span>
          </ElButton>
        </template>
      </div>
    </div>
    <div class="form-progress-wrap">
      <div class="progress-panel">
        <ProgressInfo
          :workflowSchemeId="schemeInfo.Id"
          :workflowInstanceInfo="instanceInfo"
          :mode="mode"
          ref="refProgressInfo"
        />
      </div>
    </div>
    <designForm v-show="false" />
  </div>
</template>

<script setup lang="ts">
import { ElButton, ElMessage, ElTooltip } from 'element-plus'
import { Icon } from '@/components/Icon'
import ProgressInfo from '@/views/workflow/schemeDesign/progressInfo.vue'
import designForm from '../../schemeDesign/designForm.vue'
import { computed, onMounted, ref, unref } from 'vue'
import { WorkflowInstanceInfo } from '@/api/workflow/workflowInstance/types'
import { getWorkflowInstanceByIdApi } from '@/api/workflow/workflowInstance'
import { ResultCode } from '@/constants'
import { WorkflowSchemeInfo } from '@/api/workflow/workflowScheme/types'
import { getWorkflowSchemeByIdApi } from '@/api/workflow/workflowScheme'

interface Props {
  mode: 'create' | 'draft' | 'resubmit'
  selectedScheme: any
  instanceData?: any
  submitLoading?: boolean
}

const props = defineProps<Props>()

const refProgressInfo = ref()
const emits = defineEmits(['back', 'submit-form'])

const formCreateApi = computed(() => {
  return refProgressInfo.value?.formCreateApi
})

// 工具提示内容
const tooltipContent = computed(() => {
  const baseContent = '验证表单:用于用户填写表单后，系统会根据表单内容动态匹配对应流程审核人员。'

  if (props.mode === 'resubmit') {
    return baseContent + '重新提交:基于被拒绝的申请创建新的申请流程。'
  } else if (props.mode === 'draft') {
    return baseContent + '提交草稿:将草稿转为正式申请。更新草稿:仅保存草稿不提交。'
  } else {
    return (
      baseContent +
      '提交申请:流程发起进行审核。保存草稿：不会提交流程，可通过我的草稿中后续进行修改。'
    )
  }
})

const handleRefreshNode = async () => {
  await refProgressInfo.value?.submitForm()
}

const handleSubmit = (type: string) => {
  emits('submit-form', type)
}

// 动态加载流程信息
const schemeInfo = ref<WorkflowSchemeInfo>(props.selectedScheme || {})
const instanceInfo = ref<WorkflowInstanceInfo>(props.instanceData || {})

const getSchemeInfo = async (schemeId: string) => {
  try {
    const res = await getWorkflowSchemeByIdApi(schemeId)
    if (res.Status == ResultCode.SUCCESS) {
      schemeInfo.value = res.Item
    } else {
      ElMessage.error(res.Message)
    }
  } catch (error) {
    console.error('加载流程方案失败:', error)
    ElMessage.error('加载流程方案失败')
  }
}

onMounted(async () => {
  if (props.instanceData?.Id) {
    // 如果是草稿或重新提交，加载对应的流程信息
    await getSchemeInfo(props.instanceData.SchemeId)
  }
})

defineExpose({
  refProgressInfo,
  formCreateApi
})
</script>

<style scoped lang="less">
.form-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 15px;
  box-shadow: 0px 1px 3px 0px var(--el-border-color-light);
  margin-bottom: 15px;

  .form-header-left {
    flex: 0.333;
  }

  .form-header-center {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .form-header-icon {
    width: 32px;
    height: 32px;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .form-header-title {
    font-size: 18px;
    font-weight: bold;

    .draft-tip {
      font-weight: 500;
      color: var(--el-color-warning);
      padding-right: 6px;
    }

    .resubmit-tip {
      font-weight: 500;
      color: var(--el-color-primary);
      padding-right: 6px;
    }
  }

  .form-header-right {
    display: flex;
    gap: 8px;
  }
}
</style>
