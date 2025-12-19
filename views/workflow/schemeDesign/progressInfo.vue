<template>
  <div class="flow-detail-layout">
    <ElSplitter direction="horizontal">
      <!-- 左侧表单区 -->
      <div class="flow-form-panel">
        <FormTitle class="flow-title" :label="t('text.FormInfo')" :tips="t('text.FormInfoTips')" />
        <ElScrollbar :height="scrollHeight">
          <ElSkeleton :loading="isFormLoading" animated>
            <template #default>
              <FormCreate
                v-model:api="formCreateApi"
                :rule="formCreateOptions.rule"
                :option="formCreateOptions.option"
                v-model="formData"
              />
            </template>
          </ElSkeleton>
        </ElScrollbar>
      </div>
      <div class="flow-process-panel">
        <FormTitle
          class="flow-title"
          :label="t('text.ProcessInfo')"
          :tips="t('text.ProcessInfoTips')"
        >
          <!-- <template #content> #存在上级主管时，已当前用户获取查看 </template> -->
        </FormTitle>

        <ElScrollbar :height="scrollHeight">
          <!-- <ElAlert title="#存在上级主管时，已当前用户获取查看" type="primary" show-icon /> -->
          <ElSkeleton :loading="isLoading" animated>
            <template #template>
              <div style="margin-bottom: 30px" v-for="value in 2" :key="value">
                <ElSkeletonItem
                  variant="text"
                  style="width: 90%; height: 20px; margin-bottom: 10px"
                />
                <ElSkeletonItem
                  variant="text"
                  style="width: 20%; height: 20px; margin-bottom: 10px"
                />
                <div>
                  <ElSkeletonItem
                    variant="circle"
                    style="width: 30px; height: 30px; margin-bottom: 10px"
                  />
                </div>
              </div>
            </template>
            <template #default>
              <ElSteps :active="currentStep" finish-status="finish" direction="vertical">
                <ElStep v-for="(step, index) in processStep" :key="index" :title="step.name">
                  <template #icon>
                    <Icon icon="vi-ant-design:compass-filled" />
                  </template>
                  <template #title>
                    <span class="text-14px">{{ step.name }}</span>
                  </template>
                  <template #description>
                    <div class="step-description">
                      <div class="text-12px" v-if="step.type == 'ROOT'">
                        <span>
                          <div
                            v-if="step.memberList && step.memberList?.length > 0"
                            class="flex member-avatar-list"
                          >
                            <div
                              v-for="member in step.memberList"
                              :key="member.id"
                              class="member-avatar-item"
                            >
                              <!-- <ElTag :key="member.id" class="mt-2 mr-2">
                                {{ member.label }}
                              </ElTag> -->
                              <!-- <ElImage
                                class="user-node-avatar"
                                :src="getNodeUserAvatar(member.userAvatar, member.userSex)"
                              /> -->
                              <UserAvatar
                                :data="{
                                  avatar: member.avatar,
                                  name: member.label,
                                  sex: member.sex
                                }"
                              />
                              <div class="member-name">
                                <ElTooltip :content="member.label">
                                  {{ member.label }}
                                </ElTooltip>
                              </div>
                            </div>
                          </div>
                          <div v-else>所有人</div>
                        </span>
                      </div>
                      <div v-else>
                        <div> {{ step.memberList?.length }} 人审批 </div>
                        <div
                          class="flex member-avatar-list"
                          v-if="step.memberList && step.memberList?.length > 0"
                        >
                          <!-- <div v-for="member in step.memberList" :key="member.id">
                          <ElTag :key="member.id" class="mt-2 mr-2">
                            {{ member.label }}
                          </ElTag>
                        </div> -->
                          <div
                            v-for="member in step.memberList"
                            :key="member.id"
                            class="member-avatar-item cursor-pointer"
                          >
                            <!-- <div class="member-avatar">
                              {{ member.label.slice(-2) }}
                            </div> -->
                            <!-- <ElImage
                              class="user-node-avatar"
                              :src="getNodeUserAvatar(member.avatar, member.sex)"
                            /> -->
                            <UserAvatar
                              :data="{ avatar: member.avatar, name: member.label, sex: member.sex }"
                            />
                            <div class="member-name">
                              <!-- <ElTooltip :content="member.label">
                                {{ member.label }}
                              </ElTooltip> -->
                              {{ member.label }}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </template>
                </ElStep>
              </ElSteps>
            </template>
          </ElSkeleton>
        </ElScrollbar>
      </div>
    </ElSplitter>
  </div>
</template>

<script setup lang="tsx">
import { ref, computed, onMounted, watch, unref } from 'vue'
import FormCreate from '@form-create/element-ui'

