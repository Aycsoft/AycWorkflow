<template>
  <div class="flex w-100% h-100%">
    <!-- 左侧分类面板 -->
    <ContentWrap :title="'流程分类'" class="w-250px" v-show="!workflowSchemeVisible">
      <div class="flex justify-center items-center">
        <!-- <ElInput class="flex-[2]" placeholder="搜索流程" clearable /> -->
      </div>
      <div class="custom-segmented">
        <ElSegmented
          v-model="activeCategory"
          :options="categoryOptions"
          direction="vertical"
          block
          @change="handleCategoryChange"
        >
          <template #default="scope">
            <div class="relative">
              <div class="status-item">
                <Icon :size="20" :icon="scope.item.icon" />
                <span>{{ scope.item.label }}</span>
                <span v-if="scope.item.count > 0">
                  <span style="color: var(--el-color-primary)"> （{{ scope.item.count }}） </span>
                  <!-- <ElTag class="status-count" effect="dark" round type="danger">
                    {{ scope.item.count }}
                  </ElTag> -->
                </span>
              </div>
            </div>
          </template>
        </ElSegmented>
      </div>
    </ContentWrap>

    <!-- 右侧内容区域 -->
    <ContentWrap class="flex-[3] ml-20px" v-show="!workflowSchemeVisible">
      <Search
        :schema="searchSchema"
        @reset="setSearchParams"
        @search="setSearchParams"
        layout="inline"
        button-position="right"
      />
      <ElDivider />
      <BaseButton @click="router.push(`/workflow/workflowSchemeGroup`)">
        <Icon icon="vi-ant-design:pic-right-outlined" />
        <span>分类管理</span>
      </BaseButton>
      <BaseButton type="success" @click="router.push(`/workflow/schemeDesign`)">
        <Icon icon="vi-tdesign:grid-add" />
        <span>新增审批表单</span>
      </BaseButton>
      <ElDivider />

      <Table
        showAction
        :data="dataList"
        :loading="loading"
        @register="tableRegister"
        @refresh="getList"
        row-key="Id"
        :custom-content="true"
        :card-wrap-style="{
          width: '320px',
          marginBottom: '20px',
          marginRight: '20px'
        }"
      >
        <template #button>
          <Permission permission="Create">
            <BaseButton type="primary" @click="openAddDialog">{{ t('form.add') }}</BaseButton>
          </Permission>
          <Permission permission="Delete">
            <BaseButton :loading="delLoading" type="danger" @click="delData()">{{
              t('form.delete')
            }}</BaseButton>
          </Permission>
        </template>
        <template #content="row">
          <div class="flex cursor-pointer gap-3">
            <div
              class="size-40px flex justify-center items-center min-w-40px"
              :style="{
                backgroundColor: row.IconBg,
                borderRadius: '15%'
              }"
            >
              <Icon :icon="row.Icon" :size="20" :color="row.IconColor" />
            </div>
            <div class="w-full">
              <div class="font-700 font-size-15px flex items-center justify-between gap-6 mb-4px">
                {{ row.Name }}
                <ElTag>{{ row.CategoryName || $t('text.UnsetGroup') }}</ElTag>
              </div>
              <div class="line-clamp-3 font-size-12px">{{ row.Description }}</div>
            </div>
          </div>
          <div>
            <!-- {{ getSchemeMemberNames(row.A) }} -->
          </div>
          <div class="flex items-center text-12px text-gray-500 mt-12px">
            <span>
              {{ row.Updator }} ·
              <span class="text-gray-400">{{ $t('text.UpdatedAt') }}</span>
              {{ formatToDateTime(row.UpdateTime) }}
            </span>
          </div>
        </template>
        <template #content-footer="item">
          <div class="flex justify-center items-center">
            <div class="flex-1 text-center" @click="toWorkflowDesign(item)">
              <ElLink type="primary" :underline="false">配置流程</ElLink>
            </div>
            <ElDivider direction="vertical" />
            <div class="flex-1 text-center" @click="() => delData(item)">
              <ElLink type="danger" :underline="false">{{ $t('form.delete') }}</ElLink>
            </div>
            <ElDivider direction="vertical" />
            <div class="flex-1 text-center" @click="() => openPreview(item)">
              <ElLink type="info" :underline="false">{{ $t('form.preview') }}</ElLink>
            </div>
          </div>
        </template>
      </Table>
    </ContentWrap>

    <SchemeDesign
      class="flex-1"
      v-show="workflowSchemeVisible"
      :workflow-scheme-id="workflowSchemeId"
      @close="closeWorkflowScheme"
    />

    <Dialog v-model="dialogVisible" :title="dialogTitle">
      <handleForm ref="handleFormRef" :current-row="currentRow" :actionType="actionType" />
      <template #footer>
        <BaseButton
          v-if="actionType !== 'detail'"
          type="primary"
          :loading="saveLoading"
          @click="save"
        >
          {{ t('form.save') }}
        </BaseButton>
        <BaseButton @click="dialogVisible = false">
          {{ t('form.close') }}
        </BaseButton>
      </template>
    </Dialog>

    <Dialog
      v-model="dialogPreviewVisible"
      :title="dialogPreviewTitle"
      width="80%"
      maxHeight="800px"
    >
      <ProgressInfo
        ref="progressFormRef"
        :workflow-scheme-id="previewSchemeId"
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
import { ref, unref, reactive, onMounted } from 'vue'
import { ElDivider, ElMessage, ElTag, ElSegmented, ElInput } from 'element-plus'
import { ContentWrap } from '@/components/ContentWrap'
import { Table } from '@/components/Table'
import { Search } from '@/components/Search'
import { BaseButton } from '@/components/Button'
import Permission from '@/components/Permission/src/Permission.vue'
import handleForm from './components/handleForm.vue'
import { useTable } from '@/hooks/web/useTable'
import { FormSchema } from '@/components/Form'
import { TableColumn } from '@/components/TableEditable'
import SchemeDesign from '../schemeDesign/index.vue'

