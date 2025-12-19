<template>
  <div class="workflow-detail">
    <!-- 顶部导航 -->
    <div class="header">
      <div class="header-content">
        <div class="left">
          <ElButton icon="vi-tdesign:arrow-left" text @click="goBack">返回</ElButton>
          <h1 class="title">{{ workflowDetail?.Instance?.Title }}</h1>
          <ElTag :type="getStatusType(workflowDetail?.Instance?.Status || 0)" size="large">
            {{ getStatusText(workflowDetail?.Instance?.Status || 0) }}
          </ElTag>
        </div>
        <div class="right">
          <ElButton v-if="canCancel" type="warning" @click="handleCancel">
            <Icon icon="vi-tdesign:close-circle" />
            撤销申请
          </ElButton>
          <ElButton v-if="canTransfer" type="info" @click="handleTransfer">
            <Icon icon="vi-tdesign:share" />
            转交
          </ElButton>
          <ElButton v-if="canReturn" type="warning" @click="handleReturn">
            <Icon icon="vi-tdesign:refresh" />
            退回
          </ElButton>
          <ElButton v-if="canRefuse" type="danger" @click="handleRefuse">
            <Icon icon="vi-tdesign:close-circle" />
            拒绝
          </ElButton>
          <ElButton v-if="canAgree" type="primary" @click="handleAgree">
            <Icon icon="vi-tdesign:check-circle" />
            同意
          </ElButton>
        </div>
      </div>
    </div>

    <div class="main-content">
      <!-- 左侧内容 -->
      <div class="left-content">
        <!-- 申请人信息 -->
        <ElCard shadow="never" class="applicant-card">
          <template #header>
            <div class="card-header">
              <span>申请人信息</span>
            </div>
          </template>
          <div class="applicant-info">
            <ElAvatar :size="60" :src="applicantInfo.avatar" class="avatar">
              {{ applicantInfo.name?.charAt(0) }}
            </ElAvatar>
            <div class="applicant-details">
              <h3 class="name">{{ applicantInfo.name }}</h3>
              <p class="dept">{{ applicantInfo.dept }}</p>
              <p class="position">{{ applicantInfo.position }}</p>
              <p class="contact">
                <Icon icon="vi-tdesign:phone" />
                {{ applicantInfo.phone }}
              </p>
            </div>
          </div>
        </ElCard>

        <!-- 表单信息 -->
        <ElCard shadow="never" class="form-card">
          <template #header>
            <div class="card-header">
              <span>申请信息</span>
            </div>
          </template>
          <div class="form-fields">
            <div v-for="field in formFields" :key="field.name" class="form-field">
              <div class="field-label">{{ field.label }}</div>
              <div class="field-value">{{ field.value }}</div>
            </div>
          </div>
        </ElCard>

        <!-- 附件信息 -->
        <ElCard v-if="attachments.length > 0" shadow="never" class="attachments-card">
          <template #header>
            <div class="card-header">
              <span>附件</span>
            </div>
          </template>
          <div class="attachments-list">
            <div v-for="file in attachments" :key="file.id" class="attachment-item">
              <Icon icon="vi-tdesign:file" class="file-icon" />
              <div class="file-info">
                <div class="file-name">{{ file.name }}</div>
                <div class="file-size">{{ file.size }}</div>
              </div>
              <ElButton type="primary" text @click="downloadFile(file)">下载</ElButton>
            </div>
          </div>
        </ElCard>
      </div>

      <!-- 右侧边栏 -->
      <div class="right-sidebar">
        <!-- 流程信息 -->
        <ElCard shadow="never" class="process-card">
          <template #header>
            <div class="card-header">
              <span>流程信息</span>
            </div>
          </template>
          <div class="process-info">
            <div class="info-item">
              <div class="info-label">流程编号</div>
              <div class="info-value">{{ workflowDetail?.Instance?.InstanceNo }}</div>
            </div>
            <div class="info-item">
              <div class="info-label">发起时间</div>
              <div class="info-value">{{ formatToDate(workflowDetail?.Instance?.StartTime) }}</div>
            </div>
            <div class="info-item">
              <div class="info-label">当前节点</div>
              <div class="info-value">{{ workflowDetail?.Instance?.CurrentNodeName }}</div>
            </div>
            <div class="info-item">
              <div class="info-label">当前处理人</div>
              <div class="info-value">{{ workflowDetail?.Instance?.CurrentAssignee }}</div>
            </div>
          </div>
        </ElCard>

        <!-- 审批流程 -->
        <ElCard shadow="never" class="approval-flow-card">
          <template #header>
            <div class="card-header">
              <span>审批流程</span>
            </div>
          </template>
          <ElTimeline>
            <ElTimelineItem
              v-for="node in workflowDetail?.NodeInstances"
              :key="node.Id"
              :timestamp="formatToDate(node.StartTime)"
              :type="getNodeTimelineType(node)"
              :icon="getNodeIcon(node)"
            >
              <div class="timeline-content">
                <div class="node-name">{{ node.NodeName }}</div>
                <div class="node-assignee">{{ node.AssigneeName }}</div>
                <div v-if="node.Status !== 0" class="node-action">
                  <ElTag :type="getActionType(node.Action || '')" size="small">
                    {{ getActionText(node.Action || '') }}
                  </ElTag>
                  <span class="action-time">{{ formatToDate(node.EndTime) }}</span>
                </div>
                <div v-if="node.ActionRemark" class="node-remark">
                  {{ node.ActionRemark }}
                </div>
              </div>
            </ElTimelineItem>
          </ElTimeline>
        </ElCard>

        <!-- 审批操作记录 -->
        <ElCard shadow="never" class="approval-records-card">
          <template #header>
            <div class="card-header">
              <span>审批记录</span>
            </div>
          </template>
          <div class="approval-records">
            <div v-if="workflowDetail?.ApprovalRecords?.length === 0" class="empty-state">
              <Icon icon="vi-tdesign:file-unknown" />
              <p>暂无审批记录</p>
            </div>
            <div
              v-else
              v-for="record in workflowDetail?.ApprovalRecords"
              :key="record.Id"
              class="record-item"
            >
              <ElAvatar :size="32" class="record-avatar">
                {{ getUserAvatarText(record.ApproverName) }}
              </ElAvatar>
              <div class="record-content">
                <div class="record-header">
                  <span class="record-user">{{ record.ApproverName }}</span>
                  <ElTag :type="getActionType(record.Action || '')" size="small">
                    {{ getActionText(record.Action || '') }}
                  </ElTag>
                </div>
                <div class="record-time">{{ formatToDate(record.CreateTime) }}</div>
                <div v-if="record.Remark" class="record-remark">{{ record.Remark }}</div>
              </div>
            </div>
          </div>
        </ElCard>
      </div>
    </div>

    <!-- 审批操作弹窗 -->
    <Dialog v-model="approvalDialog.visible" :title="approvalDialog.title" width="500px">
      <ElForm :model="approvalForm" label-width="80px">
        <ElFormItem label="审批意见">
          <ElInput
            v-model="approvalForm.remark"
            type="textarea"
            :rows="4"
            placeholder="请输入审批意见（可选）"
            maxlength="500"
            show-word-limit
          />
        </ElFormItem>
        <ElFormItem v-if="approvalDialog.type === 'return'" label="退回节点">
          <ElSelect v-model="approvalForm.returnNodeId" placeholder="请选择退回节点">
            <ElOption
              v-for="node in returnableNodes"
              :key="node.Id"
              :label="node.NodeName"
              :value="node.NodeId || ''"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem v-if="approvalDialog.type === 'transfer'" label="转交人员">
          <!-- <UserSelect v-model="approvalForm.transferUserId" /> -->
          <memberSelectDialog ref="memberSelectRef" />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="approvalDialog.visible = false">取消</ElButton>
        <ElButton type="primary" :loading="approvalLoading" @click="confirmApproval">
          确认{{ approvalDialog.title }}
        </ElButton>
      </template>
    </Dialog>

    <!-- 撤销申请弹窗 -->
    <Dialog v-model="cancelDialog.visible" title="撤销申请" width="400px">
      <ElForm :model="cancelForm" label-width="80px">
        <ElFormItem label="撤销原因">
          <ElInput
            v-model="cancelForm.reason"
            type="textarea"
            :rows="3"
            placeholder="请输入撤销原因"
            maxlength="200"
            show-word-limit
          />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="cancelDialog.visible = false">取消</ElButton>
        <ElButton type="warning" :loading="cancelLoading" @click="confirmCancel">
          确认撤销
        </ElButton>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="tsx">
