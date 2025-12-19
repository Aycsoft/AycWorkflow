<template>
  <div class="instance-dialog-layout">
    <!-- 选择流程面板 -->
    <InstanceSelectPanel
      v-if="currentPanel === 'select'"
      :scheme-group-list="schemeGroupList"
      :scheme-list="schemeList"
      :current-category="currentCategory"
      :search-key-word="searchKeyWord"
      :filtered-scheme-list="filteredSchemeList"
      :scheme-loading="schemeLoading"
      @select-category="selectCategory"
      @select-scheme="onSchemeSelect"
      @show-history="navigateTo('history')"
    />

    <!-- 表单面板 -->
    <InstanceFormPanel
      v-if="currentPanel === 'form'"
      ref="refFormPanel"
      :mode="formMode"
      :selected-scheme="selectedScheme"
      :instance-data="instanceData"
      :submit-loading="submitLoading"
      @back="goBack"
      @submit-form="submitForm"
    />

    <!-- 历史记录面板 -->
    <InstanceHistoryPanel
      v-if="currentPanel === 'history'"
      @back="goBack"
      :show-back-button="initialPanel !== 'history'"
      @open-draft="openDraftForm"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, unref, watch, onUnmounted } from 'vue'
import InstanceSelectPanel from './instanceSelectPanel.vue'
import InstanceFormPanel from './instanceFormPanel.vue'
import InstanceHistoryPanel from './instanceHistoryPanel.vue'

import {
  getWorkflowSchemeAuthorizeModelListApi,
  getWorkflowSchemeModelListApi
} from '@/api/workflow/workflowScheme'
import { getWorkflowSchemeGroupListApi } from '@/api/workflow/workflowSchemeGroup'
import {
  createWorkflowDraftApi,
  startWorkflowApi,
  submitDraftApi,
  updateDraftApi
} from '@/api/workflow/workflowInstance'
import { ElMessage } from 'element-plus'
import { useI18n } from '@/hooks/web/useI18n'
import { ResultCode } from '@/constants'
import { WorkflowInstanceInfo } from '@/api/workflow/workflowInstance/types'

const { t } = useI18n()

interface Props {
  initialPanel?: 'select' | 'form' | 'history'
  reSubmitInstance?: WorkflowInstanceInfo // 重新提交的实例
  editDraftInstance?: WorkflowInstanceInfo // 编辑草稿的实例
}

const props = withDefaults(defineProps<Props>(), {
  initialPanel: 'select'
})

const emit = defineEmits(['confirm', 'saveDraft', 'updateDraft', 'submitDraft', 'close'])

// 表单模式类型
type FormMode = 'create' | 'draft' | 'resubmit'

// 导航状态管理
const navigationHistory = ref<string[]>([])
const currentPanel = ref<'select' | 'form' | 'history'>(props.initialPanel)
const formMode = ref<FormMode>('create') // 表单模式

// 数据状态
const schemeGroupList = ref<any[]>([])
const currentCategory = ref('')
const schemeList = ref<any[]>([])
const schemeLoading = ref(false)
const selectedScheme = ref<any>(null)
const instanceData = ref<any>(null) // 统一实例数据（草稿或重新提交）
const submitLoading = ref(false)
const searchKeyWord = ref('')

// 计算属性
const filteredSchemeList = computed(() => {
  if (!currentCategory.value) return schemeList.value
  return schemeList.value.filter((s) => s.Category === currentCategory.value)
})

// 导航方法
const navigateTo = (panel: 'select' | 'form' | 'history') => {
  if (currentPanel.value !== panel) {
    navigationHistory.value.push(currentPanel.value)
    currentPanel.value = panel
  }
}

const goBack = () => {
  if (navigationHistory.value.length > 0) {
    const previousPanel = navigationHistory.value.pop()!
    currentPanel.value = previousPanel as 'select' | 'form' | 'history'
  } else {
    // 如果没有历史记录，返回选择面板
    currentPanel.value = 'select'
  }
}

// 分类选择
const selectCategory = (categoryId: string) => {
  currentCategory.value = categoryId
  getSchemeList()
}

// 流程选择
const onSchemeSelect = async (scheme: any) => {
  selectedScheme.value = scheme
  instanceData.value = null
  formMode.value = 'create'
  await loadSchemeDetail(scheme.Id)
  navigateTo('form')
}

// 处理重新提交
const handleReSubmit = async (instance: WorkflowInstanceInfo) => {
  formMode.value = 'resubmit'
  instanceData.value = instance
  // 加载对应的流程方案信息
  await loadSchemeForInstance(instance)
  navigateTo('form')
}

// 打开草稿
const openDraftForm = async (draft: any) => {
  console.log('开天门')
  formMode.value = 'draft'
  instanceData.value = draft
  await loadSchemeForInstance(draft)
  navigateTo('form')
}

// 编辑草稿
// const editDraftForm = async (draft: any) => {
//   formMode.value = 'draft'
//   instanceData.value = draft
//   await loadSchemeForInstance(draft)
//   navigateTo('form')
// }

// 加载实例对应的流程方案
const loadSchemeForInstance = async (instance: any) => {
  try {
    // 这里需要根据实际情况调用对应的API来获取方案详情
    // 简化实现，实际需要调用 getWorkflowSchemeByIdApi
    selectedScheme.value = {
      Id: instance.SchemeId,
      Name: instance.SchemeName || '未知流程'
      // 其他方案信息可以从实例中获取或通过API加载
    }
  } catch (error) {
    console.error('加载流程方案失败:', error)
    ElMessage.error('加载流程方案失败')
  }
}

