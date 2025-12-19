<template>
  <div class="workflow-approval-detail" ref="approvalDetailRef">
    <ElSkeleton :loading="isFormLoading" animated>
      <template #default>
        <div class="approval-header">
          <div class="header-title">
            <div class="instance-title">
              {{ workflowDetail?.Instance?.Title }}
              <ElTag
                :type="getInstanceStatusType(workflowDetail?.Instance?.Status || 0)"
                round
                effect="dark"
              >
                {{ getInstanceStatusText(workflowDetail?.Instance?.Status || 0) }}
              </ElTag>

              <span v-if="workflowDetail?.Instance?.CcId" class="cc-tip">
                <Icon icon="vi-tdesign:link-1" />
                抄送至我
              </span>
            </div>
            <div class="instance-no">审批编号：{{ workflowDetail?.Instance?.InstanceNo }}</div>
            <div class="instance-company">
              <span class="flex items-center gap-1">
                发起人：
                <ElAvatar :size="18" :src="defaultAvatar" />
                {{ workflowDetail?.Instance?.InitiatorName }}
              </span>
              <span>发起部门：{{ workflowDetail?.Instance?.InitiatorDept }} </span>
              <span>发起时间：{{ formatToDateTime(workflowDetail?.Instance?.CreateTime) }} </span>
            </div>
          </div>
          <div class="header-actions">
            <BaseButton circle @click="LoadWorkflowApprovalInfo" v-loading="isFormLoading">
              <Icon icon="vi-ep:refresh" />
            </BaseButton>
            <BaseButton circle @click="exportInstanceData" v-loading="exportLoading">
              <Icon icon="vi-ant-design:cloud-download-outlined" />
            </BaseButton>
            <BaseButton circle @click="printDetail">
              <Icon
                icon="vi-ant-design:printer-outlined"
                class="cursor-pointer"
                hover-color="var(--el-color-primary)"
              />
            </BaseButton>
            <BaseButton circle @click="copyInstanceNo">
              <Icon
                icon="vi-ant-design:copy-outlined"
                class="cursor-pointer"
                hover-color="var(--el-color-primary)"
              />
            </BaseButton>
          </div>
        </div>
      </template>
    </ElSkeleton>
    <div class="approval-main" v-loading="isFormLoading">
      <div class="approval-form">
        <div class="form-section-title">
          <FormTitle
            :label="formCanEdit ? '表单信息' : '摘要信息'"
            tips="用户提交表单/信息摘要，点击右侧按钮切换查看"
          />
          <BaseButton type="text" round size="small" @click="toggleFormEdit">
            <template v-if="formCanEdit">
              <Icon icon="vi-ant-design:eye-invisible-twotone" />
              <span>切换至摘要信息</span>
            </template>
            <template v-else>
              <Icon icon="vi-ant-design:eye-twotone" />
              <span>切换至原始表单</span>
            </template>
          </BaseButton>
        </div>
        <ElScrollbar :height="scrollHeight">
          <div class="form-fields" v-show="!formCanEdit">
            <div
              class="form-field-row"
              v-for="value in advancedTextParser(workflowDetail?.Instance?.Summary)"
              :key="value.name"
            >
              <span class="form-field-label">{{ value.title }}</span>
              <span class="form-field-value">{{ value.value }}</span>
            </div>
          </div>
          <div v-show="formCanEdit && workflowDetail?.DesignForm">
            <FormCreate
              :disabled="!canEditFormFiled"
              :rule="formRules"
              :option="formOptions"
              v-model:api="formCreateApi"
            />
          </div>
        </ElScrollbar>
      </div>
      <div class="approval-progress">
        <div class="form-section-title">
          <FormTitle
            :label="schemeIsSimple ? '审批进度' : '流转详情'"
            tips="当前流转节点，具体审批人，剩余节点"
            class="pb-2 approval-progress-title"
          />
          <BaseButton type="text" round size="small" @click="toggleSchemeSimple">
            <template v-if="schemeIsSimple">
              <Icon icon="vi-ant-design:eye-invisible-twotone" />
              <span>切换至完整流程</span>
            </template>
            <template v-else>
              <Icon icon="vi-ant-design:eye-twotone" />
              <span>切换至审批记录</span>
            </template>
          </BaseButton>
        </div>
        <ElScrollbar :height="scrollHeight">
          <OperationRecords v-if="schemeIsSimple" :workflowDetail="workflowDetail" />
          <InstanceProgressTree v-else :workflowDetail="workflowDetail" />
        </ElScrollbar>
      </div>
    </div>
    <DesignForm v-show="false" />
    <Dialog v-model="approvalDialog.visible" :title="approvalDialog.title" width="700px">
      <ElForm :model="approvalForm" label-position="top">
        <ElFormItem v-if="approvalDialog.type === 'return'" label="退回节点">
          <ElSelect v-model="approvalForm.TargetNodeId" placeholder="请选择退回节点">
            <ElOption
              v-for="node in getStepsBeforeNodeId(workflowDetail?.Instance?.CurrentNodeId)"
              :key="node.id"
              :label="node.name"
              :value="node.id || ''"
            >
              {{ node.name }}
              <span
                v-if="node.memberList?.length > 0"
                style="
                  color: var(--el-text-color-placeholder);
                  font-size: 12px;
                  font-weight: normal;
                "
              >
                ({{ node.memberList?.map((member) => member.label).join(', ') }})
              </span>
            </ElOption>
          </ElSelect>
        </ElFormItem>
        <ElFormItem v-if="approvalDialog.type === 'transfer'" label="转交人员">
          <AdvanceSelect
            v-model="approvalForm.ToUserId"
            :fetchApi="getUserListApi"
            labelField="DisplayName"
            valueField="Id"
            searchField="DisplayName"
            :pageSize="50"
            :multiple="false"
            :is-scroll-load="true"
            :optionSlot="optionSlotRender"
            @change="onTransferUserChange"
          />
        </ElFormItem>
        <ElFormItem :label="approvalDialog.type == 'cancel' ? '撤销原因' : '审批意见'">
          <ElInput
            v-model="approvalForm.Remark"
            type="textarea"
            :rows="4"
            placeholder="请输入内容（可选）"
            maxlength="500"
            show-word-limit
          />
          <div class="reply-panel" v-if="approvalDialog.type != 'cancel'">
            <div class="reply-title">推荐回复：</div>
            <div class="reply-content">
              <ElCheckTag
                type="primary"
                v-for="value in replyText"
                :key="value"
                @click="onReplyTextClick(value)"
              >
                {{ value }}
              </ElCheckTag>
              <!-- <ElCheckTag @click="onReplyTextClick('收到')""收到</ElCheckTag> -->
            </div>
          </div>
        </ElFormItem>
        <!-- <ElDivider /> -->
        <!-- <FilePreviewList :files="files" @download="onDownload" @delete="onDelete" /> -->
        <div class="w-full h-[1px] bg-[var(--el-border-color)] mb-3"></div>
        <ElFormItem v-if="approvalDialog.type != 'cancel'">
          <ElUpload
            v-model:file-list="fileList"
            :autoUpload="false"
            ref="uploadFileRef"
            :on-preview="handlePreview"
            :on-remove="handleRemove"
            :on-change="uploadChange"
            class="w-full"
          >
            <BaseButton type="primary" round>
              <Icon icon="vi-tdesign:link-1" />
              <span>上传附件</span>
            </BaseButton>

            <template #file="{ file }">
              <FilePreviewItem :el-file="file" show-down-load show-delete @delete="onDelete" />
            </template>
          </ElUpload>
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="() => (approvalDialog.visible = false)">取消</ElButton>
        <ElButton type="primary" :loading="approvalLoading" @click="confirmApproval">
          确认{{ approvalDialog.title }}
        </ElButton>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="tsx">