// ================== 导入 ==================
import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ElCard,
  ElAvatar,
  ElTag,
  ElButton,
  ElMessage,
  ElTimeline,
  ElTimelineItem,
  ElForm,
  ElFormItem,
  ElInput,
  ElSelect,
  ElOption
} from 'element-plus'
import { Dialog } from '@/components/Dialog'
// import UserSelect from '@/components/UserSelect/index.vue'
import memberSelectDialog from '@/views/base/user/components/memberSelectDialog.vue'

// 接口
import {
  getWorkflowDetailApi,
  agreeWorkflowApi,
  refuseWorkflowApi,
  returnWorkflowApi,
  transferWorkflowApi,
  cancelWorkflowApi
} from '@/api/workflow/workflowInstance'
import type { WorkflowInstanceDetail } from '@/api/workflow/workflowInstance/types'

// 工具相关
import { useI18n } from '@/hooks/web/useI18n'
import { formatToDate } from '@/utils/dateUtil'
import { ResultCode } from '@/constants'
import { WorkflowNodeInstanceInfo } from '@/api/workflow/workflowNodeInstance/types'
import { getUserAvatarText } from '@/utils'
import { string } from 'vue-types'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()

const props = defineProps({
  instanceId: {
    type: String,
    default: () => ''
  }
})
// ================== 数据定义 ==================
const workflowDetail = ref<WorkflowInstanceDetail>()
const loading = ref(false)

