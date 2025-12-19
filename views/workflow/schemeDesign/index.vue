<template>
  <div>
    <ElSkeleton :loading="isLoading" animated>
      <template #template>
        <!-- 顶部标题骨架 -->
        <div class="form-schema">
          <div class="form-schema-title">
            <ElSkeletonItem variant="circle" class="avatar-skeleton" />
            <div class="title-skeleton-group">
              <ElSkeletonItem variant="text" class="title-skeleton" />
              <ElSkeletonItem variant="text" class="subtitle-skeleton" />
            </div>
            <ElSkeletonItem variant="rect" class="tag-skeleton" />
          </div>
          <div class="form-schema-tab">
            <ElSkeletonItem variant="rect" class="tab-skeleton" />
          </div>
          <div class="form-schema-btn">
            <ElSkeletonItem variant="rect" class="btn-skeleton" />
            <ElSkeletonItem variant="rect" class="btn-skeleton ml-2" />
          </div>
        </div>
        <!-- 主体内容骨架 -->
        <ElMain>
          <div
            class="w-800px h-800px"
            style="margin: 40px auto; padding: 40px 20px; background-color: var(--el-bg-color)"
          >
            <ElSkeletonItem variant="h1" class="pt-10 mb-10" />
            <div class="form-schema mb-10">
              <div class="form-schema-title">
                <ElSkeletonItem variant="circle" class="avatar-skeleton" />
                <div class="title-skeleton-group">
                  <ElSkeletonItem variant="text" class="title-skeleton" />
                  <ElSkeletonItem variant="text" class="subtitle-skeleton" />
                </div>
                <ElSkeletonItem variant="rect" class="tag-skeleton" />
              </div>
            </div>
            <ElSkeletonItem variant="h1" class="pt-5 mb-10" />
            <ElSkeletonItem variant="h1" class="pt-5 mb-10" />
            <ElSkeletonItem variant="h1" class="pt-5 mb-10" />
            <ElSkeletonItem variant="h1" class="pt-5 mb-10" />
          </div>
        </ElMain>
      </template>
      <template #default>
        <ElMain class="w-full h-full" v-loading="isLoading">
          <div class="form-schema">
            <div class="form-schema-title">
              <div class="flex items-center">
                <Icon
                  icon="vi-tdesign:chevron-left"
                  class="cursor-pointer mr-3"
                  :size="20"
                  @click="
                    () => {
                      if (workflowSchemeId) {
                        emit('close')
                      } else {
                        router.back()
                      }
                    }
                  "
                />
                <!-- 头像区域 -->
                <div
                  :class="`${prefixCls}__avatar`"
                  :style="{
                    backgroundColor: baseFormData.IconBg,
                    borderRadius: '8px',
                    width: '40px',
                    height: '40px',
                    minWidth: '40px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }"
                >
                  <Icon :icon="baseFormData.Icon" :size="20" :color="baseFormData.IconColor" />
                </div>

                <div class="flex flex-col ml-3 mr-3">
                  <span class="text-14px font-600 mr-3 overflow-hidden">{{
                    baseFormData.Name
                  }}</span>
                  <span class="text-12px mr-2 text-gray-500">{{
                    $t('text.AutoSaveEditContent')
                  }}</span>
                </div>
                <ElTag>{{ baseFormData.CategoryName || $t('text.UnsetGroup') }}</ElTag>
              </div>
            </div>

            <div class="form-schema-tab">
              <ElTabs v-model="tabModel" @tabChange="onTabChange">
                <ElTabPane :label="$t('text.BasicInfoStep')" name="baseInfo" />
                <ElTabPane :label="$t('text.ApprovalFormStep')" name="formDesign" />
                <ElTabPane :label="$t('text.ApprovalFlowStep')" name="schemaDesign" />
                <ElTabPane :label="$t('text.ExtensionSettingsStep')" name="elseSetting" />
              </ElTabs>
            </div>

            <div class="form-schema-btn">
              <div class="flex items-center">
                <BaseButton @click="() => openPreview(baseFormData)">{{
                  $t('form.preview')
                }}</BaseButton>
                <BaseButton
                  :loading="isSaveLoading"
                  type="primary"
                  class="ml-2"
                  @click="onPublish"
                  >{{ workflowSchemeId ? $t('text.Save') : $t('text.Publish') }}</BaseButton
                >
              </div>
            </div>
          </div>

          <ElMain v-loading="isSaveLoading">
            <!-- 基础信息页面 -->
            <div v-show="tabModel === 'baseInfo'" class="tab-content">
              <baseForm ref="baseFormRef" :currentData="baseFormData" />
            </div>

            <!-- 审批表单页面 -->
            <div v-show="tabModel === 'formDesign'" class="tab-content form-design-content">
              <DesignForm ref="designFormRef" :designFormData="designFormEntity" />
            </div>

            <!-- 审批流程页面 -->
            <div v-show="tabModel === 'schemaDesign'" class="tab-content">
              <div class="workflow-content">
                <FlowForm
                  ref="flowDesignRef"
                  :formFieldList="formFieldList"
                  :processData="processInfo"
                />
              </div>
            </div>

            <!-- 扩展设置页面 -->
            <div v-show="tabModel === 'elseSetting'" class="tab-content">
              <div class="extend-content">
                <!-- <h3>扩展设置</h3> -->
                <p>暂无扩展设置...</p>
              </div>
            </div>
          </ElMain>
        </ElMain>
      </template>
    </ElSkeleton>

    <Dialog
      v-model="dialogPreviewVisible"
      :title="dialogPreviewTitle"
      width="80%"
      maxHeight="800px"
    >
      <ProgressInfo
        ref="progressFormRef"
        :workflow-scheme-info="previewSchemeInfo"
        scroll-height="860px"
      />
      <template #footer>
        <BaseButton type="primary" :loading="previewLoading" @click="validateForm">
          {{ t('form.validateForm') }}
        </BaseButton>
        <BaseButton @click="dialogPreviewVisible = false">{{ t('form.close') }}</BaseButton>
      </template>
    </Dialog>
  </div>
