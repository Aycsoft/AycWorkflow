<template>
  <!-- 新增：流程步骤树 -->
  <div class="progress-tree">
    <div
      v-for="(step, index) in enhancedSteps"
      :key="`${step.id}_${index}`"
      class="progress-step"
      :class="{
        'step-active': step.isActive,
        'step-completed': step.overallStatus?.status === 2,
        'step-rejected': step.overallStatus?.status === 5,
        'step-returned': step.overallStatus?.status === 4,
        'step-transfer': step.overallStatus?.status === 6
      }"
    >
      <!-- 步骤连接线 -->
      <div class="step-connector" v-if="index > 0"></div>

      <!-- 步骤图标 -->
      <div class="step-icon">
        <div class="icon-circle">
          <template v-if="step.overallStatus?.status === 2">
            <!-- 已完成 -->
            <Icon icon="vi-ant-design:check-circle-filled" class="icon-completed" />
          </template>
          <template v-else-if="step.overallStatus?.status === 5">
            <!-- 已拒绝 -->
            <Icon icon="vi-ant-design:close-circle-filled" class="icon-rejected" />
          </template>
          <template v-else-if="step.overallStatus?.status === 4">
            <!-- 已退回 -->
            <Icon icon="vi-ant-design:rollback-outlined" class="icon-returned" />
          </template>
          <template v-else-if="step.overallStatus?.status === 6">
            <!-- 已转交 -->
            <Icon icon="vi-ant-design:swap-outlined" class="icon-transfer" />
          </template>
          <template v-else-if="step.isActive">
            <!-- 进行中 -->
            <div class="icon-active">
              <Icon icon="vi-ant-design:loading-3-quarters-outlined" class="icon-spin" />
            </div>
          </template>
          <template v-else>
            <!-- 未开始 -->
            <div class="icon-pending">{{ index + 1 }}</div>
          </template>
        </div>
      </div>

      <!-- 步骤内容 -->
      <div class="step-content">
        <!-- 步骤头部 -->
        <div class="step-header">
          <span class="step-name">{{ step.name }}</span>
          <span class="step-status" :class="getStatusClass(step.overallStatus?.status)">
            {{ getStepStatusText(step) }}
          </span>
        </div>

        <!-- 步骤时间 -->
        <div class="step-time" v-if="step.startTime || step.endTime">
          <template v-if="step.startTime && step.endTime">
            {{ formatToDate(step.startTime) }} - {{ formatToDate(step.endTime) }}
          </template>
          <template v-else-if="step.startTime">
            开始时间：{{ formatToDate(step.startTime) }}
          </template>
        </div>

        <!-- 审批人列表 -->
        <div class="approvers-list">
          <!-- 发起人信息（只在ROOT节点显示） -->
          <div
            class="initiator-info"
            v-if="step.type === 'ROOT' && workflowDetail?.Instance?.InitiatorName"
          >
            <div class="approver-item initiator-item">
              <div class="approver-avatar">
                <ElAvatar :size="24" :src="defaultAvatar" />
              </div>
              <div class="approver-info">
                <div class="approver-name">{{ workflowDetail.Instance.InitiatorName }}</div>
                <div class="approver-action">
                  <span class="action-text">发起申请</span>
                  <span class="action-time" v-if="workflowDetail.Instance.CreateTime">
                    {{ formatToDate(workflowDetail.Instance.CreateTime, 'MM-DD HH:mm') }}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div
            v-for="instance in step.nodeInstances"
            :key="instance.instanceId"
            class="approver-item"
            :class="{
              'approver-current': instance.isCurrent,
              'approver-agreed': instance.status === 1,
              'approver-refused': instance.status === 4,
              'approver-returned': instance.status === 3,
              'approver-transferred': instance.status === 5
            }"
          >
            <div class="approver-avatar">
              <ElAvatar :size="24" :src="defaultAvatar" />
            </div>
            <div class="approver-info">
              <div class="approver-name">{{ instance.assigneeName }}</div>
              <div class="approver-action">
                <span class="action-text">{{ getActionText(instance) }}</span>
                <span class="action-time" v-if="instance.endTime">
                  {{ formatToDate(instance.endTime, 'MM-DD HH:mm') }}
                </span>
              </div>
              <div class="approver-remark" v-if="instance.actionRemark">
                {{ instance.actionRemark }}
              </div>

              <!-- 转交记录 -->
              <div
                v-for="transfer in instance.transferRecords"
                :key="transfer.createTime"
                class="transfer-record"
              >
                <Icon icon="vi-ant-design:swap-outlined" />
                {{ transfer.fromUserName }} 转交给 {{ transfer.toUserName }}
                <span class="transfer-reason" v-if="transfer.reason"
                  >（{{ transfer.reason }}）</span
                >
              </div>
            </div>
          </div>
        </div>

        <!-- 抄送人列表 -->
        <div class="cc-list" v-if="step.ccRecords && step.ccRecords.length > 0">
          <div class="cc-title">
            <Icon icon="vi-ant-design:mail-outlined" />
            抄送人
          </div>
          <div class="cc-users">
            <span
              v-for="cc in step.ccRecords"
              :key="cc.recordId"
              class="cc-user"
              :class="{ 'cc-read': cc.isRead }"
            >
              {{ cc.ccUserName }}
              <span class="cc-time" v-if="cc.ccTime">
                ({{ formatToDate(cc.ccTime, 'MM-DD') }})
              </span>
            </span>
          </div>
        </div>

        <!-- 审批模式提示 -->
        <div
          class="step-mode"
          v-if="
            step.overallStatus?.approvalMode &&
            (step.type === 'APPROVAL' || step.type === 'TRANSACTOR')
          "
        >
          <span class="mode-tag" :class="step.overallStatus.approvalMode.toLowerCase()">
            {{ getApprovalModeText(step.overallStatus.approvalMode) }}
          </span>
          <span class="completion-rate" v-if="step.overallStatus.completionRate > 0">
            完成 {{ Math.round(step.overallStatus.completionRate) }}%
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, unref, watch } from 'vue'
import type { WorkflowInstanceDetail } from '@/api/workflow/workflowInstance/types'

