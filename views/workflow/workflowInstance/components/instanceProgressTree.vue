<template>
  <!-- 流程步骤树 -->
  <div class="instance-progress-tree">
    <div
      v-for="(step, index) in filteredEnhancedSteps"
      :key="`${step.id}_${index}`"
      class="instance-progress-step"
      :class="{
        'step-active': step.isActive,
        'step-completed': step.overallStatus?.status === 2,
        'step-rejected': step.overallStatus?.status === 5,
        'step-returned': step.overallStatus?.status === 4,
        'step-transfer': step.overallStatus?.status === 6
      }"
    >
      <!-- 步骤连接线 -->
      <div class="instance-step-connector" v-if="index > 0"></div>

      <!-- 步骤左侧时间轴 -->
      <div class="instance-timeline">
        <div class="timeline-dot"></div>
        <div class="timeline-line" v-if="index < filteredEnhancedSteps.length - 1"></div>
      </div>

      <!-- 步骤内容 -->
      <div class="instance-step-content">
        <!-- 步骤头部 -->
        <div class="instance-step-header">
          <div class="step-title-wrapper">
            <span class="step-name">{{ step.name }}</span>
            <span class="step-status-tag" :class="getStatusClass(step.overallStatus?.status)">
              {{ getStepStatusText(step) }}
            </span>
          </div>
          <div class="step-time" v-if="step.startTime || step.endTime">
            <template v-if="step.startTime && step.endTime">
              <!-- {{ formatToDate(step.startTime, 'MM-DD HH:mm') }} - -->
              总处理时间：{{ getDurationText(step.startTime, step.endTime) }}
            </template>
            <template v-else-if="step.startTime">
              开始时间：{{ formatToDate(step.startTime, 'MM-DD HH:mm') }}
            </template>
          </div>
        </div>

        <!-- 发起人信息（只在ROOT节点显示） -->
        <div
          class="instance-initiator-info"
          v-if="step.type === 'ROOT' && workflowDetail?.Instance?.InitiatorName"
        >
          <div
            class="initiator-card instance-approver-card"
            :class="{
              'approver-returned': workflowDetail.Instance.Status == 0
            }"
          >
            <div class="approver-avatar">
              <!-- <ElAvatar :size="36" :src="defaultAvatar" /> -->
              <!-- <ElAvatar :size="36" class="user-avatar" shape="square">
                {{ getUserAvatarText(workflowDetail.Instance.InitiatorName) }}
              </ElAvatar> -->
              <!-- <ElImage
                style="width: 40px"
                class="user-node-avatar"
                :src="
                  getNodeUserAvatar(
                    workflowDetail.InitiatorInfo?.UserAvatar,
                    workflowDetail.InitiatorInfo?.UserSex
                  )
                "
              /> -->
              <UserAvatar
                :data="{
                  avatar: workflowDetail.InitiatorInfo?.UserAvatar,
                  name: workflowDetail.Instance.InitiatorName,
                  sex: workflowDetail.InitiatorInfo?.UserSex
                }"
              />
              <div v-if="workflowDetail.Instance.Status != 0" class="avatar-badge success">
                <Icon icon="vi-ant-design:check-circle-twotone" />
              </div>
              <div v-else class="avatar-badge warning">
                <Icon icon="vi-ant-design:pause-circle-twotone" />
              </div>
            </div>
            <div class="approver-details">
              <div class="approver-main">
                <span class="approver-name">{{ workflowDetail.Instance.InitiatorName }}</span>
                <span v-if="workflowDetail.Instance.Status != 0" class="approver-action">
                  发起申请
                </span>
                <span v-else class="approver-action action-returned">编辑草稿中</span>
              </div>
              <div class="approver-time" v-if="workflowDetail.Instance.CreateTime">
                <!-- {{ formatToDate(workflowDetail.Instance.CreateTime, 'MM-DD HH:mm') }} -->
                {{ getTimeAgo(workflowDetail.Instance?.CreateTime, new Date()) }}
              </div>
              <!-- <div class="approver-remark" v-if="workflowDetail.Instance.Summary">
                {{ workflowDetail.Instance.Summary }}
              </div> -->
            </div>
          </div>
        </div>

        <!-- 审批人列表 -->
        <div class="instance-approvers-list" v-if="hasApprovers(step)">
          <div
            v-for="(approver, approverIndex) in getApprovers(step)"
            :key="approverIndex"
            class="instance-approver-card"
            :class="getApproverCardClass(approver)"
          >
            <div class="approver-avatar">
              <!-- <ElAvatar :size="36" :src="defaultAvatar" /> -->
              <!-- <ElAvatar :size="36" class="user-avatar" shape="square">
                {{ getUserAvatarText(approver.assigneeName) }}
              </ElAvatar> -->
              <!-- <ElImage
                class="user-node-avatar"
                :src="getNodeUserAvatar(approver.userAvatar, approver.userSex)"
              /> -->
              <UserAvatar
                :data="{
                  avatar: approver.userAvatar,
                  name: approver.assigneeName,
                  sex: approver.userSex
                }"
              />
              <div class="avatar-badge" v-if="approver.isCurrent">
                <Icon icon="vi-ant-design:clock-circle-twotone" />
              </div>
              <div
                v-else-if="getApprovalInstanceActionIcon(approver.status)"
                class="avatar-badge"
                :class="getActionColor(approver.status)"
              >
                <Icon :icon="getApprovalInstanceActionIcon(approver.status)" />
              </div>
            </div>
            <div class="approver-details">
              <div class="approver-main">
                <span class="approver-name">{{ approver.assigneeName || approver.label }}</span>
                <span class="approver-action" :class="getActionClass(approver)">
                  {{ getActionText(approver) }}
                </span>
              </div>
              <div class="approver-time">
                <span v-if="approver.endTime && approver.endTime !== '0001-01-01 00:00:00'">
                  {{ formatToDate(approver.endTime, 'MM-DD HH:mm') }}
                </span>
                <span v-else-if="approver.isCurrent">
                  处理中 - 已等待
                  {{ getDurationText(workflowDetail.Instance?.UpdateTime, new Date()) }}
                </span>
                <span v-else-if="approver.status == 2"> --- </span>
                <span v-else> 未开始 </span>
              </div>
              <div class="approver-remark" v-if="approver.actionRemark">
                {{ approver.actionRemark }}
              </div>

              <!-- 表单修改快照 -->
              <div v-if="approver.formDataSnapshot">
                <div class="file-line">
                  <span class="title icon-text gap-2">
                    <Icon icon="vi-ep:edit" />
                    <span>表单修改记录</span>
                  </span>
                </div>
                <div
                  class="workflow_formDataSnapshot"
                  v-for="fieldItem in JSON.parse(approver.formDataSnapshot || '[]')"
                  :key="fieldItem.field"
                >
                  <div v-if="fieldItem.oldValue">
                    <span class="title">{{ fieldItem.title }} </span>
                    <span class="key">从</span>
                    <span class="oldValue">{{ fieldItem.oldValue }}</span>
                    <span class="key">修改到</span>
                    <span class="newValue">{{ fieldItem.newValue }}</span>
                  </div>
                  <div v-else>
                    <span class="title">{{ fieldItem.title }} </span>
                    <span class="key">填写</span>
                    <span class="newValue">{{ fieldItem.newValue }}</span>
                  </div>
                </div>
              </div>

              <!-- 退回记录 -->
              <div class="return-record" v-if="approver.status === 3 && approver.nextNode">
                <Icon icon="vi-ant-design:rollback-outlined" />
                <span class="return-text">
                  {{ approver.assigneeName || approver.label }} 退回到节点 {{ approver.nextNode }}
                  <span class="return-reason">（{{ approver.actionRemark }}）</span>
                </span>
              </div>

              <!-- 转交记录 -->
              <div
                v-for="transfer in approver.transferRecords"
                :key="transfer.createTime"
                class="transfer-record"
              >
                <Icon icon="vi-ant-design:swap-outlined" />
                <span class="transfer-text">
                  {{ transfer.fromUserName }} 转交给 {{ transfer.toUserName }}
                  <span class="transfer-reason" v-if="transfer.reason"
                    >（{{ transfer.reason }}）</span
                  >
                </span>
              </div>

              <!-- 上传附件 -->
              <div v-if="approver.uploadFiles && approver.uploadFiles.length > 0">
                <div class="file-line">
                  <span class="title">附件列表</span>
                </div>
                <FilePreviewList
                  :files="approver.uploadFiles"
                  show-down-load
                  show-size
                  show-preview
                  @preview="handlePreview"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- 抄送人列表 -->
        <div class="instance-cc-list" v-if="step.type == 'CC' || hasCcRecords(step)">
          <div class="cc-header">
            <Icon icon="vi-ant-design:mail-outlined" />
            <span>抄送{{ getCcRecords(step).length }}人</span>
          </div>
          <div class="cc-users">
            <span v-for="cc in getCcRecords(step)" :key="cc.recordId || cc.id" class="cc-user">
              <div class="cc-avatar-wrapper">
                <UserAvatar
                  :data="{
                    avatar: cc.ccAvatar || cc.avatar,
                    name: cc.ccUserName || cc.label,
                    sex: cc.ccSex || cc.sex
                  }"
                  :radius="50"
                  :size="36"
                />
                <div class="cc-read-badge" v-if="cc.isRead">
                  <Icon icon="vi-ant-design:check-circle-twotone" />
                </div>
              </div>
              <span class="cc-desc">
                <div class="cc-name">{{ cc.ccUserName || cc.label }}</div>
                <div :class="{ 'cc-read': cc.isRead }">
                  {{ cc.isRead ? '已读' : '未读' }}
                  <span
                    v-if="cc.isRead && cc.readTime"
                    style="color: var(--el-text-color-placeholder)"
                  >
                    {{ getTimeAgoAccurate(cc.readTime) }}
                  </span>
                </div>
              </span>
            </span>
          </div>
        </div>

        <!-- 审批模式提示 -->
        <div
          class="instance-step-mode"
          v-if="step.overallStatus?.approvalMode && step.type === 'APPROVAL'"
        >
          <div class="mode-info">
            <span class="mode-text">
              <Icon icon="vi-ant-design:question-circle-twotone" style="top: 2.5px" />
              审批方式：
            </span>
            <span class="mode-tag">{{ getApprovalModeText(step.overallStatus.approvalMode) }}</span>
          </div>
          <div class="completion-info" v-if="step.overallStatus.completionRate > 0">
            <span class="completion-text">完成进度：</span>
            <span class="completion-rate"
              >{{ Math.round(step.overallStatus.completionRate) }}%</span
            >
          </div>
        </div>
      </div>
    </div>

    <!-- 文件预览模态框 -->
    <FilePreviewModal
      v-model="previewVisible"
      :file="currentPreviewFile"
      @download="handleDownloadFile"
      @close="previewVisible = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, unref, watch } from 'vue'