// 申请人信息
const applicantInfo = reactive({
  name: '张三',
  dept: '技术部',
  position: '开发工程师',
  phone: '138****1234',
  avatar: ''
})

// 表单字段
const formFields = ref([
  { label: '申请公司', name: 'company', value: '广州凌开家居有限公司' },
  { label: '用印文件', name: 'file', value: '合作协议.pdf' },
  { label: '加盖印章', name: 'seal', value: '公章' },
  { label: '文件份数', name: 'copies', value: '2份' },
  { label: '使用日期', name: 'useDate', value: '2024-01-15' },
  { label: '申请用途', name: 'purpose', value: '与合作方签订合作协议' },
  { label: '备注', name: 'remark', value: '无' }
])

// 附件
const attachments = ref([
  { id: '1', name: '合作协议草案.pdf', size: '2.3MB' },
  { id: '2', name: '公司资质证明.jpg', size: '1.5MB' }
])

// 审批操作相关
const approvalDialog = reactive({
  visible: false,
  title: '',
  type: '' // 'agree', 'refuse', 'return', 'transfer'
})

const approvalForm = reactive({
  remark: '',
  returnNodeId: '',
  transferUserId: ''
})

const approvalLoading = ref(false)

// 撤销相关
const cancelDialog = reactive({
  visible: false
})

const cancelForm = reactive({
  reason: ''
})

const cancelLoading = ref(false)

// 可退回的节点
const returnableNodes = ref<WorkflowNodeInstanceInfo[]>([])

// ================== 计算属性 ==================
const canAgree = computed(() => {
  return workflowDetail.value?.AvailableActions?.includes('AGREE')
})

const canRefuse = computed(() => {
  return workflowDetail.value?.AvailableActions?.includes('REFUSE')
})

const canReturn = computed(() => {
  return workflowDetail.value?.AvailableActions?.includes('RETURN')
})

const canTransfer = computed(() => {
  return workflowDetail.value?.AvailableActions?.includes('TRANSFER')
})

const canCancel = computed(() => {
  return workflowDetail.value?.AvailableActions?.includes('CANCEL')
})

// ================== 生命周期 ==================
onMounted(() => {
  loadWorkflowDetail()
})

// ================== 数据加载 ==================
const loadWorkflowDetail = async () => {
  const instanceId = props.instanceId
  if (!instanceId) return

  loading.value = true
  try {
    const { Item } = await getWorkflowDetailApi(instanceId)
    workflowDetail.value = Item

    // 设置可退回节点（已处理的审批节点）
    if (Item.NodeInstances) {
      returnableNodes.value = Item.NodeInstances.filter(
        (node) =>
          (node.NodeType === 'APPROVAL' || node.NodeType === 'TRANSACTOR') && node.Status === 1
      )
    }
  } catch (error) {
    ElMessage.error('加载流程详情失败')
    console.error(error)
  } finally {
    loading.value = false
  }
}

// ================== 页面操作 ==================
const goBack = () => {
  router.back()
}

// ================== 审批操作 ==================
const handleAgree = () => {
  approvalDialog.title = '同意'
  approvalDialog.type = 'agree'
  approvalForm.remark = ''
  approvalDialog.visible = true
}

const handleRefuse = () => {
  approvalDialog.title = '拒绝'
  approvalDialog.type = 'refuse'
  approvalForm.remark = ''
  approvalDialog.visible = true
}