// 工具相关
import { formatToDate } from '@/utils/dateUtil'
import defaultAvatar from '@/assets/imgs/avatar.png'

// 传递参数
const props = defineProps({
  workflowDetail: {
    type: Object as () => WorkflowInstanceDetail,
    default: () => ({})
  }
})

// const workflowDetail = ref<WorkflowInstanceDetail>()
const enhancedSteps = ref<any[]>([]) // 存储增强版流程步骤
watch(
  () => props.workflowDetail,
  (newVal) => {
    if (newVal && newVal.InstanceProcessSteps) {
      // 生成流程步骤
      enhancedSteps.value = newVal.InstanceProcessSteps || []
    }
  },
  { immediate: true }
)

// 新增：步骤状态相关方法
function getStepStatusText(step: any) {
  if (step.overallStatus?.statusText) {
    return step.overallStatus.statusText
  }

  switch (step.overallStatus?.status) {
    case 0:
      return '未开始'
    case 1:
      return '进行中'
    case 2:
      return '已完成'
    case 3:
      return '已跳过'
    case 4:
      return '已退回'
    case 5:
      return '已拒绝'
    case 6:
      return '已转交'
    default:
      return '未知'
  }
}

function getStatusClass(status: number) {
  switch (status) {
    case 0:
      return 'status-pending'
    case 1:
      return 'status-active'
    case 2:
      return 'status-completed'
    case 3:
      return 'status-skipped'
    case 4:
      return 'status-returned'
    case 5:
      return 'status-rejected'
    case 6:
      return 'status-transfer'
    default:
      return 'status-unknown'
  }
}

function getActionText(instance: any) {
  if (!instance.action) return '待处理'

  switch (instance.action) {
    case 'AGREE':
      return '同意'
    case 'REFUSE':
      return '拒绝'
    case 'RETURN':
      return '退回'
    case 'TRANSFER':
      return '转交'
    default:
      return '处理'
  }
}

function getApprovalModeText(mode: string) {
  switch (mode) {
    case 'AND':
      return '会签'
    case 'OR':
      return '或签'
    case 'NEXT':
      return '顺签'
    case 'AUTO':
      return '自动'
    default:
      return mode
  }
}
</script>

<style scoped lang="less">
// 流程进度树样式
.progress-tree {
  background: var(--el-bg-color);
  border-radius: 8px;
  padding: 16px;
  max-height: 600px;
  overflow-y: auto;
}

.progress-step {
  position: relative;
  display: flex;
  margin-bottom: 20px;

  &.step-active {
    .step-icon .icon-circle {
      border-color: var(--el-color-primary);
      background: var(--el-color-primary-light-9);
    }
  }

  &.step-completed {
    .step-icon .icon-circle {
      border-color: var(--el-color-success);
    }
  }

  &.step-rejected {
    .step-icon .icon-circle {
      border-color: var(--el-color-danger);
    }
  }

  &.step-returned {
    .step-icon .icon-circle {
      border-color: var(--el-color-warning);
    }
  }

  &.step-transfer {
    .step-icon .icon-circle {
      border-color: var(--el-color-info);
    }
  }
}

.step-connector {
  position: absolute;
  left: 16px;
  top: -20px;
  width: 2px;
  height: 20px;
  background: var(--el-border-color-light);

  .step-completed + &,
  .step-rejected + &,
  .step-returned + & {
    background: var(--el-color-success);
  }
}