</template>
<script setup lang="tsx">
// ================== 导入 ==================
import { ref, computed, onMounted, onUnmounted, unref, watch } from 'vue'
import { useOptionCacheStore } from '@/store/modules/optionCache'
// 工具相关
import { useI18n } from '@/hooks/web/useI18n'
import {
  ElTabs,
  ElTabPane,
  ElTag,
  ElMessage,
  ElMain,
  ElSkeleton,
  ElSkeletonItem
} from 'element-plus'
import { useDesign } from '@/hooks/web/useDesign'
import { useUserStoreWithOut } from '@/store/modules/user'
import DesignForm from './designForm.vue'
import FlowForm from './flowForm.vue'
import BaseForm from './baseForm.vue'
import { WorkflowSchemeInfo } from '@/api/workflow/workflowScheme/types'
import {
  createWorkflowSchemeModelApi,
  getWorkflowSchemeModelByIdApi,
  updateWorkflowSchemeModelApi
} from '@/api/workflow/workflowScheme'
import { ResultCode } from '@/constants'
import ProgressInfo from './progressInfo.vue'

// ---------------------------
const userStore = useUserStoreWithOut()
const router = useRouter()
const { t } = useI18n()
const optionCache = useOptionCacheStore()
const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('form-design')

const emit = defineEmits(['close'])
const props = defineProps({
  workflowSchemeId: {
    type: String,
    default: () => ''
  }
})

const isLoading = ref(false) // 页面加载状态
const isSaveLoading = ref(false) // 保存按钮加载状态
const defaultInfoData = {
  Name: t('text.UnnamedApproval'),
  SubmitAuth: 'all',
  Icon: 'vi-tdesign:control-platform',
  IconColor: '#fff',
  IconBg: '#409eff'
} as WorkflowSchemeInfo
// 基础信息
const baseFormData = ref(defaultInfoData)
const designFormEntity = ref({} as any) // 设计表单数据
const formFieldList = ref([] as any) // 流程设计表单数据
const processInfo = ref({} as any) // 流程设计节点数据
const tabModel = ref('baseInfo')

// 基础信息表单
const baseFormRef = ref()
// 表单设计器
const designFormRef = ref()
// 审批流程设计器
const flowDesignRef = ref()

// 递归获取所有节点
function flattenDesignFormRule(
  tree: any[],
  isAddNullField = true,
  childrenKey = 'children',
  result: any[] = [],
  parentId: any = null
) {
  tree.forEach((node) => {
    // 记录父级ID
    const newNode = { ...node, parentId }
    // if (!node.field) {
    //   // 自动生成的field不保存,看一下需不需要保存没有字段的节点
    //   newNode.field = null
    // }
    if (isAddNullField || node.field) {
      result.push(newNode)
    }
    if (node[childrenKey] && node[childrenKey].length > 0) {
      flattenDesignFormRule(
        node[childrenKey],
        isAddNullField,
        childrenKey,
        result,
        node.field || null
      )
    }
  })
  return result
}

