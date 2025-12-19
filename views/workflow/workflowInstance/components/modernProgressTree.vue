<template>
  <!-- 现代化流程步骤树 -->
  <div class="modern-progress-tree">
    <div
      v-for="(step, index) in enhancedSteps"
      :key="`${step.id}_${index}`"
      class="modern-progress-step"
      :class="{
        'step-active': step.isActive,
        'step-completed': step.overallStatus?.status === 2,
        'step-rejected': step.overallStatus?.status === 5,
        'step-returned': step.overallStatus?.status === 4,
        'step-transfer': step.overallStatus?.status === 6
      }"
    >
      <!-- 步骤连接线 -->
      <div class="modern-step-connector" v-if="index > 0"></div>

      <!-- 步骤图标 -->
      <div class="modern-step-icon">
        <div class="modern-icon-circle">
          <template v-if="step.overallStatus?.status === 2">
            <!-- 已完成 -->
            <div class="icon-bg completed-bg">
              <Icon icon="vi-ant-design:check-outlined" class="modern-icon completed-icon" />
            </div>
          </template>
          <template v-else-if="step.overallStatus?.status === 5">
            <!-- 已拒绝 -->
            <div class="icon-bg rejected-bg">
              <Icon icon="vi-ant-design:close-outlined" class="modern-icon rejected-icon" />
            </div>
          </template>
          <template v-else-if="step.overallStatus?.status === 4">
            <!-- 已退回 -->
            <div class="icon-bg returned-bg">
              <Icon icon="vi-ant-design:rollback-outlined" class="modern-icon returned-icon" />
            </div>
          </template>
          <template v-else-if="step.overallStatus?.status === 6">
            <!-- 已转交 -->
            <div class="icon-bg transfer-bg">
              <Icon icon="vi-ant-design:swap-outlined" class="modern-icon transfer-icon" />
            </div>
          </template>
          <template v-else-if="step.isActive">
            <!-- 进行中 -->
            <div class="icon-bg active-bg">
              <Icon
                icon="vi-ant-design:loading-3-quarters-outlined"
                class="modern-icon active-icon icon-spin"
              />
            </div>
          </template>
          <template v-else>
            <!-- 未开始 -->
            <div class="icon-bg pending-bg">
              <span class="step-number">{{ index + 1 }}</span>
            </div>
          </template>
        </div>
      </div>

      <!-- 步骤内容 -->
      <div class="modern-step-content">
        <!-- 步骤头部 -->
        <div class="modern-step-header">
          <div class="step-title-section">
            <span class="step-name">{{ step.name }}</span>
            <span class="step-status-tag" :class="getStatusClass(step.overallStatus?.status)">
              {{ getStepStatusText(step) }}
            </span>
          </div>

          <!-- 步骤时间 -->
          <div class="step-time" v-if="step.startTime || step.endTime">
            <template v-if="step.startTime && step.endTime">
              {{ formatToDate(step.startTime, 'MM-DD HH:mm') }} -
              {{ formatToDate(step.endTime, 'MM-DD HH:mm') }}
            </template>
            <template v-else-if="step.startTime">
              开始时间：{{ formatToDate(step.startTime, 'MM-DD HH:mm') }}
            </template>
          </div>
        </div>

        <!-- 发起人信息（只在ROOT节点显示） -->
        <div
          class="modern-initiator-info"
          v-if="step.type === 'ROOT' && workflowDetail?.Instance?.InitiatorName"
        >
          <div class="modern-approver-item initiator-item">
            <div class="modern-approver-avatar">
              <ElAvatar :size="32" :src="defaultAvatar" />
            </div>
            <div class="modern-approver-info">
              <div class="modern-approver-name">{{ workflowDetail.Instance.InitiatorName }}</div>
              <div class="modern-approver-action">
                <span class="action-text">发起申请</span>
                <span class="action-time" v-if="workflowDetail.Instance.CreateTime">
                  {{ formatToDate(workflowDetail.Instance.CreateTime, 'MM-DD HH:mm') }}
                </span>
              </div>
              <div class="modern-approver-remark" v-if="workflowDetail.Instance.Summary">
                {{ workflowDetail.Instance.Summary }}
              </div>
            </div>
          </div>
        </div>

        <!-- 审批人列表 -->
        <div
          class="modern-approvers-list"
          v-if="step.nodeInstances && step.nodeInstances.length > 0"
        >
          <div
            v-for="instance in step.nodeInstances"
            :key="instance.instanceId"
            class="modern-approver-item"
            :class="{
              'approver-current': instance.isCurrent,
              'approver-agreed': instance.status === 1,
              'approver-refused': instance.status === 4,
              'approver-returned': instance.status === 3,
              'approver-transferred': instance.status === 5
            }"
          >
            <div class="modern-approver-avatar">
              <ElAvatar :size="32" :src="defaultAvatar" />
            </div>
            <div class="modern-approver-info">
              <div class="modern-approver-name">{{ instance.assigneeName }}</div>
              <div class="modern-approver-action">
                <span class="action-text">{{ getActionText(instance) }}</span>
                <span class="action-time" v-if="instance.endTime">
                  {{ formatToDate(instance.endTime, 'MM-DD HH:mm') }}
                </span>
              </div>
              <div class="modern-approver-remark" v-if="instance.actionRemark">
                {{ instance.actionRemark }}
              </div>

              <!-- 转交记录 -->
              <div
                v-for="transfer in instance.transferRecords"
                :key="transfer.createTime"
                class="modern-transfer-record"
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
        <div class="modern-cc-list" v-if="step.ccRecords && step.ccRecords.length > 0">
          <div class="modern-cc-title">
            <Icon icon="vi-ant-design:mail-outlined" />
            抄送人
          </div>
          <div class="modern-cc-users">
            <span
              v-for="cc in step.ccRecords"
              :key="cc.recordId"
              class="modern-cc-user"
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
          class="modern-step-mode"
          v-if="
            step.overallStatus?.approvalMode &&
            (step.type === 'APPROVAL' || step.type === 'TRANSACTOR')
          "
        >
          <span class="mode-tag" :class="step.overallStatus.approvalMode.toLowerCase()">
            {{ getApprovalModeText(step.overallStatus.approvalMode) }}
          </span>
          <div class="completion-progress" v-if="step.overallStatus.completionRate > 0">
            <div class="progress-bar">
              <div
                class="progress-fill"
                :style="{ width: `${step.overallStatus.completionRate}%` }"
              ></div>
            </div>
            <span class="progress-text">{{ Math.round(step.overallStatus.completionRate) }}%</span>
          </div>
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