import type { WorkflowInstanceDetail } from '@/api/workflow/workflowInstance/types'

// 工具相关
import { formatToDate, getDurationText, getTimeAgo, getTimeAgoAccurate } from '@/utils/dateUtil'
import defaultAvatar from '@/assets/imgs/avatar.png'
// import { getUserAvatarText } from '@/utils'
import { useUserStore } from '@/store/modules/user'
import { getApprovalInstanceActionIcon, getNodeUserAvatar } from '../utils/workflowHelper'
import manAvatar from '@/assets/imgs/manager-man.png'
import womanAvatar from '@/assets/imgs/manager-woman.png'
import userAvatar from '@/assets/imgs/user.png'
import { FilePreviewList, FilePreviewModal } from '@/components/FilePreview'
import { FileStorageInfo } from '@/api/common/type'
import { handleDownloadFile } from '@/utils/fileHelper'
import { UserAvatar } from '@/components/UserAvatar'

const userStore = useUserStore()
// 传递参数
const props = defineProps({
  workflowDetail: {
    type: Object as () => WorkflowInstanceDetail,
    default: () => ({})
  }
})

const userInfo = computed(() => userStore.getUserInfo || {})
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
const filteredEnhancedSteps = computed(() => {
  const result: any = []
  for (const step of enhancedSteps.value) {
    result.push(step)
    if (step.overallStatus?.status == 7 || step.overallStatus?.status == 5) {
      break
    }
  }
  return result
})