// 只获取所有叶子节点
function getLeafNodes(tree: any[], childrenKey = 'children', result: any[] = []) {
  tree.forEach((node) => {
    if (node[childrenKey] && node[childrenKey].length > 0) {
      getLeafNodes(node[childrenKey], childrenKey, result)
    } else {
      result.push(node)
    }
  })
  return result
}

const onTabChange = async (tab) => {
  // console.log('切换了tab', tab)
  // 如果切换到审批表单，检查是否已保存基础信息
  if (tab == 'schemaDesign') {
    const designForm = unref(designFormRef).getDesigner()
    const fieldList = flattenDesignFormRule(designForm.getRule(), false)
    // 获取所有字段
    formFieldList.value = fieldList || []
  }
}

const onPublish = async () => {
  isSaveLoading.value = true
  // 获取基础信息
  let baseFormInfo = await unref(baseFormRef).onSubmit()
  if (baseFormInfo) {
    const designFormData = await getDesignFormData()
    baseFormInfo = { ...baseFormInfo, ...designFormData }
    console.log('baseFormInfo', baseFormInfo)
    if (designFormData.DesignFieldList?.length < 1) {
      tabModel.value = 'formDesign' // 切换到表单设计页
      ElMessage.error('请完善审批表单中添加字段后再保存')
      isSaveLoading.value = false
      return
    }

    // 校验流程数据
    const isValid = await flowDesignRef.value?.validate()
    if (!isValid) {
      tabModel.value = 'schemaDesign' // 切换到流程页面
      isSaveLoading.value = false
      return
    }
    // 获取流程数据
    const processData = await unref(flowDesignRef).getFlowInfo()
    console.log('processData', processData)
    baseFormInfo.DesignProcess = JSON.stringify(processData || {})

    if (baseFormData.value.Id) {
      const res = await updateWorkflowSchemeModelApi(baseFormInfo)
      if (res) ElMessage.success(t('form.saveSuccess'))
    } else {
      const res = await createWorkflowSchemeModelApi(baseFormInfo)
      if (res) ElMessage.success(t('text.PublishSuccess'))
      router.back()
    }
    isSaveLoading.value = false
    // console.log('baseFormInfo', baseFormInfo)
  } else {
    tabModel.value = 'baseInfo' // 切换到基础信息页
    ElMessage.error(t('workflowScheme.pleaseSaveFormTip'))
    isSaveLoading.value = false
    return
  }
  // ElMessage.success('发布成功')
}

// 获取设计表单数据,进行格式化
const getDesignFormData = async () => {
  const returnFormData = {} as any
  const designForm = unref(designFormRef).getDesigner()
  // console.log('designForm', designForm)
  // 用户填写的数据
  const designFormData = designForm.getFormData()
  //将对象遍历成数组
  const designFormDataList = [] as any
  for (const key in designFormData) {
    designFormDataList.push({
      FormId: designFormEntity.value?.Id,
      Field: key,
      // ValueType: 'input',
      Value: JSON.stringify(designFormData[key])
    })
  }
  // 表单配置
  const designFormOption = designForm.getOption()
  // 表单规则
  const designFormRule = designForm.getRule()
  // 获取所有节点
  const _designFormRule = flattenDesignFormRule(designFormRule)

  // 格式化data
  const designFormRuleList = _designFormRule.map((item) => {
    const newItem = {
      FormId: designFormEntity.value?.Id,
      ParentId: item.parentId,
      Field: item.field,
      Title: item.title,
      Type: item.type,
      Value: item.value,
      Props: JSON.stringify(item.props || {}),
      Options: JSON.stringify(item.options || []),
      Required: item.$required ? true : false,
      Rule: JSON.stringify(item.rule || [])
    }

    return newItem
  })
  // 设计表单
  returnFormData.DesignFormEntity = {
    Id: designFormEntity.value?.Id,
    Title: designFormOption.formName,
    Description: designFormOption.formDescription,
    Rules: designForm.getJson(),
    Options: JSON.stringify(designFormOption || {})
  }

  returnFormData.DesignFieldList = designFormRuleList
  returnFormData.DesignFormDataList = designFormDataList
  return returnFormData
}