import { ref, computed, onMounted, watch, onUnmounted } from 'vue'
import { ElMessage, ElMessageBox, UploadFile, UploadProps, UploadUserFile } from 'element-plus'
import FormCreate from '@form-create/element-ui'
import {
  getWorkflowDetailApi,
  agreeWorkflowApi,
  refuseWorkflowApi,
  transferWorkflowApi,
  cancelWorkflowApi,
  returnWorkflowApi,
  exportSchemeFormData,
  deleteWorkflowInstanceApi
} from '@/api/workflow/workflowInstance'
import type { WorkflowInstanceDetail } from '@/api/workflow/workflowInstance/types'
import DesignForm from '../../schemeDesign/designForm.vue'
import FormTitle from '@/components/FormTitle/src/FormTitle.vue'
import { getUserListApi } from '@/api/base/user'
import { formatToDateTime } from '@/utils/dateUtil'
import defaultAvatar from '@/assets/imgs/avatar.png'
import { advancedTextParser } from '@/utils'
import { useI18n } from '@/hooks/web/useI18n'
import InstanceProgressTree from './instanceProgressTree.vue'
import { AdvanceSelect } from '@/components/AdvanceSelect'
import { ResultCode } from '@/constants'
import { useClipboard } from '@/hooks/web/useClipboard'
import Print from '@/utils/print'
import { getInstanceStatusText, getInstanceStatusType } from '../utils/workflowHelper'
import { exportBlobToExcel } from '@/utils/export'
import OperationRecords from '../card/OperationRecords.vue'
import { useRoute, useRouter } from 'vue-router'
import { fileStorageUpload, getFileUrl } from '@/api/common'
import { FilePreviewItem, FilePreviewList } from '@/components/FilePreview'
import { FileStorageInfo } from '@/api/common/type'
const { t } = useI18n()
const route = useRoute()
const router = useRouter()
// 用户信息
import { useUserStore } from '@/store/modules/user'
const userStore = useUserStore()
// ================== 用户数据 ==================
const userInfo = computed(() => userStore.getUserInfo || {})

