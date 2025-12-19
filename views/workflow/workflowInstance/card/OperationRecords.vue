<template>
  <div class="operation-records-simple">
    <div class="records-list">
      <!-- 审批记录，按时间倒序（去除待处理、跳过，发起人最后） -->
      <div v-for="(node, idx) in nodeInstancesSorted" :key="node.Id" class="record-row">
        <!-- 时间轴线条 -->
        <div class="timeline">
          <div class="timeline-time">{{ formatDisplayTime(node.EndTime) }}</div>
          <div class="timeline-dot" :class="statusClass(node.Status)"></div>
          <div v-if="idx !== nodeInstancesSorted.length - 1" class="timeline-line"></div>
        </div>
        <div class="record-card">
          <div class="record-card-main">
            <!-- <ElImage style="width: 50px" :src="node.UserSex == 1 ? manAvatar : womanAvatar" /> -->
            <!-- <ElImage
              style="width: 50px"
              class="user-node-avatar"
              :src="getNodeUserAvatar(node.UserAvatar, node.UserSex)"
            /> -->
            <UserAvatar
              :data="{
                avatar: node.UserAvatar,
                name: node.AssigneeName,
                sex: node.UserSex
              }"
            />
            <div class="record-info">
              <div class="record-header">
                <span class="record-name">
                  {{ node.AssigneeName }}
                </span>

                <ElTag :type="statusType(node.Status)" class="record-status-tag" effect="dark">
                  {{ statusText(node.Status) }}
                </ElTag>
              </div>
              <span v-if="node.NodeName" class="record-nodename">
                <Icon icon="vi-ant-design:node-expand-outlined" />
                <span>
                  审批节点：
                  {{ node.NodeName }}
                </span>
              </span>
              <div class="record-action" v-if="node.Status != 0">
                {{ actionDesc(node) }}
              </div>

              <div v-if="node.OperationRemark" class="record-operation">
                <span :class="'operation-tag status-' + node.OperationType">
                  <Icon icon="vi-ant-design:user-switch-outlined" />
                  {{ operationTypeText(node) }}
                </span>
                <!-- <span class="operation-remark">{{ node.OperationRemark }}</span> -->
              </div>
              <div v-if="node.ActionRemark" class="record-remark">
                备注：{{ node.ActionRemark || '--' }}
              </div>

              <!-- 表单修改快照 -->
              <div v-if="node.FormDataSnapshot" class="relative">
                <div class="file-line">
                  <span class="title icon-text gap-2">
                    <span>表单修改记录</span>
                  </span>
                </div>
                <div
                  class="workflow_formDataSnapshot"
                  v-for="fieldItem in JSON.parse(node.FormDataSnapshot || '[]')"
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

              <!-- 上传附件 -->
              <div v-if="approvalUserUploadFiles(node)" class="relative pb-2">
                <div class="file-line">
                  <span class="title">附件列表</span>
                </div>
                <FilePreviewList
                  :files="approvalUserUploadFiles(node) || []"
                  show-down-load
                  show-size
                  show-preview
                  @preview="handlePreview"
                />
              </div>

              <div class="record-date">
                <span>{{ formatFullDate(node.EndTime) }}</span>
                <span v-if="node.Duration" class="record-duration">
                  / 耗时：{{ node.Duration }}分钟
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- 发起人展示在最底部 -->
      <div v-if="initiator" class="record-row initiator-row">
        <div class="timeline">
          <div class="timeline-time">{{ formatDisplayTime(initiator.StartTime) }}</div>
          <div class="timeline-dot status-initiator"></div>
        </div>
        <div class="record-card">
          <div class="record-card-main">
            <!-- <ElAvatar :size="32" shape="square" class="record-avatar initiator-avatar">
              {{ getUserAvatarText(initiator.InitiatorName) }}
            </ElAvatar> -->
            <!-- <ElImage
              style="width: 50px"
              :src="
                getNodeUserAvatar(
                  workflowDetail.InitiatorInfo?.UserAvatar,
                  workflowDetail.InitiatorInfo?.UserSex
                )
              "
              class="user-node-avatar"
            /> -->
            <UserAvatar
              :data="{
                avatar: workflowDetail.InitiatorInfo?.UserAvatar,
                name: initiator.InitiatorName,
                sex: workflowDetail.InitiatorInfo?.UserSex
              }"
            />
            <div class="record-info">
              <div class="record-header">
                <span class="record-name">
                  {{ initiator.InitiatorName }}
                  <span v-if="initiator.InitiatorDept" class="record-dept">
                    / {{ initiator.InitiatorDept }}
                  </span>
                </span>

                <ElTag type="info" class="record-status-tag">发起人</ElTag>
              </div>
              <div class="record-action pb-1">发起了流程</div>
              <div class="record-date">{{ formatFullDate(initiator.StartTime) }}</div>
            </div>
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
import { ref, computed, onMounted } from 'vue'
import { ElAvatar, ElTag } from 'element-plus'
import { getUserAvatarText } from '@/utils'
import { WorkflowInstanceDetail } from '@/api/workflow/workflowInstance/types'
import manAvatar from '@/assets/imgs/manager-man.png'
import womanAvatar from '@/assets/imgs/manager-woman.png'
import userAvatar from '@/assets/imgs/user.png'
import { getNodeUserAvatar } from '../utils/workflowHelper'
import { FilePreviewList, FilePreviewModal } from '@/components/FilePreview'
import { FileStorageInfo } from '@/api/common/type'
import { handleDownloadFile } from '@/utils/fileHelper'
import { UserAvatar } from '@/components/UserAvatar'