import {
  ElTabs,
  ElTabPane,
  ElTag,
  ElMessage,
  ElMain,
  ElSkeleton,
  ElSkeletonItem,
  ElAlert,
  ElMessageBox
} from 'element-plus'
import { useI18n } from '@/hooks/web/useI18n'
import { WorkflowSchemeInfo } from '@/api/workflow/workflowScheme/types'
import {
  getWorkflowSchemeModelByIdApi,
  getAuditUserBySchemeIdApi,
  getAuditUserByProcessJsonApi
} from '@/api/workflow/workflowScheme'
import { ResultCode } from '@/constants'
import FormTitle from '@/components/FormTitle/src/FormTitle.vue'
import { generateActiveProcessSteps, getAuditUser } from '../process/util/ProcessUtil'
import designForm from './designForm.vue'
import { getWorkflowInstanceByIdApi } from '@/api/workflow/workflowInstance'
import { WorkflowInstanceInfo } from '@/api/workflow/workflowInstance/types'
import { getNodeUserAvatar } from '../workflowInstance/utils/workflowHelper'
import { UserAvatar } from '@/components/UserAvatar'
const { t } = useI18n()

const emit = defineEmits(['close', 'form-ready'])
const props = defineProps({
  workflowSchemeId: {
    type: String,
    default: () => ''
  },
  workflowSchemeInfo: {
    type: Object as () => any,
    default: () => ({
      rule: [],
      option: {},
      designProcess: {}
    })
  },
  workflowInstanceId: {
    type: String,
    default: () => ''
  },
  workflowInstanceInfo: {
    type: Object as any,
    default: () => ({})
  },
  scrollHeight: {
    type: String,
    default: '80vh'
  }
})
const scrollHeight = computed(() => `calc(${props.scrollHeight} - 190px)`)
// ================== 变量 ==================

// 流程步骤
const processStep = ref<any>([])
const currentStep = ref(0)

// 监听流程信息变化，重新生成步骤
const parseProcessStep = async () => {
  const steps: any = []
  // let current = 0
  // if (processInfo.value && processInfo.value.nodes) {
  //   processInfo.value.nodes.forEach((node) => {
  //     steps.push({
  //       title: node.name || '未命名节点'
  //     })
  //     if (node.id === processInfo.value.currentNodeId) {
  //       current = steps.length
  //     }
  //   })
  // }
  // processStep.value = steps
  // currentStep.value = current
  const allData = unref(formCreateApi).formData()
  console.log('表单数据', allData)

  const { Item, Status } = await getAuditUserByProcessJsonApi({
    processNode: JSON.stringify(processInfo.value),
    formData: allData
  })
  if (Status != ResultCode.SUCCESS) {
    ElMessage.error(Status.Message || '流程信息获取失败')
    return
  }

  console.log('步骤节点', Item)
  processStep.value = Item

  currentStep.value = Item?.length

  // const resultStep = generateActiveProcessSteps(processInfo.value, allData)
  // processStep.value = resultStep
  // console.log('生成的步骤树', resultStep)
}

const isLoading = ref(false) // 页面加载状态
const isFormLoading = ref(false) // 表单加载状态
const baseFormData = ref()
const formCreateOptions = ref({} as any) // 设计表单数据
const formFieldList = ref([] as any) // 流程设计表单数据
const processInfo = ref({} as any) // 流程设计节点数据
// 表单数据
const formData = ref({} as any)
// 初始化数据
const initSchemeInfo = async (newVal) => {
  isLoading.value = true
  isFormLoading.value = true
  // 请求数据
  const res = await getWorkflowSchemeModelByIdApi(newVal)
  if (res.Status == ResultCode.SUCCESS) {
    const _baseInfo = res.Item
    // 请求成功
    baseFormData.value = _baseInfo
    // 获取表单设计数据
    formCreateOptions.value.option = JSON.parse(_baseInfo.DesignFormEntity?.Options || '{}') || {}
    formCreateOptions.value.rule = JSON.parse(_baseInfo.DesignFormEntity?.Rules || '{}') || {}
    if (instanceInfo?.value?.FormData) {
      // 替换表单的数据
      formCreateOptions.value.option.formData = JSON.parse(instanceInfo.value.FormData || '{}')
      await unref(formCreateApi).setValue(JSON.parse(instanceInfo.value.FormData || '{}'))
    }
    isFormLoading.value = false
    // 获取流程节点数据
    processInfo.value = JSON.parse(_baseInfo.DesignProcess || '{}') || {}
    // 解析当前步骤
    await parseProcessStep()
    // 设置表单权限
    await setApprovalFormRule()
    // 获取流程设计数据
    isLoading.value = false
  } else {
    // 请求失败
    ElMessage.error(res.Message)
  }
}