const approvalDetailRef = ref()
const props = defineProps({
  instanceId: { type: String, required: true },
  scrollHeight: { type: String, default: '80vh' }
})
const emit = defineEmits(['submitSuccess', 'close', 'reflash'])

const scrollHeight = computed(() => `calc(${props.scrollHeight} - 200px)`)
const workflowDetail = ref<WorkflowInstanceDetail>()
const formCreateApi = ref()
const formRules = ref<any[]>([])
const formOptions = ref<any>({})
const isFormLoading = ref(true)

const LoadWorkflowApprovalInfo = async () => {
  isFormLoading.value = true
  try {
    const { Item } = await getWorkflowDetailApi(props.instanceId)
    workflowDetail.value = Item
    if (Item.DesignForm) {
      formRules.value = JSON.parse(Item.DesignForm.Rules || '[]')
      formOptions.value = JSON.parse(Item.DesignForm.Options || '{}')
    }
    if (Item.Instance?.FormData) {
      formCreateApi.value?.setValue(JSON.parse(Item.Instance.FormData || '{}'))
    }

    // 设置表单权限
    window.setTimeout(() => {
      setApprovalFormRule()
    }, 100)
  } catch (error) {
    ElMessage.error('加载流程详情失败')
  } finally {
    isFormLoading.value = false
  }
}

const canEditFormFiled = ref(false) //能编辑的表单数据字段
const needUpdateFiled = ref<any>([]) //可以变更的字段列表
// 设置当前审批人对应的表单权限
const setApprovalFormRule = async () => {
  canEditFormFiled.value = false // 目前无权限编辑
  needUpdateFiled.value = [] // 先清空，防止意外。。
  // 查看自己是否是当前审批人
  const currentStep = workflowDetail.value?.NodeInstances?.find(
    (step) => step.IsCurrent == 1 && step.Assignee == userInfo.value.Id
  )
  if (!currentStep) return
  const formPerms = JSON.parse(currentStep.FormPerms || '{}')
  console.log(formPerms)
  if (formPerms && formPerms.length > 0) {
    // 进行表单控制
    formPerms?.forEach((itemPerm) => {
      if (itemPerm.perm == 'R') {
        console.log(itemPerm)
        //只读
        formCreateApi.value?.disabled(true, itemPerm.field)
      } else if (itemPerm.perm == 'H') {
        //隐藏
        // formCreateApi.value?.display(false, itemPerm.field)
        formCreateApi.value?.hidden(true, itemPerm.field)
      } else if (itemPerm.perm == 'E') {
        canEditFormFiled.value = true // 提交数据
        needUpdateFiled.value.push(itemPerm)
        //编辑
        formCreateApi.value?.disabled(false, itemPerm.field)
      } else {
        // 默认禁用
        formCreateApi.value?.disabled(true, itemPerm.field)
      }
    })
  }
}