// 步骤状态相关方法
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
// 现代化流程进度树样式
.modern-progress-tree {
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
  max-height: 600px;
  overflow-y: auto;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.modern-progress-step {
  position: relative;
  display: flex;
  margin-bottom: 24px;

  &:last-child {
    margin-bottom: 0;
  }
}

.modern-step-connector {
  position: absolute;
  left: 24px;
  top: -24px;
  width: 2px;
  height: 24px;
  background: #e8eaed;

  .step-completed + & {
    background: linear-gradient(to bottom, #10b981, #34d399);
  }

  .step-rejected + & {
    background: linear-gradient(to bottom, #ef4444, #f87171);
  }

  .step-returned + & {
    background: linear-gradient(to bottom, #f59e0b, #fbbf24);
  }

  .step-transfer + & {
    background: linear-gradient(to bottom, #3b82f6, #60a5fa);
  }
}

.modern-step-icon {
  margin-right: 16px;
  position: relative;
  z-index: 2;

  .modern-icon-circle {
    width: 48px;
    height: 48px;
    display: flex;
    align-items: center;
    justify-content: center;

    .icon-bg {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

      &.completed-bg {
        background: linear-gradient(135deg, #10b981, #34d399);
      }

      &.rejected-bg {
        background: linear-gradient(135deg, #ef4444, #f87171);
      }

      &.returned-bg {
        background: linear-gradient(135deg, #f59e0b, #fbbf24);
      }

      &.transfer-bg {
        background: linear-gradient(135deg, #3b82f6, #60a5fa);
      }

      &.active-bg {
        background: linear-gradient(135deg, #8b5cf6, #a78bfa);
        animation: pulse 2s infinite;
      }

      &.pending-bg {
        background: #f8fafc;
        border: 1px solid #e2e8f0;
      }

      .modern-icon {
        font-size: 18px;
        color: white;

        &.active-icon {
          color: white;
        }
      }

      .step-number {
        color: #64748b;
        font-weight: 600;
        font-size: 14px;
      }
    }
  }
}

.modern-step-content {
  flex: 1;
  background: #f8fafc;
  border-radius: 10px;
  padding: 16px;
  border-left: 4px solid #e2e8f0;

  .step-completed & {
    border-left-color: #10b981;
    background: #f0fdf4;
  }

  .step-rejected & {
    border-left-color: #ef4444;
    background: #fef2f2;
  }

  .step-returned & {
    border-left-color: #f59e0b;
    background: #fffbeb;
  }

  .step-transfer & {
    border-left-color: #3b82f6;
    background: #eff6ff;
  }

  .step-active & {
    border-left-color: #8b5cf6;
    background: #faf5ff;
  }
}

.modern-step-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;

  .step-title-section {
    display: flex;
    align-items: center;
    gap: 10px;

    .step-name {
      font-weight: 600;
      color: #1e293b;
      font-size: 16px;
    }

    .step-status-tag {
      font-size: 12px;
      padding: 4px 10px;
      border-radius: 12px;
      font-weight: 500;

      &.status-pending {
        background: #f1f5f9;
        color: #64748b;
      }

      &.status-active {
        background: #ede9fe;
        color: #7c3aed;
      }

      &.status-completed {
        background: #d1fae5;
        color: #065f46;
      }

      &.status-rejected {
        background: #fee2e2;
        color: #991b1b;
      }

      &.status-returned {
        background: #fef3c7;
        color: #92400e;
      }

      &.status-transfer {
        background: #dbeafe;
        color: #1e40af;
      }
    }
  }

  .step-time {
    font-size: 12px;
    color: #64748b;
    white-space: nowrap;
  }
}

.modern-approvers-list {
  .modern-approver-item {
    display: flex;
    align-items: flex-start;
    padding: 12px;
    margin-bottom: 8px;
    background: white;
    border-radius: 8px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    border: 1px solid #f1f5f9;

    &.approver-current {
      border-color: #8b5cf6;
      box-shadow: 0 0 0 2px rgba(139, 92, 246, 0.1);
    }

    &.approver-agreed {
      border-left: 4px solid #10b981;
    }

    &.approver-refused {
      border-left: 4px solid #ef4444;
    }

    &.approver-returned {
      border-left: 4px solid #f59e0b;
    }

    &.approver-transferred {
      border-left: 4px solid #3b82f6;
    }

    .modern-approver-avatar {
      margin-right: 12px;
    }

    .modern-approver-info {
      flex: 1;

      .modern-approver-name {
        font-weight: 600;
        margin-bottom: 4px;
        color: #1e293b;
      }

      .modern-approver-action {
        display: flex;
        justify-content: space-between;
        font-size: 13px;
        color: #64748b;
        margin-bottom: 6px;

        .action-text {
          font-weight: 500;
        }
      }

      .modern-approver-remark {
        font-size: 13px;
        color: #475569;
        margin-top: 6px;
        padding: 8px;
        background: #f8fafc;
        border-radius: 6px;
        border-left: 3px solid #e2e8f0;
      }

      .modern-transfer-record {
        font-size: 12px;
        color: #3b82f6;
        margin-top: 6px;
        padding: 6px 8px;
        background: #eff6ff;
        border-radius: 6px;
        display: flex;
        align-items: center;
        gap: 4px;

        .transfer-reason {
          color: #64748b;
        }
      }
    }
  }
}

.modern-cc-list {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed #e2e8f0;

  .modern-cc-title {
    font-size: 13px;
    color: #64748b;
    margin-bottom: 8px;
    display: flex;
    align-items: center;
    gap: 6px;
    font-weight: 500;
  }

  .modern-cc-users {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;

    .modern-cc-user {
      font-size: 12px;
      padding: 4px 10px;
      background: white;
      border-radius: 12px;
      color: #64748b;
      border: 1px solid #e2e8f0;

      &.cc-read {
        color: #475569;
        background: #f1f5f9;
      }

      .cc-time {
        font-size: 11px;
        color: #94a3b8;
      }
    }
  }
}

.modern-step-mode {
  margin-top: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;

  .mode-tag {
    font-size: 11px;
    padding: 4px 10px;
    border-radius: 10px;
    background: #f1f5f9;
    color: #64748b;
    font-weight: 500;

    &.and {
      background: #fef3c7;
      color: #92400e;
    }

    &.or {
      background: #d1fae5;
      color: #065f46;
    }

    &.next {
      background: #dbeafe;
      color: #1e40af;
    }
  }

  .completion-progress {
    display: flex;
    align-items: center;
    gap: 8px;

    .progress-bar {
      width: 80px;
      height: 6px;
      background: #e2e8f0;
      border-radius: 3px;
      overflow: hidden;

      .progress-fill {
        height: 100%;
        background: #10b981;
        border-radius: 3px;
        transition: width 0.3s ease;
      }
    }

    .progress-text {
      font-size: 12px;
      color: #64748b;
      font-weight: 500;
    }
  }
}

// 发起人信息样式
.modern-initiator-info {
  .initiator-item {
    background: linear-gradient(135deg, #ede9fe, #f3f4f6);
    border-left: 4px solid #8b5cf6;

    .modern-approver-name {
      color: #7c3aed;
    }

    .modern-approver-action .action-text {
      color: #7c3aed;
    }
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

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(139, 92, 246, 0.4);
  }
  70% {
    box-shadow: 0 0 0 6px rgba(139, 92, 246, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(139, 92, 246, 0);
  }
}

.icon-spin {
  animation: spin 1s linear infinite;
}
</style>