// 验证生成设计表单完整性
const formCreateApi = ref()
const submitForm = async () => {
  parseProcessStep()
  formCreateApi.value
    .validate()
    .then(() => {
      //推荐
      ElMessage.success('表单验证通过,可以提交')
    })
    .catch(() => {
      ElMessage.error('请将表单信息填写完整')
    })
  // 提交表单
  console.log('提交表单', formData.value)
}

const getFormCreateApi = () => {
  return formCreateApi.value
}

const canEditFormFiled = ref(false) //能编辑的表单数据字段
const needUpdateFiled = ref<any>([]) //可以变更的字段列表
// 设置当前审批人对应的表单权限
const setApprovalFormRule = async () => {
  canEditFormFiled.value = false // 目前无权限编辑
  needUpdateFiled.value = [] // 先清空，防止意外。。
  // 查看自己是否是当前审批人
  const currentStep = processStep.value?.find((step) => step.id == 'root')
  if (!currentStep) return
  const formPerms = currentStep.nodeRaw?.props?.formPerms || {}
  console.log('发起人表单权限', formPerms)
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
        formCreateApi.value?.hidden(true, itemPerm.field) // 这样可以有效防止提交问题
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

const instanceInfo = ref<WorkflowInstanceInfo>(props.workflowInstanceInfo)
const getInstanceInfo = async (instanceId) => {
  isLoading.value = true
  const res = await getWorkflowInstanceByIdApi(instanceId)
  if (res.Status == ResultCode.SUCCESS) {
    // 请求成功
    instanceInfo.value = res.Item
  } else {
    // 请求失败
    ElMessage.error(res.Message)
  }
}

const loadSchemeByInstance = async () => {
  isLoading.value = true
  const tempInstanceInfo = instanceInfo.value
  if (!tempInstanceInfo) {
    ElMessage.error('流程实例信息获取失败')
    return
  }
  // 动态加载模版数据，根据流程实例
  await initSchemeInfo(tempInstanceInfo.SchemeId)

  instanceStatus.value = tempInstanceInfo.Status
}

// 表单的整体状态，用于判断是否是草稿中的状态，instanceStatus
const instanceStatus = ref<number>()

const initAllProcessInfo = async () => {
  if (props.workflowInstanceId) {
    // 动态加载流程实例的表单数据，一般是用于草稿
    await getInstanceInfo(props.workflowInstanceId)
    await loadSchemeByInstance()
  } else if (props.workflowInstanceInfo.Id) {
    await loadSchemeByInstance()
  } else if (props.workflowSchemeId) {
    // 说明需要动态获取数据
    await initSchemeInfo(props.workflowSchemeId)
  } else if (props.workflowSchemeInfo.formRule) {
    // 获取表单设计数据
    formCreateOptions.value.option = props.workflowSchemeInfo.formOption || {}
    formCreateOptions.value.rule = props.workflowSchemeInfo.formRule || {}
    // 获取流程节点数据
    processInfo.value = props.workflowSchemeInfo.processInfo || {}
    // 解析当前步骤
    parseProcessStep()
  } else {
    // 清空数据
    formCreateOptions.value = { option: {}, rule: [] }
    processInfo.value = {}
    processStep.value = []
    ElMessage.warning(t('text.NoFlowData'))
  }
}

// 在表单组件初始化完成后触发
const handleFormInit = () => {
  emit('form-ready')
}

defineExpose({
  submitForm,
  formCreateApi,
  getFormCreateApi,
  parseProcessStep,
  initAllProcessInfo
})

onMounted(async () => {
  // 页面加载完成后的初始化
  console.log('组件挂载完成', props.workflowSchemeId)
  await initAllProcessInfo()

  // 初始化完成
  handleFormInit()
})
</script>

<style scoped lang="less">
.flow-detail-layout {
  display: flex;
  align-items: flex-start;
  gap: 20px;
  justify-content: space-between;
  .flow-title {
    margin-bottom: 20px;
    padding-bottom: 20px;
    border-bottom: 1px solid var(--el-border-color);
  }
  .flow-form-panel {
    // flex: 1;
    // 表单布局
    min-width: 450px;
    width: 100%;
    :deep(.el-scrollbar__view) {
      width: calc(100% - 10px);
    }
  }
  .flow-process-panel {
    min-width: 400px;
    max-width: 500px;
    width: 100%;
    // 流程布局
    border-left: 1px solid var(--el-border-color);
    padding-left: 20px;
    :deep(.step-description) {
      color: var(--el-text-color-placeholder);
      padding-bottom: 30px;
    }
  }
}
.member-avatar-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  margin-top: 8px;
}
.member-avatar-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.member-avatar {
  width: 38px;
  height: 38px;
  background: var(--el-color-primary-light-9);
  color: var(--el-color-primary);
  font-size: 13px;
  border-radius: 12%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
  position: relative;
}
.member-name {
  font-size: 13px;
  color: var(--el-text-color-placeholder);
  text-align: center;
  width: 40px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