// 数据加载方法
const getSchemeList = async () => {
  schemeLoading.value = true
  const params: any = {}
  if (currentCategory.value) params.Category = currentCategory.value
  try {
    params.PageSize = 100
    const res = await getWorkflowSchemeAuthorizeModelListApi(params)
    schemeList.value = (res.Item || []).map((item: any) => ({
      ...item,
      GroupName: item.GroupName || '',
      Description: item.Description || '',
      Icon: item.Icon || '',
      IconBg: item.IconBg || '',
      IconColor: item.IconColor || '',
      LikeCount: item.LikeCount || 0,
      Score: item.Score || '4.8'
    }))
  } catch (error) {
    console.error('加载流程方案列表失败:', error)
    ElMessage.error('加载流程方案失败')
  } finally {
    schemeLoading.value = false
  }
}

const getSchemeGroupList = async () => {
  try {
    const res = await getWorkflowSchemeGroupListApi({ PageSize: 100, PageIndex: 1 })
    schemeGroupList.value = res.Item || []
  } catch (error) {
    console.error('加载流程分类失败:', error)
    ElMessage.error('加载流程分类失败')
  }
}

const loadSchemeDetail = async (schemeId: string) => {
  // 可根据需要补充接口
  console.log('加载方案详情:', schemeId)
}

// 监听重新提交实例
watch(
  () => props.reSubmitInstance,
  (newInstance) => {
    if (newInstance) {
      // 如果有重新提交的实例，直接进入表单模式
      handleReSubmit(newInstance)
    }
  },
  { immediate: true }
)

watch(
  () => props.editDraftInstance,
  (editDraftInstance) => {
    if (editDraftInstance) {
      // 如果有草稿实例，直接进入表单模式
      openDraftForm(editDraftInstance)
    }
  },
  { immediate: true }
)

onUnmounted(() => {
  // 清理数据
  emit('close')
})

// 表单操作对象
const refFormPanel = ref()
const refFormCreateApi = computed(() => {
  return refFormPanel.value?.formCreateApi
})

// 提交表单
const submitForm = async (type: string) => {
  submitLoading.value = true
  try {
    const formCreateApi = unref(refFormCreateApi)
    if (!formCreateApi) {
      ElMessage.error('表单未初始化')
      return
    }

    // 验证表单
    await formCreateApi.validate()
    const formData = formCreateApi.formData()

    if (!formData) {
      ElMessage.error('表单数据获取失败，请重试')
      return
    }

    const payload = {
      SchemeId: selectedScheme.value.Id,
      FormDataJson: JSON.stringify(formData)
    }

    let result
    switch (type) {
      case 'submit': // 提交新申请
        result = await startWorkflowApi(payload)
        if (result?.Status === ResultCode.SUCCESS) {
          ElMessage.success('申请提交成功！')
          emit('confirm', result)
        } else {
          ElMessage.error(`申请失败: ${result?.Message}`)
        }
        break

      case 'resubmit': // 重新提交
        // 重新提交实际上是创建新的实例
        result = await startWorkflowApi({
          ...payload,
          ParentInstanceId: instanceData.value?.Id // 可选的父实例ID，用于关联
        })
        if (result?.Status === ResultCode.SUCCESS) {
          ElMessage.success('重新提交成功！')
          emit('confirm', result)
        } else {
          ElMessage.error(`重新提交失败: ${result?.Message}`)
        }
        break

      case 'draft': // 保存草稿
        result = await createWorkflowDraftApi(payload)
        if (result?.Status === ResultCode.SUCCESS) {
          ElMessage.success('保存草稿成功！')
          emit('saveDraft', result)
        } else {
          ElMessage.error(`保存失败: ${result?.Message}`)
        }
        break

      case 'update-draft': // 更新草稿
        result = await updateDraftApi(instanceData.value.Id, payload)
        if (result?.Status === ResultCode.SUCCESS) {
          ElMessage.success('修改草稿成功！')
          emit('updateDraft', result)
        } else {
          ElMessage.error(`修改失败: ${result?.Message}`)
        }
        break

      case 'submit-draft': // 提交草稿
        result = await submitDraftApi(instanceData.value.Id, payload)
        if (result?.Status === ResultCode.SUCCESS) {
          ElMessage.success('草稿提交成功！')
          emit('submitDraft', result)
        } else {
          ElMessage.error(`提交失败: ${result?.Message}`)
        }
        break
    }

    if (result?.Status === ResultCode.SUCCESS) {
      reloadProcessInfo()
    }
  } catch (error) {
    console.error('表单提交错误:', error)
    ElMessage.error('请将表单信息填写完整')
  } finally {
    submitLoading.value = false
  }
}

const reloadProcessInfo = () => {
  refFormPanel.value?.refProgressInfo?.initAllProcessInfo()
  refFormPanel.value?.refProgressInfo?.parseProcessStep()
}

onMounted(() => {
  getSchemeGroupList()
  getSchemeList()
})

defineExpose({
  handleReSubmit,
  openDraftForm
})
</script>

<style scoped lang="less">
.instance-dialog-layout {
  min-height: 600px;
}
</style>