// 检查步骤是否有审批人数据
function hasApprovers(step: any) {
  return (
    (step.nodeInstances && step.nodeInstances.length > 0) ||
    (step.memberList && step.memberList.length > 0)
  )
}

// 获取审批人列表（优先使用nodeInstances，没有则使用memberList）
function getApprovers(step: any) {
  if (step.nodeInstances && step.nodeInstances.length > 0) {
    return step.nodeInstances
  }

  if (
    step.memberList &&
    step.memberList.length > 0 &&
    (step.type === 'APPROVAL' || step.type === 'TRANSACTOR')
  ) {
    // 将memberList转换为与nodeInstances相同的格式
    return step.memberList.map((member: any, index: number) => ({
      instanceId: `member_${index}`,
      assignee: member.id,
      assigneeName: member.label,
      status: 0, // 未开始
      action: null,
      actionRemark: null,
      startTime: step.startTime || null,
      endTime: null,
      duration: 0,
      stepIndex: index + 1,
      isCurrent: false,
      transferRecords: []
    }))
  }

  return []
}

// 检查步骤是否有抄送人数据
function hasCcRecords(step: any) {
  return step.ccRecords && step.ccRecords.length > 0
}

// 获取抄送人列表（去重处理）
function getCcRecords(step: any) {
  if (!step.ccRecords || step.ccRecords?.length === 0) {
    return step.memberList?.map((member: any) => ({
      ccUser: member.id,
      ccUserName: member.label,
      ccAvatar: member.avatar,
      ccSex: member.sex,
      isRead: false
    }))
  }

  // 使用Set去重，基于ccUserName
  const uniqueRecords: any = []
  const seen = new Set()

  for (const record of step.ccRecords) {
    const userName = record.ccUserName || record.label
    if (!seen.has(userName)) {
      seen.add(userName)
      uniqueRecords.push(record)
    }
  }

  return uniqueRecords
}