// 初始化数据
const initSchemeInfo = async (newVal) => {
  isLoading.value = true
  const res = await getWorkflowSchemeModelByIdApi(newVal)
  if (res.Status == ResultCode.SUCCESS) {
    const _baseInfo = res.Item
    // 请求成功
    baseFormData.value = _baseInfo
    // 获取表单设计数据
    designFormEntity.value = _baseInfo.DesignFormEntity || {}
    // 获取流程节点数据
    processInfo.value = JSON.parse(_baseInfo.DesignProcess || '{}') || {}
    // 获取流程设计数据
    isLoading.value = false
  } else {
    // 请求失败
    ElMessage.error(res.Message)
  }
}

watch(
  () => props.workflowSchemeId,
  async (newVal) => {
    if (newVal) {
      // 初始化数据
      await initSchemeInfo(newVal)
    } else {
      // 新增
      baseFormData.value = defaultInfoData
    }
  }
)

onMounted(async () => {
  // 页面加载完成后的初始化
})
import { useRouter } from 'vue-router'
const { currentRoute, addRoute, push } = useRouter()
//================= 弹窗相关 ==================
const previewSchemeInfo = ref({} as any)
const dialogPreviewVisible = ref(false)
const dialogPreviewTitle = ref('')
const previewLoading = ref(false)
const progressFormRef = ref()
const openPreview = async (row: WorkflowSchemeInfo) => {
  // 获取流程数据
  const processData = await unref(flowDesignRef).getFlowInfo()
  const designForm = unref(designFormRef).getDesigner()
  // 表单配置
  const designFormOption = designForm.getOption()
  // 表单规则
  const designFormRule = designForm.getRule()

  previewSchemeInfo.value = {
    processInfo: processData,
    formRule: designFormRule,
    formOption: designFormOption
  }
  dialogPreviewTitle.value = t('text.PreviewFlow') + (row.Name ? ` - ${row.Name}` : '')
  dialogPreviewVisible.value = true

  // addRoute({
  //   path: '/test',
  //   component: () => import('@/views/workflow/schemeDesign/progressInfo.vue'),
  //   name: 'testPage',
  //   meta: {
  //     hidden: true,
  //     breadcrumb: false
  //   }
  // })

  // push({ path: '/test' })
}

const validateForm = async () => {
  previewLoading.value = true
  const progressForm = unref(progressFormRef)
  const result = await progressForm?.submitForm()
  // ElMessage.success(t('form.validateSuccess'))
  previewLoading.value = false
}
</script>

<style lang="less" scoped>
.el-main {
  padding: 0px;
}

.form-schema {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--el-bg-color);
  box-shadow: 0 1px 6px 4px rgba(17, 31, 44, 0.04);
  // border-bottom: 1px solid rgba(126, 134, 142, 0.16);
  padding: 0px 20px;
  // height: 80px;
  z-index: 100;
  min-height: 60px;
  .form-schema-title {
    width: 420px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    .avatar-skeleton {
      width: 40px;
      height: 40px;
      margin-right: 16px;
    }
    .title-skeleton-group {
      display: flex;
      flex-direction: column;
      margin-right: 16px;
      .title-skeleton {
        width: 120px;
        height: 18px;
        margin-bottom: 6px;
      }
      .subtitle-skeleton {
        width: 80px;
        height: 14px;
      }
    }
    .tag-skeleton {
      width: 60px;
      height: 24px;
      margin-left: 16px;
    }
  }

  .form-schema-tab {
    flex: 1;
    display: flex;
    justify-content: center;
    .tab-skeleton {
      width: 320px;
      height: 36px;
      border-radius: 6px;
    }

    :deep(.el-tabs__header) {
      margin: 0px;
      border-bottom: none;
    }

    :deep(.el-tabs__item) {
      font-size: 14px;
      padding: 30px 30px;
      color: #666;
      font-weight: 500;

      &.is-active {
        color: #409eff;
        font-weight: 600;
      }
    }

    :deep(.el-tabs__nav-wrap::after) {
      height: 0px;
    }

    :deep(.el-tabs__active-bar) {
      background-color: #409eff;
    }
  }

  .form-schema-btn {
    flex-shrink: 0;
    width: 320px;
    display: flex;
    justify-content: flex-end;
    .btn-skeleton {
      width: 80px;
      height: 32px;
      border-radius: 6px;
    }
  }
}

// 其他页面样式
.extend-content {
  padding: 40px 20px;
  text-align: center;

  h3 {
    font-size: 20px;
    color: #333;
    margin-bottom: 16px;
  }

  p {
    color: #666;
    font-size: 14px;
  }
}
</style>