const handleReturn = () => {
  approvalDialog.title = '退回'
  approvalDialog.type = 'return'
  approvalForm.remark = ''
  approvalForm.returnNodeId = returnableNodes.value[0]?.NodeId || ''
  approvalDialog.visible = true
}

const handleTransfer = () => {
  approvalDialog.title = '转交'
  approvalDialog.type = 'transfer'
  approvalForm.remark = ''
  approvalForm.transferUserId = ''
  approvalDialog.visible = true
}

const handleCancel = () => {
  cancelForm.reason = ''
  cancelDialog.visible = true
}

const confirmApproval = async () => {
  if (!workflowDetail.value?.Instance?.Id) return

  approvalLoading.value = true
  try {
    const requestData = {
      InstanceId: workflowDetail.value.Instance.Id,
      Remark: approvalForm.remark
    }

    let result = {} as ResponseStruct
    switch (approvalDialog.type) {
      case 'agree':
        result = await agreeWorkflowApi(requestData.InstanceId, requestData)
        break
      case 'refuse':
        result = await refuseWorkflowApi(requestData.InstanceId, requestData)
        break
      case 'return':
        if (!approvalForm.returnNodeId) {
          ElMessage.warning('请选择退回节点')
          return
        }
        result = await returnWorkflowApi(requestData.InstanceId, {
          ...requestData,
          TargetNodeId: approvalForm.returnNodeId
        })
        break
      case 'transfer':
        if (!approvalForm.transferUserId) {
          ElMessage.warning('请选择转交人员')
          return
        }
        result = await transferWorkflowApi(requestData.InstanceId, {
          ...requestData,
          ToUserId: approvalForm.transferUserId
        })
        break
    }

    if (result?.Status === ResultCode.SUCCESS) {
      ElMessage.success(`${approvalDialog.title}成功`)
      approvalDialog.visible = false
      loadWorkflowDetail() // 重新加载数据
    }
  } catch (error) {
    ElMessage.error(`${approvalDialog.title}失败`)
    console.error(error)
  } finally {
    approvalLoading.value = false
  }
}

const confirmCancel = async () => {
  if (!workflowDetail.value?.Instance?.Id) return

  cancelLoading.value = true
  try {
    const result = await cancelWorkflowApi(workflowDetail.value.Instance.Id, {
      Reason: cancelForm.reason
    })

    if (result) {
      ElMessage.success('撤销成功')
      cancelDialog.visible = false
      loadWorkflowDetail() // 重新加载数据
    }
  } catch (error) {
    ElMessage.error('撤销失败')
    console.error(error)
  } finally {
    cancelLoading.value = false
  }
}

// ================== 工具函数 ==================
const getStatusType = (status: number) => {
  const typeMap: { [key: number]: any } = {
    0: 'warning',
    1: 'primary',
    2: 'success',
    3: 'info',
    4: 'danger'
  }
  return typeMap[status] || 'info'
}

const getStatusText = (status: number) => {
  const textMap: { [key: number]: string } = {
    0: '草稿',
    1: '审批中',
    2: '已完成',
    3: '已撤销',
    4: '已退回'
  }
  return textMap[status] || '未知'
}

const getActionType = (action: string) => {
  const typeMap: { [key: string]: any } = {
    AGREE: 'success',
    REFUSE: 'danger',
    RETURN: 'warning',
    TRANSFER: 'info',
    CANCEL: 'info'
  }
  return typeMap[action] || 'info'
}

const getActionText = (action: string) => {
  const textMap: { [key: string]: string } = {
    AGREE: '同意',
    REFUSE: '拒绝',
    RETURN: '退回',
    TRANSFER: '转交',
    CANCEL: '撤销'
  }
  return textMap[action] || action
}

const getNodeTimelineType = (node: WorkflowNodeInstanceInfo) => {
  if (node.Status === 1) return 'success'
  if (node.Status === 0 && node.IsCurrent === 1) return 'primary'
  return 'info'
}

const getNodeIcon = (node: WorkflowNodeInstanceInfo) => {
  if (node.Status === 1) return 'vi-tdesign:check-circle'
  if (node.Status === 0 && node.IsCurrent === 1) return 'vi-tdesign:time'
  return 'vi-tdesign:minus-circle'
}

const downloadFile = (file: any) => {
  // 文件下载逻辑
  console.log('下载文件:', file)
}
</script>