const optionSlotRender = (item: any) => (
  <span>
    {item.DisplayName}
    <span style="color:var(--el-text-color-placeholder);font-size:12px;">
      （{item.DeptName || '-'} / {item.PostName || '-'}）
    </span>
  </span>
)
// 获取节点
const getStepsBeforeNodeId = (targetNodeId) => {
  const steps = workflowDetail.value?.InstanceProcessSteps || []
  if (!targetNodeId) return steps
  const targetIndex = steps.findIndex((step) => step.id === targetNodeId)
  return targetIndex === -1 ? steps : steps.slice(0, targetIndex)
}

// 导出
const exportLoading = ref(false)
const exportInstanceData = async () => {
  exportLoading.value = true
  try {
    const exportRes = await exportSchemeFormData({
      Id: props.instanceId,
      SchemeId: workflowDetail?.value?.Instance?.SchemeId
    })
    if (exportRes.Status === ResultCode.SUCCESS) {
      exportBlobToExcel(exportRes.Item?.data, workflowDetail?.value?.Instance?.Title)
      ElMessage.success('导出成功')
    }
  } catch {
    ElMessage.error('导出失败')
  } finally {
    exportLoading.value = false
  }
}

// 监听 instanceId
watch(
  () => props.instanceId,
  async (newVal) => {
    if (newVal) await LoadWorkflowApprovalInfo()
    emit('reflash')
  },
  { immediate: true }
)

// 打印
const printDetail = () => {
  new Print(approvalDetailRef.value)
}
// 复制审批编号
const { copy } = useClipboard()
const copyInstanceNo = () => {
  copy(workflowDetail?.value?.Instance?.InstanceNo || '')
  ElMessage.success('审批编号已复制到剪贴板')
}

// 审批弹窗相关
const approvalDialog = ref({ visible: false, title: '', type: '' })
const approvalForm = ref({
  Remark: '',
  FormDataJson: '',
  TargetNodeId: '',
  ToUserId: '',
  ToUserName: ''
})
const approvalLoading = ref(false)

// 推荐回复
const replyText = ref(['合格', '通过', '已核对', '情况属实', '已确认', '已复核', '知悉', '已办理'])
const onReplyTextClick = (text) => {
  approvalForm.value.Remark = approvalForm.value.Remark ? approvalForm.value.Remark + text : text
}

const isNoSubmit = ref(true)
// const submitApproval = (action: string) => {
//   if (canEditFormFiled.value) {
//     formCreateApi.value.validate((valid, fail) => {
//       if (valid === true) {
//         toApprovalAction(action)
//       } else {
//         ElMessage.error('表单验证未通过,请将表单填写完整！')
//       }
//     })
//   } else {
//     toApprovalAction(action)
//   }
// }