// 接口，数据实体相关
import {
  getWorkflowSchemeListApi,
  getWorkflowSchemeModelListApi,
  createWorkflowSchemeApi,
  updateWorkflowSchemeApi,
  batchDeleteWorkflowSchemeApi
} from '@/api/workflow/workflowScheme'
import type { WorkflowSchemeInfo } from '@/api/workflow/workflowScheme/types'

// 分类相关接口
import {
  getWorkflowSchemeGroupListApi,
  getWorkflowSchemeGroupModelListApi
} from '@/api/workflow/workflowSchemeGroup'
import type { WorkflowSchemeGroupInfo } from '@/api/workflow/workflowSchemeGroup/types'

// 缓存,字典,选项相关
import { optionsDefault, formatStatus } from '@/utils/optionFormat'
import { useOptionCacheStore } from '@/store/modules/optionCache'

// 工具相关
import { useI18n } from '@/hooks/web/useI18n'
import { formatToDateTime } from '@/utils/dateUtil'
import ProgressInfo from '../schemeDesign/progressInfo.vue'
import { useRouter } from 'vue-router'
import Icon from '@/components/Icon/src/Icon.vue'

const router = useRouter()
const { t } = useI18n()
const optionCache = useOptionCacheStore()

// ================== 表格与分页 ==================
const { tableRegister, tableState, tableMethods } = useTable({
  fetchDataApi: async () => {
    const { pageSize, currentPage } = tableState
    const res = await getWorkflowSchemeModelListApi({
      PageIndex: unref(currentPage),
      PageSize: 100, //unref(pageSize),
      ...unref(searchParams),
      ...unref(categorySearchParams)
    })
    return {
      list: res.Item || [],
      total: res.Total || 0
    }
  },
  fetchDelApi: async () => !!(await batchDeleteWorkflowSchemeApi(unref(ids)))
})

const { total, loading, dataList, pageSize, currentPage } = tableState
const { getList, getElTableExpose, delList } = tableMethods

// ================== 左侧分类面板 ==================
const activeCategory = ref<string | number>('')
const categoryOptions = ref([
  {
    label: '全部',
    value: '',
    icon: 'vi-ant-design:unordered-list-outlined',
    count: 0
  }
])

// 分类搜索参数
const categorySearchParams = ref({})

// 获取分类列表
const getCategoryList = async () => {
  try {
    const res = await getWorkflowSchemeGroupModelListApi({
      PageIndex: 1,
      PageSize: 100
    })
    // 计算所有分类的模板总数
    const totalCount = res.Item.reduce((sum, item) => sum + (item.Count || 0), 0)
    if (res.Item && res.Item.length > 0) {
      // 添加分类选项
      categoryOptions.value = [
        {
          label: '全部',
          value: '',
          icon: 'vi-ant-design:unordered-list-outlined',
          count: totalCount
        },
        ...res.Item.map((item: WorkflowSchemeGroupInfo) => ({
          label: item.Name,
          value: item.Id,
          icon: 'vi-ant-design:folder-outlined',
          count: item.Count
        }))
      ]

      // 获取每个分类的模板数量
      // await getCategoryTemplateCounts()
    }
  } catch (error) {
    console.error('获取分类列表失败', error)
  }
}