<style lang="less" scoped>
.workflow-detail {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f6f7;

  .header {
    background: #fff;
    border-bottom: 1px solid #eaeaea;
    padding: 0 24px;

    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 64px;

      .left {
        display: flex;
        align-items: center;
        gap: 16px;

        .title {
          margin: 0;
          font-size: 18px;
          font-weight: 600;
          color: #1f2329;
        }
      }

      .right {
        display: flex;
        gap: 8px;
      }
    }
  }

  .main-content {
    flex: 1;
    display: grid;
    grid-template-columns: 1fr 400px;
    gap: 16px;
    padding: 16px;
    overflow: auto;

    @media (max-width: 1200px) {
      grid-template-columns: 1fr;
    }
  }

  // 左侧内容样式
  .left-content {
    display: flex;
    flex-direction: column;
    gap: 16px;

    .applicant-card {
      .applicant-info {
        display: flex;
        align-items: center;
        gap: 16px;

        .avatar {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }

        .applicant-details {
          .name {
            margin: 0 0 4px 0;
            font-size: 16px;
            font-weight: 600;
            color: #1f2329;
          }

          .dept,
          .position,
          .contact {
            margin: 0 0 4px 0;
            color: #646a73;
            font-size: 14px;

            i {
              margin-right: 4px;
            }
          }
        }
      }
    }

    .form-card {
      .form-fields {
        .form-field {
          display: flex;
          padding: 12px 0;
          border-bottom: 1px solid #f0f0f0;

          &:last-child {
            border-bottom: none;
          }

          .field-label {
            width: 100px;
            font-size: 14px;
            color: #646a73;
            flex-shrink: 0;
          }

          .field-value {
            flex: 1;
            font-size: 14px;
            color: #1f2329;
            font-weight: 500;
          }
        }
      }
    }

    .attachments-card {
      .attachments-list {
        .attachment-item {
          display: flex;
          align-items: center;
          padding: 12px 0;
          border-bottom: 1px solid #f0f0f0;

          &:last-child {
            border-bottom: none;
          }

          .file-icon {
            font-size: 20px;
            color: #409eff;
            margin-right: 12px;
          }

          .file-info {
            flex: 1;

            .file-name {
              font-size: 14px;
              color: #1f2329;
              margin-bottom: 2px;
            }

            .file-size {
              font-size: 12px;
              color: #909399;
            }
          }
        }
      }
    }
  }

  // 右侧边栏样式
  .right-sidebar {
    display: flex;
    flex-direction: column;
    gap: 16px;

    .process-card {
      .process-info {
        .info-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px 0;
          border-bottom: 1px solid #f0f0f0;

          &:last-child {
            border-bottom: none;
          }

          .info-label {
            font-size: 14px;
            color: #646a73;
          }

          .info-value {
            font-size: 14px;
            color: #1f2329;
            font-weight: 500;
          }
        }
      }
    }

    .approval-flow-card {
      :deep(.el-timeline) {
        padding-left: 8px;
      }

      .timeline-content {
        .node-name {
          font-size: 14px;
          font-weight: 500;
          color: #1f2329;
          margin-bottom: 4px;
        }

        .node-assignee {
          font-size: 12px;
          color: #646a73;
          margin-bottom: 4px;
        }

        .node-action {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 4px;

          .action-time {
            font-size: 12px;
            color: #909399;
          }
        }

        .node-remark {
          font-size: 12px;
          color: #646a73;
          background: #f8f9fa;
          padding: 4px 8px;
          border-radius: 4px;
          margin-top: 4px;
        }
      }
    }

    .approval-records-card {
      .approval-records {
        .empty-state {
          text-align: center;
          padding: 20px;
          color: #909399;

          i {
            font-size: 32px;
            margin-bottom: 8px;
            opacity: 0.5;
          }

          p {
            margin: 0;
            font-size: 14px;
          }
        }

        .record-item {
          display: flex;
          align-items: flex-start;
          padding: 12px 0;
          border-bottom: 1px solid #f0f0f0;

          &:last-child {
            border-bottom: none;
          }

          .record-avatar {
            margin-right: 12px;
            flex-shrink: 0;
          }

          .record-content {
            flex: 1;

            .record-header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 4px;

              .record-user {
                font-size: 14px;
                font-weight: 500;
                color: #1f2329;
              }
            }

            .record-time {
              font-size: 12px;
              color: #909399;
              margin-bottom: 4px;
            }

            .record-remark {
              font-size: 13px;
              color: #646a73;
              background: #f8f9fa;
              padding: 6px 8px;
              border-radius: 4px;
            }
          }
        }
      }
    }
  }
}
</style>