// 步骤状态相关方法
function getStepStatusText(step: any) {
  if (step.overallStatus?.statusText) {
    return step.overallStatus.statusText
  }

  switch (step.overallStatus?.status) {
    case 0:
      return '未开始'
    case 1:
      return '审批中'
    case 2:
      return '已同意'
    case 3:
      return '已跳过'
    case 4:
      return '已退回'
    case 5:
      return '已拒绝'
    case 6:
      return '已转交'
    case 7:
      return '已撤销'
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
    case 7:
      return 'status-revoke'
    default:
      return 'status-unknown'
  }
}

// 获取审批人卡片样式类
function getApproverCardClass(approver: any) {
  const classes: any = []

  if (approver.isCurrent) {
    classes.push('approver-current')
    return classes
  }
  switch (approver.status) {
    case 1:
      return 'approver-agreed'
    case 2:
      return 'approver-skipped'
    case 3:
      return 'approver-returned'
    case 4:
      return 'approver-refused'
    case 5:
      return 'approver-transferred'
    case 6:
      return 'approver-deleted'
    default:
      return ''
  }
  // if (approver.status === 1) {
  //   // 已完成
  //   if (approver.action === 'AGREE') {
  //     classes.push('approver-agreed')
  //   } else if (approver.action === 'REFUSE') {
  //     classes.push('approver-refused')
  //   } else if (approver.action === 'RETURN') {
  //     classes.push('approver-returned')
  //   } else if (approver.action === 'TRANSFER') {
  //     classes.push('approver-transferred')
  //   }
  // }

  return classes
}