const props = defineProps({
  workflowDetail: {
    type: Object as () => WorkflowInstanceDetail,
    default: () => ({})
  }
})

// 状态字典与element plus原生类型
const statusMap = {
  0: { text: '等待处理', type: 'primary', class: 'status-pending' }, // --el-color-success
  1: { text: '通过', type: 'success', class: 'status-agree' }, // --el-color-success
  3: { text: '退回', type: 'warning', class: 'status-returned' }, // --el-color-warning
  4: { text: '拒绝', type: 'danger', class: 'status-refused' }, // --el-color-danger
  5: { text: '转交', type: 'primary', class: 'status-transfer' }, // --el-color-primary
  6: { text: '撤销', type: 'info', class: 'status-revoked' } // --el-color-info
}
function statusText(status: number) {
  return statusMap[status]?.text || '未知'
}
function statusType(status: number) {
  return statusMap[status]?.type || 'info'
}
function statusClass(status: number) {
  return statusMap[status]?.class || ''
}

function actionDesc(node: any) {
  switch (node.Status) {
    case 1:
      return `通过了审批`
    case 4:
      return `拒绝了审批`
    case 3:
      return `退回了审批`
    case 5:
      return `转交了审批`
    case 6:
      return `撤销了审批`
    default:
      return `${node.NodeName} 的流程`
  }
}
function operationTypeText(node: any) {
  switch (node.OperationType) {
    case 3:
      return `退回到 ${node.OperationRemark} 审批`
    case 4:
      return `被 ${node.OperationRemark} 退回，需重新进行审批`
    case 5:
      return `转交到 ${node.OperationRemark} 审批`
    case 6:
      return `被 ${node.OperationRemark} 转交，需要进行审批`
    default:
      return ''
  }
}

// 发起人（Instance字段）
const initiator = computed(() => {
  if (!props.workflowDetail?.Instance) return null
  return {
    InitiatorName: props.workflowDetail.Instance.InitiatorName,
    InitiatorDept: props.workflowDetail.Instance.InitiatorDept,
    StartTime: props.workflowDetail.Instance.StartTime
  }
})