// 分类切换处理
const handleCategoryChange = (value: number | undefined) => {
  const params: any = value ? { Category: value } : {}
  setCategorySearchParams(params)
}

const setCategorySearchParams = (params: any) => {
  currentPage.value = 1
  categorySearchParams.value = params
  getList()
}

// ================== CRUD 配置 ==================
const searchSchema = reactive<FormSchema[]>([
  {
    field: 'Name',
    label: t('workflowScheme.Name'),
    component: 'Input'
  }
])

// ================== 查询参数与操作 ==================
const searchParams = ref({})
const setSearchParams = (params: any) => {
  currentPage.value = 1
  searchParams.value = params
  getList()
}

// ================== 弹窗与表单 ==================
const workflowSchemeId = ref('')
const workflowSchemeVisible = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const currentRow = ref<WorkflowSchemeInfo>()
const actionType = ref('')
const handleFormRef = ref()
const saveLoading = ref(false)

const openAddDialog = () => {
  dialogTitle.value = t('form.add')
  currentRow.value = undefined
  dialogVisible.value = true
  actionType.value = ''
}

const toWorkflowDesign = (row: WorkflowSchemeInfo) => {
  workflowSchemeId.value = row.Id || ''
  workflowSchemeVisible.value = true
}

const closeWorkflowScheme = () => {
  workflowSchemeVisible.value = false
  workflowSchemeId.value = ''
  getList()
}

const openDialog = (row: WorkflowSchemeInfo, type: string) => {
  dialogTitle.value = type === 'edit' ? t('form.edit') : t('form.detail')
  actionType.value = type
  currentRow.value = row
  dialogVisible.value = true
}

const previewSchemeId = ref('')
const dialogPreviewVisible = ref(false)
const dialogPreviewTitle = ref('')
const previewLoading = ref(false)
const progressFormRef = ref()

const openPreview = (row: WorkflowSchemeInfo) => {
  previewSchemeId.value = row.Id || ''
  console.log('预览流程', previewSchemeId.value)
  dialogPreviewTitle.value = t('text.PreviewFlow')
  dialogPreviewVisible.value = true
}

const validateForm = async () => {
  previewLoading.value = true
  const progressForm = unref(progressFormRef)

  const result = await progressForm?.submitForm()
  previewLoading.value = false
}

const save = async () => {
  const handleForm = unref(handleFormRef)
  const formData = await handleForm?.submit()
  if (!formData) return
  saveLoading.value = true
  try {
    if (actionType.value === 'edit') {
      formData.Id = currentRow.value?.Id
      const res = await updateWorkflowSchemeApi(formData)
      if (res) ElMessage.success(t('form.updateSuccess'))
    } else {
      const res = await createWorkflowSchemeApi(formData)
      if (res) ElMessage.success(t('form.addSuccess'))
    }
    getList()
  } catch (error) {
    console.log(error)
  } finally {
    saveLoading.value = false
    dialogVisible.value = false
  }
}

// ================== 删除与导出 ==================
const delLoading = ref(false)
const ids = ref<any[]>([])

const delData = async (row?: WorkflowSchemeInfo) => {
  const elTableExpose = await getElTableExpose()
  ids.value = row
    ? [row.Id]
    : elTableExpose?.getSelectionRows().map((v: WorkflowSchemeInfo) => v.Id) || []
  if (!ids.value.length) return
  delLoading.value = true
  await delList(unref(ids).length).finally(() => {
    delLoading.value = false
  })
}

// ================== 生命周期 ==================
onMounted(() => {
  getCategoryList()
})
</script>

<style scoped lang="less">
// 侧边分类样式
.custom-segmented {
  margin-top: 10px;
  .el-segmented {
    --el-segmented-bg-color: var(--el-bg-color);
    --el-segmented-border-color: var(--el-border-color-light);
    --el-border-radius-base: 10px;
  }
  :deep(.el-segmented__item) {
    position: relative;
  }
  .status-item {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 10px;
    padding: 0px 0px;
    :deep(.status-count) {
      padding: 6px;
      height: 20px;
    }
  }
  :deep(.el-segmented__group) {
    gap: 10px;
  }
}

// 响应式布局
@media (max-width: 768px) {
  .flex {
    flex-direction: column;
  }

  .w-250px {
    width: 100% !important;
    margin-bottom: 20px;
  }

  .ml-20px {
    margin-left: 0 !important;
  }
}
</style>