function getActionText(approver: any) {
  if (approver.isCurrent) {
    return '处理中'
  }
  if (!approver.status) return ''

  switch (approver.status) {
    case 0:
      return '待处理'
    case 1:
      return '已同意'
    case 2:
      return '已跳过'
    case 3:
      return '已退回'
    case 4:
      return '已拒绝'
    case 5:
      return '已转交'
    case 6:
      return '被撤销'
    default:
      return '已处理'
  }
}

function getActionClass(approver: any) {
  if (approver.isCurrent) return 'action-pending'
  if (!approver.status) return 'action-pending'

  switch (approver.status) {
    case 0:
      return 'action-pending'
    case 1:
      return 'action-agreed'
    case 2:
      return 'action-skipped'
    case 3:
      return 'action-returned'
    case 4:
      return 'action-refused'
    case 5:
      return 'action-transferred'
    case 6:
      return 'action-deleted'
    default:
      return 'action-default'
  }
}

// const getActionIcon = (status: any) => {
//   if (!status) return ''

//   switch (status) {
//     case 1:
//       return 'vi-ant-design:check-circle-twotone'
//     case 2:
//       return ''
//     case 3:
//       return 'vi-ant-design:rollback-outlined'
//     case 4:
//       return 'vi-ant-design:minus-circle-twotone'
//     case 5:
//       return 'vi-ant-design:right-circle-twotone'
//     case 6:
//       return 'vi-ant-design:close-circle-twotone'
//     default:
//       return ''
//   }
// }

const getActionColor = (status: any) => {
  if (!status) return ''

  switch (status) {
    case 1:
      return 'success'
    case 2:
      return 'info'
    case 3:
      return 'warning'
    case 4:
      return 'error'
    case 5:
      return 'info'
    case 6:
      return 'info'
    default:
      return ''
  }
}
function getApprovalModeText(mode: string) {
  switch (mode) {
    case 'AND':
      return '会签（所有审批人同意）'
    case 'OR':
      return '或签（一名审批人同意即可）'
    case 'NEXT':
      return '顺签（按顺序审批）'
    case 'AUTO':
      return '自动通过'
    default:
      return mode
  }
}

// 获取附件列表
function getApprovalFileList(approver: any) {
  // 获取附件列表
}

const previewVisible = ref(false)
const currentPreviewFile = ref<FileStorageInfo>()

// 预览文件
const handlePreview = (file: FileStorageInfo) => {
  console.log('ewq')
  currentPreviewFile.value = file
  previewVisible.value = true
}
</script>

<style scoped lang="less">
// 流程进度树样式
.instance-progress-tree {
  background: var(--el-dialog-bg-color);
}

.instance-progress-step {
  position: relative;
  display: flex;
  padding: 10px 10px;

  &.step-active {
    // background: #f8fbff;
    .timeline-dot {
      background: #1677ff;
      border-color: #1677ff;
    }
  }

  &.step-completed {
    .timeline-dot {
      background: #00a854;
      border-color: #00a854;
    }
  }

  &.step-rejected {
    .timeline-dot {
      background: #f5222d;
      border-color: #f5222d;
    }
  }

  &.step-returned {
    .timeline-dot {
      background: #fa8c16;
      border-color: #fa8c16;
    }
  }

  &.step-transfer {
    .timeline-dot {
      background: #722ed1;
      border-color: #722ed1;
    }
  }
}

.instance-timeline {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-right: 16px;
  position: relative;
  padding-top: 6px;

  .timeline-dot {
    width: 8px;
    height: 8px;
    border: 2px solid #d9d9d9;
    border-radius: 50%;
    background: #ffffff;
    z-index: 2;
  }

  .timeline-line {
    flex: 1;
    width: 1px;
    background: #e8e8e8;
    margin-top: 8px;
    min-height: 40px;
  }
}