// 节点实例数据，过滤掉 "待处理" 和 "已跳过"，排序优化
const nodeInstances = ref<any[]>([])
const loadNodeInstances = () => {
  nodeInstances.value = (props.workflowDetail?.NodeInstances || []).filter(
    (node: any) => node.Status !== 2
  )
}
onMounted(loadNodeInstances)

// 时间排序（字符串转Date排序，兼容跨年/跨月/跨天）
const nodeInstancesSorted = computed(() => {
  return [...nodeInstances.value].sort((a, b) => {
    // 判断是否为无效日期（空值或0001-01-01）
    const isEmptyA = !a.EndTime || a.EndTime === '' || a.EndTime === '0001-01-01 00:00:00'
    const isEmptyB = !b.EndTime || b.EndTime === '' || b.EndTime === '0001-01-01 00:00:00'

    if (isEmptyA && isEmptyB) return 0
    if (isEmptyA) return -1 // a为空，排前面
    if (isEmptyB) return 1 // b为空，排前面

    // 两个都有有效日期，按时间倒序排列（最新的在前面）
    const dateA = new Date(a.EndTime).getTime()
    const dateB = new Date(b.EndTime).getTime()
    return dateB - dateA
  })
})

const approvalUserUploadFiles = (nodeInstance: any) => {
  const fileList = (props.workflowDetail?.UploadFiles || []).filter(
    (node: any) => node.NodeInstanceId == nodeInstance.Id
  )
  if (!fileList.length) return null
  return fileList
}