.step-icon {
  margin-right: 12px;
  position: relative;
  z-index: 2;

  .icon-circle {
    width: 32px;
    height: 32px;
    border: 2px solid var(--el-border-color);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--el-bg-color);

    .icon-completed {
      color: var(--el-color-success);
      font-size: 18px;
    }

    .icon-rejected {
      color: var(--el-color-danger);
      font-size: 18px;
    }

    .icon-returned {
      color: var(--el-color-warning);
      font-size: 16px;
    }

    .icon-transfer {
      color: var(--el-color-info);
      font-size: 16px;
    }

    .icon-active {
      color: var(--el-color-primary);
      .icon-spin {
        animation: spin 1s linear infinite;
      }
    }

    .icon-pending {
      color: var(--el-text-color-placeholder);
      font-size: 12px;
      font-weight: 500;
    }
  }
}

.step-content {
  flex: 1;
  background: var(--el-fill-color-light);
  border-radius: 6px;
  padding: 12px;
  border: 1px solid var(--el-border-color-light);
}

.step-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;

  .step-name {
    font-weight: 500;
    color: var(--el-text-color-primary);
  }

  .step-status {
    font-size: 12px;
    padding: 2px 6px;
    border-radius: 10px;

    &.status-pending {
      background: var(--el-fill-color);
      color: var(--el-text-color-placeholder);
    }

    &.status-active {
      background: var(--el-color-primary-light-9);
      color: var(--el-color-primary);
    }

    &.status-completed {
      background: var(--el-color-success-light-9);
      color: var(--el-color-success);
    }

    &.status-rejected {
      background: var(--el-color-danger-light-9);
      color: var(--el-color-danger);
    }

    &.status-returned {
      background: var(--el-color-warning-light-9);
      color: var(--el-color-warning);
    }

    &.status-transfer {
      background: var(--el-color-info-light-9);
      color: var(--el-color-info);
    }
  }
}

.step-time {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  margin-bottom: 8px;
}

.approvers-list {
  .approver-item {
    display: flex;
    align-items: flex-start;
    padding: 8px;
    margin-bottom: 6px;
    background: var(--el-bg-color);
    border-radius: 4px;
    border: 1px solid transparent;

    &.approver-current {
      border-color: var(--el-color-primary);
      background: var(--el-color-primary-light-9);
    }

    &.approver-agreed {
      border-left: 3px solid var(--el-color-success);
    }

    &.approver-refused {
      border-left: 3px solid var(--el-color-danger);
    }

    &.approver-returned {
      border-left: 3px solid var(--el-color-warning);
    }

    &.approver-transferred {
      border-left: 3px solid var(--el-color-info);
    }

    .approver-avatar {
      margin-right: 8px;
    }

    .approver-info {
      flex: 1;

      .approver-name {
        font-weight: 500;
        margin-bottom: 2px;
      }

      .approver-action {
        display: flex;
        justify-content: space-between;
        font-size: 12px;
        color: var(--el-text-color-secondary);

        .action-text {
          font-weight: 500;
        }
      }

      .approver-remark {
        font-size: 12px;
        color: var(--el-text-color-regular);
        margin-top: 4px;
        padding: 4px;
        background: var(--el-fill-color-lighter);
        border-radius: 2px;
      }

      .transfer-record {
        font-size: 11px;
        color: var(--el-color-info);
        margin-top: 4px;
        padding: 2px 4px;
        background: var(--el-color-info-light-9);
        border-radius: 2px;

        .transfer-reason {
          color: var(--el-text-color-secondary);
        }
      }
    }
  }
}

.cc-list {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed var(--el-border-color);

  .cc-title {
    font-size: 12px;
    color: var(--el-text-color-secondary);
    margin-bottom: 4px;
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .cc-users {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;

    .cc-user {
      font-size: 11px;
      padding: 2px 6px;
      background: var(--el-fill-color);
      border-radius: 10px;
      color: var(--el-text-color-secondary);

      &.cc-read {
        color: var(--el-text-color-regular);
      }

      .cc-time {
        font-size: 10px;
        color: var(--el-text-color-placeholder);
      }
    }
  }
}

.step-mode {
  margin-top: 8px;
  display: flex;
  align-items: center;
  gap: 8px;

  .mode-tag {
    font-size: 10px;
    padding: 1px 6px;
    border-radius: 8px;
    background: var(--el-fill-color);
    color: var(--el-text-color-secondary);

    &.and {
      background: var(--el-color-warning-light-9);
      color: var(--el-color-warning);
    }

    &.or {
      background: var(--el-color-success-light-9);
      color: var(--el-color-success);
    }

    &.next {
      background: var(--el-color-primary-light-9);
      color: var(--el-color-primary);
    }
  }

  .completion-rate {
    font-size: 11px;
    color: var(--el-text-color-placeholder);
  }
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

// 发起人信息样式
.initiator-info {
  .initiator-item {
    background: var(--el-color-primary-light-9);
    border-left: 3px solid var(--el-color-primary);

    .approver-name {
      color: var(--el-color-primary);
      font-weight: 600;
    }

    .approver-action .action-text {
      color: var(--el-color-primary);
      font-weight: 500;
    }
  }
}
</style>