.instance-step-content {
  flex: 1;
}

.instance-step-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;

  .step-title-wrapper {
    display: flex;
    align-items: center;
    gap: 8px;

    .step-name {
      font-weight: 500;
      color: var(--el-text-color-primary);
      font-size: 14px;
    }

    .step-status-tag {
      font-size: 12px;
      padding: 2px 8px;
      border-radius: 10px;
      font-weight: 400;

      &.status-pending {
        background: #f5f5f5;
        color: #8c8c8c;
      }

      &.status-active {
        background: #e6f7ff;
        color: #1677ff;
      }

      &.status-completed {
        background: #f6ffed;
        color: #52c41a;
      }

      &.status-rejected {
        background: #fff2f0;
        color: #ff4d4f;
      }

      &.status-returned {
        background: #fff7e6;
        color: #fa8c16;
      }

      &.status-transfer {
        background: #f9f0ff;
        color: #722ed1;
      }

      &.status-revoke {
        background: var(--el-text-color-secondary);
        color: #fff;
      }
    }
  }

  .step-time {
    font-size: 12px;
    color: #8c8c8c;
  }
}

// 发起人卡片特殊样式
.instance-initiator-info {
  .initiator-card {
    // background: #f6ffed;
    // border-color: #b7eb8f;
    border-left: 3px solid var(--el-color-success);
    .approver-name {
      color: #389e0d;
    }

    .approver-action {
      color: #389e0d;
    }
  }
}

// 审批人卡片样式
.instance-approver-card {
  display: flex;
  align-items: flex-start;
  padding: 12px;
  margin-bottom: 8px;
  background: var(--el-dialog-bg-color);
  transition: all 0.2s ease;
  // border-radius: 6px;
  // border: 1px solid #f0f0f0;
  &:hover {
    box-shadow: 0px 0px 6px 3px var(--top-header-hover-color);
    border-radius: 6px;
    transform: translateY(-2px);
  }
  &.approver-current {
    // border-color: #1677ff;
    // background: #f0f8ff;
    border-left: 3px solid var(--el-color-primary);
    // box-shadow: 0 1px 3px rgba(22, 119, 255, 0.1);
    box-shadow: 0px 0px 6px 1px rgba(22, 119, 255, 0.1);
  }

  &.approver-agreed {
    border-left: 3px solid var(--el-color-success);
  }

  &.approver-refused {
    border-left: 3px solid var(--el-color-error);
  }

  &.approver-skipped {
    border-left: 3px solid var(--el-color-info-light-9);
  }

  &.approver-returned {
    border-left: 3px solid var(--el-color-warning);
  }

  &.approver-transferred {
    border-left: 3px solid var(--el-text-color-secondary);
  }

  &.approver-deleted {
    border-left: 3px solid var(--el-border-color-darker);
    box-shadow: 0px 0px 6px 0px var(--el-color-info-light-7);
  }

  .approver-avatar {
    position: relative;
    margin-right: 12px;
    :deep(.user-avatar) {
      background: var(--el-color-primary-light-9);
      color: var(--el-color-primary);
      font-size: 13px;
    }

    .avatar-badge {
      position: absolute;
      bottom: -2px;
      right: -2px;
      width: 16px;
      height: 16px;
      background: #1677ff;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 10px;
      // border: 2px solid white;
      &.success {
        background: var(--el-color-success);
      }
      &.warning {
        background: var(--el-color-warning);
      }
      &.error {
        background: var(--el-color-error);
      }
      &.info {
        background: var(--el-color-info);
      }
    }
  }

  .approver-details {
    flex: 1;

    .approver-main {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 4px;

      .approver-name {
        font-weight: 500;
        color: var(--el-text-color-primary);
        font-size: 13px;
      }

      .approver-action {
        font-size: 13px;
        // font-weight: 500;

        &.action-pending {
          color: var(--el-color-primary);
        }

        &.action-agreed {
          color: var(--el-color-success);
        }

        &.action-skipped {
          color: var(--el-color-info-light-3);
        }

        &.action-refused {
          color: var(--el-color-error);
        }

        &.action-returned {
          color: var(--el-color-warning);
        }

        &.action-transferred {
          color: var(--el-text-color-secondary);
        }

        &.action-deleted {
          color: var(--el-text-color-secondary);
        }
      }
    }

    .approver-time {
      font-size: 12px;
      color: var(--el-text-color-placeholder);
      // margin-bottom: 6px;
    }

    .approver-remark {
      font-size: 13px;
      color: var(--el-text-color-secondary);
      padding: 8px;
      background: var(--el-fill-color-lighter);
      border-radius: 4px;
      margin-top: 6px;
      border-left: 3px solid #e8e8e8;
    }

    .transfer-record,
    .return-record {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: var(--el-color-primary);
      margin-top: 6px;
      // padding: 6px 8px;
      background: var(--el-dialog-bg-color);
      border-radius: 4px;

      .transfer-text,
      .return-text {
        flex: 1;
      }

      .transfer-reason,
      .return-reason {
        color: var(--el-text-color-secondary);
      }
    }

    .return-record {
      color: var(--el-color-warning);
    }
  }
}