// 智能时间显示（当天只显示时分，否则显示月日/跨年显示完整）
function formatDisplayTime(time: string | undefined) {
  if (!time) return ''
  const date = new Date(time)
  const now = new Date()
  const pad = (n: number) => n.toString().padStart(2, '0')
  const year = date.getFullYear()
  const month = pad(date.getMonth() + 1)
  const day = pad(date.getDate())
  const hour = pad(date.getHours())
  const min = pad(date.getMinutes())

  if (
    year === now.getFullYear() &&
    month === pad(now.getMonth() + 1) &&
    day === pad(now.getDate())
  ) {
    return `${hour}:${min}`
  } else if (year === now.getFullYear()) {
    return `${month}-${day} ${hour}:${min}`
  } else {
    return `${year}-${month}-${day} ${hour}:${min}`
  }
}
function formatFullDate(time: string | undefined) {
  if (!time) return ''
  return time.replace('T', ' ').slice(0, 16)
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
.operation-records-simple {
  .records-list {
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding: 18px 24px 8px 24px;
    // background: var(--el-bg-color-page);
    border-radius: 10px;
  }
  .record-row {
    display: flex;
    align-items: flex-start;
    position: relative;
    min-height: 72px;
    padding-right: 10px;
    padding-top: 10px;
    gap: 10px;
    &:last-child {
      margin-bottom: 0;
    }
    &.initiator-row {
      opacity: 0.97;
      .record-card {
        // border-left: 4px solid var(--el-color-success);
        // background: var(--el-color-success-light-9);
      }
      .initiator-avatar {
        background: var(--el-color-success-light-8);
        color: var(--el-color-success-dark-2);
      }
      .initiator-status {
        background: var(--el-color-success-light-8) !important;
        color: var(--el-color-success-dark-2) !important;
      }
    }
  }
  .timeline {
    // width: 52px;
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;
    .timeline-time {
      font-size: 12px;
      color: var(--el-text-color-placeholder);
      margin-bottom: 8px;
      // font-weight: var(--el-font-weight-primary);
      width: 80px;
      text-align: center;
      // font-family: '微软雅黑';
      margin-top: 18px;
    }
    .timeline-dot {
      width: 11px;
      height: 11px;
      margin-bottom: 6px;
      margin-top: 1px;
      background: var(--el-border-color-light);
      transition: background 0.15s;
      border-radius: 30px;
      &.status-pending {
        background: var(--el-color-primary);
      }
      &.status-agree {
        background: var(--el-color-success);
      }
      &.status-refused {
        background: var(--el-color-danger);
      }
      &.status-returned {
        background: var(--el-color-warning);
      }
      &.status-transfer {
        background: var(--el-color-info);
      }
      &.status-revoked {
        background: var(--el-color-info);
      }
      &.status-initiator {
        background: var(--el-color-info);
      }
    }
    .timeline-line {
      width: 2px;
      flex: 1;
      min-height: 48px;
      background: var(--el-border-color-light);
      margin-top: 2px;
      margin-bottom: 2px;
    }
  }
  .record-card {
    flex: 1;
    background: var(--el-bg-color);
    border-radius: 8px;
    // box-shadow: var(--el-box-shadow-light);
    box-shadow: 0px 0px 14px 4px var(--app-content-bg-color);
    padding: 14px 20px 16px 16px;
    display: flex;
    align-items: center;
    min-height: 60px;
    margin-left: 2px;
    transition: box-shadow var(--el-transition-duration-fast);
    &:hover {
      box-shadow: var(--el-box-shadow);
    }
    .record-card-main {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      flex: 1;
      .record-avatar {
        background: var(--el-color-primary-light-9);
        color: var(--el-color-primary);
        font-size: var(--el-font-size-base);
        border-radius: var(--el-border-radius-base);
      }
      .record-info {
        display: flex;
        flex-direction: column;
        gap: 2px;
        width: 100%;
        .record-nodename {
          font-size: 12px;
          font-weight: normal;
          color: var(--el-color-primary);
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding-bottom: 12px;
        }
        .record-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          // gap: 10px;
          .record-name {
            font-size: 14px;
            font-weight: bold;
            color: var(--el-text-color-primary);
            display: flex;
            align-items: center;
            // gap: 16px;
          }

          .record-dept {
            font-size: 12px;
            font-weight: normal;
            color: var(--el-text-color-secondary);
            margin-left: 6px;
          }
          // .record-status-tag {
          //   font-size: var(--el-font-size-small);
          //   border-radius: var(--el-border-radius-base);
          //   padding: 3px 13px;
          //   font-weight: var(--el-font-weight-primary);
          //   min-width: 44px;
          //   text-align: center;
          //   margin-left: auto;
          // }
        }
        .record-action {
          font-size: 13px;
          color: var(--el-text-color-placeholder);
          // padding-bottom: 10px;
        }
        .record-node {
          font-size: 12px;
          color: var(--el-text-color-secondary);
          .node-type {
            font-size: 12px;
            color: var(--el-text-color-placeholder);
          }
        }
        .record-date {
          font-size: 12px;
          color: var(--el-text-color-placeholder);
        }
        .record-duration {
          font-size: 12px;
          color: var(--el-text-color-placeholder);
        }
        .record-remark {
          // font-size: 12px;
          // color: var(--el-text-color-disabled);
          // margin-top: 2px;

          font-size: 13px;
          color: var(--el-color-info);
          margin: 4px 0px;
          background-color: var(--el-bg-color-page);
          padding: 6px 10px;
          border-radius: 6px;
        }
        .record-operation {
          font-size: 12px;
          color: var(--el-text-color-secondary);
          // margin-top: 2px;
          margin: 4px 0px;
          .operation-tag {
            // font-weight: var(--el-font-weight-primary);
            color: var(--el-color-primary);
            margin-right: 4px;
            display: flex;
            align-items: center;
            gap: 4px;
            &.status-3,
            &.status-4 {
              color: var(--el-color-warning);
            }
            &.status-returned {
              color: var(--el-color-danger);
            }
            &.status-5,
            &.status-6 {
              color: var(--el-color-primary);
            }
          }
          .operation-remark {
            color: var(--el-text-color-secondary);
          }
        }
      }
    }
  }
}
</style>