const submitApproval = (action: string) => {
  const types = {
    AGREE: { title: '同意', type: 'agree' },
    REFUSE: { title: '拒绝', type: 'refuse' },
    CANCEL: { title: '撤销', type: 'cancel' },
    TRANSFER: { title: '转交', type: 'transfer' },
    RETURN: { title: '退回', type: 'return' }
  }
  const config = types[action]
  if (config) {
    if (action == 'AGREE') {
      if (canEditFormFiled.value) {
        formCreateApi.value.validate((valid, fail) => {
          if (valid === true) {
            approvalDialog.value.visible = true
          } else {
            ElMessage.error('表单验证未通过,请将表单填写完整！')
          }
        })
      } else {
        approvalDialog.value.visible = true
      }
    } else {
      approvalDialog.value.visible = true
    }
    Object.assign(approvalDialog.value, config)
    Object.assign(approvalForm.value, {
      Remark: '',
      TargetNodeId: '',
      ToUserId: '',
      ToUserName: ''
    })
  } else {
    if (action == 'DELETE') {
      // 进行删除操作
      ElMessageBox.confirm('确定删除该流程吗？数据一旦删除将无法恢复！', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(async () => {
          isNoSubmit.value = false
          const result = await deleteWorkflowInstanceApi(props.instanceId)
          if (result?.Status === ResultCode.SUCCESS) {
            ElMessage.success('删除成功')
            approvalDialog.value.visible = false
            // await LoadWorkflowApprovalInfo()
            emit('submitSuccess', approvalDialog.value, result)
          }
        })
        .catch(() => {
          // ElMessage.info('已取消删除')
        })
    } else {
      ElMessage.warning('未知操作')
    }
  }
}

// 获取数据快照，用户更新字段的JSON信息
const getFormDataSnapshot = (formData: any): string => {
  if (!formData || !workflowDetail.value?.Instance?.FormData) {
    return JSON.stringify([])
  }

  try {
    // 解析原始表单数据
    const originalFormData = JSON.parse(workflowDetail.value.Instance.FormData || '{}')
    const changes: Array<{
      field: string
      title: string
      oldValue: any
      newValue: any
    }> = []

    // 遍历需要更新的字段
    needUpdateFiled.value.forEach((fieldPerm: any) => {
      const fieldName = fieldPerm.field
      const fieldTitle = fieldPerm.title || fieldName

      const originalValue = originalFormData[fieldName]
      const newValue = formData[fieldName]

      // 检查值是否发生变化
      if (JSON.stringify(originalValue) !== JSON.stringify(newValue)) {
        changes.push({
          field: fieldName,
          title: fieldTitle,
          oldValue: originalValue,
          newValue: newValue
        })
      }
    })

    return JSON.stringify(changes)
  } catch (error) {
    console.error('解析表单数据失败:', error)
    return JSON.stringify([])
  }
}

const confirmApproval = async () => {
  if (!workflowDetail.value?.Instance?.Id) return
  approvalLoading.value = true
  try {
    const submitFormData = formCreateApi.value.formData()
    // 获取表单数据变更快照
    const formDataSnapshot = getFormDataSnapshot(submitFormData)
    // console.log(canEditFormFiled.value, submitFormData)
    // return
    const requestData = {
      InstanceId: props.instanceId,
      Remark: approvalForm.value.Remark,
      UploadFile: fileList.value.map((file) => file.uid).join(','),
      FormDataJson: canEditFormFiled.value ? JSON.stringify(submitFormData) : '',
      FormDataSnapshot: formDataSnapshot // 添加变更快照
    }
    let result = {} as any
    switch (approvalDialog.value.type) {
      case 'agree':
        result = await agreeWorkflowApi(requestData.InstanceId, requestData)
        break
      case 'refuse':
        result = await refuseWorkflowApi(requestData.InstanceId, requestData)
        break
      case 'return':
        if (!approvalForm.value.TargetNodeId) {
          ElMessage.warning('请选择退回节点')
          return
        }
        result = await returnWorkflowApi(requestData.InstanceId, {
          ...requestData,
          TargetNodeId: approvalForm.value.TargetNodeId
        })
        break
      case 'transfer':
        if (!approvalForm.value.ToUserId) {
          ElMessage.warning('请选择转交人员')
          return
        }
        result = await transferWorkflowApi(requestData.InstanceId, {
          ...requestData,
          ToUserId: approvalForm.value.ToUserId,
          ToUserName: approvalForm.value.ToUserName
        })
        break
      case 'cancel':
        result = await cancelWorkflowApi(requestData.InstanceId, {
          Reason: approvalForm.value.Remark
        })
        break
    }
    if (result?.Status === ResultCode.SUCCESS) {
      isNoSubmit.value = false
      ElMessage.success(`${approvalDialog.value.title}成功`)
      approvalDialog.value.visible = false
      await LoadWorkflowApprovalInfo()
      emit('submitSuccess', approvalDialog.value, result)
    }
  } catch (error) {
    ElMessage.error(`${approvalDialog.value.title}失败`)
    console.error(error)
  } finally {
    approvalLoading.value = false
  }
}
const onTransferUserChange = (item) => {
  approvalForm.value.ToUserName = item.DisplayName
}

const formCanEdit = ref(true)
const schemeIsSimple = ref(false)
const toggleFormEdit = () => {
  formCanEdit.value = !formCanEdit.value
}
const toggleSchemeSimple = () => {
  schemeIsSimple.value = !schemeIsSimple.value
}

// ================== 文件上传 ==================
const fileList = ref<UploadUserFile[]>([])
const isDisabledUpload = ref(false)
const dialogImageUrl = ref('')
const dialogImageVisible = ref(false)

const handleRemove: UploadProps['onRemove'] = (uploadFile, uploadFiles = fileList.value) => {
  // 删除文件
  ElMessage.success(t('common.delSuccess'))
}
const handlePreview: UploadProps['onPreview'] = (uploadFile) => {
  console.log(uploadFile)
}

const uploadDialogVisible = ref(false)
const uploadFileRef = ref()
const uploadChange = (uploadFile: UploadFile) => {
  console.log(uploadFile)
  if (!uploadFile.raw) return
  // 获取图片的访问地址
  const url = URL.createObjectURL(uploadFile.raw)
  fileStorageUpload({
    file: uploadFile?.raw,
    FileName: uploadFile?.name,
    FileTree: 'Workflow/Approval' // 用户审核时上传附件
  }).then((res) => {
    if (res.Status == ResultCode.SUCCESS) {
      fileList.value = fileList.value.slice(0, -1) // 移除最后一个上传的文件
      fileList.value.push({
        size: res.Item?.size,
        name: res.Item?.filename + res.Item.fileextension,
        url: getFileUrl(res.Item?.id),
        uid: res.Item?.id,
        status: 'success'
      })
      ElMessage.success(t('text.UploadSuccessful'))
    }
  })
}

// 父组件接收到子组件的 delete 事件：执行删除逻辑（示例：本地移除）
const onDelete = (item: FileStorageInfo) => {
  // 实际项目中应先调用后端删除接口，成功后再从列表移除
  const idx = fileList.value.findIndex((f) => f.uid?.toString() === item.Id)
  if (idx !== -1) {
    fileList.value.splice(idx, 1)
    ElMessage.success(`已删除：${item.FileName}`)
  } else {
    ElMessage.warning('未找到要删除的文件')
  }
}

defineExpose({
  workflowDetail,
  submitApproval,
  formCreateApi
})

// 去除其他页面进来的弹窗参数
onUnmounted(() => {
  // 清理参数
  const query = { ...route.query }
  if (query.openInstanceId) {
    delete query.openInstanceId
    router.replace({ query })
  } else {
    if (isNoSubmit.value) {
      emit('close')
    }
  }
})
</script>

<style scoped lang="less">
.workflow-approval-detail {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.approval-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--el-border-color-light);
  box-shadow: 0px 2px 8px 2px var(--el-border-color-light);
  .header-title {
    display: flex;
    flex-direction: column;
    gap: 4px;
    .instance-no {
      font-size: 13px;
      color: var(--el-text-color-secondary);
    }
    .instance-title {
      font-size: 18px;
      font-weight: bold;
      display: flex;
      align-items: center;
      gap: 10px;
      padding-bottom: 10px;
      .cc-tip {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 13px;
        // font-weight: normal;
        color: var(--left-menu-bg-active-color);
      }
    }
    .instance-company {
      font-size: 13px;
      color: var(--el-text-color-placeholder);
      display: flex;
      gap: 20px;
    }
  }
  .header-actions {
    display: flex;
    gap: 8px;
  }
}
.approval-main {
  display: flex;
  flex: 1;
  gap: 20px;
  padding-top: 20px;
  .form-section-title {
    margin-bottom: 12px;
    display: flex;
    align-items: center;
  }
  .approval-form {
    flex: 1.2;
    .form-fields {
      display: flex;
      flex-direction: column;
      gap: 12px;
      .form-field-row {
        display: flex;
        flex-direction: column;
        font-size: 13px;
        border-left: 2px solid var(--el-border-color);
        padding-left: 12px;
        .form-field-label {
          color: var(--el-text-color-placeholder);
        }
        .form-field-value {
          font-size: 14px;
          color: var(--el-text-color-primary);
        }
      }
    }
  }
  .approval-progress {
    flex: 1;
    :deep(.approval-progress-title) {
      display: flex;
      align-items: center;
      position: relative;
      left: 15px;
    }
    .progress-section-title {
      font-size: 16px;
      font-weight: bold;
      margin-bottom: 12px;
    }
    .progress-card {
      padding: 18px;
      min-width: 320px;
    }
  }
}
.approval-footer {
  display: flex;
  justify-content: flex-end;
}
.reply-panel {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding-top: 10px;
  .reply-title {
    color: var(--el-text-color-placeholder);
    font-size: 13px;
    cursor: pointer;
    // padding-bottom: 10px;
  }
  .reply-content {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    span {
      font-weight: normal;
    }
  }
}
</style>