// 抄送人样式
.instance-cc-list {
  margin-top: 12px;
  // padding: 12px;
  // background: var(--el-fill-color-lighter);
  // border-radius: 6px;

  .cc-header {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    color: #8c8c8c;
    margin-bottom: 12px;
    font-weight: 500;
  }

  .cc-users {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;

    .cc-user {
      font-size: 12px;
      // padding: 4px 10px;
      // background: #ffffff;
      // border-radius: 12px;
      // color: #595959;
      // border: 1px solid #e8e8e8;

      display: flex;
      align-items: center;
      // background: #f0f4ff;
      border-radius: 50px;
      padding: 6px 10px;
      transition: all 0.2s ease;
      // border: 1px solid #dce5ff;
      gap: 8px;
      width: 160px;
      box-shadow: 0px 0px 8px var(--el-disabled-border-color);

      .cc-desc {
        color: var(--el-text-color-placeholder);
      }
      .cc-name {
        font-weight: 500;
        font-size: 13px;
        color: var(--el-text-color-primary);
      }

      .cc-read {
        // background: #f0f0f0;
        // color: #8c8c8c;
        color: var(--el-color-success);
      }

      .cc-avatar-wrapper {
        position: relative;
        color: var(--el-dialog-bg-color);
        .cc-read-badge {
          position: absolute;
          bottom: 0px;
          right: -2px;
          width: 16px;
          height: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 10px;
          background-color: var(--el-color-success);
          border-radius: 50%;
        }
      }
      &:hover {
        box-shadow: 0px 0px 12px 4px var(--el-color-primary-light-9);
        transform: translateY(-2px);
      }
    }
  }
}

// 审批模式样式
.instance-step-mode {
  // margin-top: 12px;
  padding: 12px;
  background: var(--el-fill-color-lighter);
  border-radius: 6px;
  display: flex;
  justify-content: space-between;
  align-items: center;

  .mode-info {
    display: flex;
    align-items: center;
    gap: 6px;

    .mode-text {
      font-size: 12px;
      color: #8c8c8c;
    }

    .mode-tag {
      font-size: 12px;
      color: #1677ff;
      font-weight: 500;
    }
  }

  .completion-info {
    display: flex;
    align-items: center;
    gap: 6px;

    .completion-text {
      font-size: 12px;
      color: #8c8c8c;
    }

    .completion-rate {
      font-size: 12px;
      color: #52c41a;
      font-weight: 500;
    }
  }
}

// 响应式调整
@media (max-width: 768px) {
  .instance-progress-step {
    padding: 16px 12px;
  }

  .instance-step-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .instance-step-mode {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}
</style>
