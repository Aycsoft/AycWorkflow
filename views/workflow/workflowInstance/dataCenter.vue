<template>
  <div class="workflow-data-center">
    <ContentWrap class="w-250px data-center-sidebar" title="表单分类">
      <ElMenu
        class="category-menu"
        :default-active="selectedCategoryId"
        @select="handleCategorySelect"
        :collapse="false"
      >
        <ElSubMenu v-for="cat in categoryList" :key="cat.Id" :index="cat.Id">
          <template #title>
            <Icon icon="vi-ant-design:tags-twotone" />
            <span>{{ cat.Name }}</span>
          </template>
          <ElMenuItem
            v-for="tpl in cat.Templates"
            :key="tpl.Id"
            :index="tpl.Id"
            @click="handleTemplateSelect(cat, tpl)"
          >
            <span
              class="scheme-icon"
              :style="{
                color: tpl.IconColor || 'var(--el-color-primary)',
                backgroundColor: tpl.IconBg || 'var(--el-color-primary-light-9)'
              }"
            >
              <Icon :icon="tpl.Icon || 'vi-ant-design:file-text-outlined'" />
            </span>
            <span>{{ tpl.Name }}</span>
          </ElMenuItem>
        </ElSubMenu>
      </ElMenu>
    </ContentWrap>
    <ContentWrap class="flex-[3] ml-20px">
      <div v-if="selectedScheme" class="template-statistics">
        <div class="statistics-header">
          <span
            class="scheme-icon"
            :style="{
              color: selectedScheme.IconColor || 'var(--el-color-primary)',
              backgroundColor: selectedScheme.IconBg || 'var(--el-color-primary-light-9)'
            }"
          >
            <Icon :icon="selectedScheme.Icon || 'vi-ant-design:file-text-outlined'" />
          </span>
          <span class="template-title">
            {{ selectedScheme.Name }}
          </span>
          <span class="template-desc">
            <Icon icon="vi-ep:info-filled" style="top: 3px; left: 3px" />
            {{ selectedScheme.Description }}
          </span>
        </div>
        <!-- <ElCard class="statistics-card" shadow="never">
          <div class="statistics-panel">
            <div class="stat-cards">
              <ElCard class="stat-card" v-for="item in statistics" :key="item.label">
                <div class="stat-label">{{ item.label }}</div>
                <div class="stat-value">{{ item.value }}</div>
              </ElCard>
            </div>
            <div class="stat-charts">
              <ChartComponent :data="chartData" />
            </div>
          </div>
        </ElCard> -->
        <div class="statistics-card" shadow="never">
          <div class="stat-cards">
            <div class="stat-label">
              总申请数
              <ElTooltip
                content="包含所有提交的审批申请数量，草稿不属于已提交流程。"
                placement="top"
              >
                <Icon icon="vi-ant-design:info-circle-outlined" style="top: 3px; left: 3px" />
              </ElTooltip>
            </div>
            <div class="stat-value" style="color: var(--el-color-primary)">
              {{ schemeStatistic?.TotalApplications }}
            </div>
          </div>
          <div class="stat-cards">
            <div class="stat-label">待审批数 (总数)</div>
            <div class="stat-value">
              {{ schemeStatistic?.PendingCount }}
            </div>
          </div>
          <div class="stat-cards">
            <div class="stat-label">已通过数 (总数)</div>
            <div class="stat-value">
              {{ schemeStatistic?.ApprovedCount }}
            </div>
          </div>
          <div class="stat-cards">
            <div class="stat-label">已拒绝数 (总数)</div>
            <div class="stat-value">
              {{ schemeStatistic?.RejectedCount }}
            </div>
          </div>
          <div class="stat-cards">
            <div class="stat-label">处理耗时 (平均/小时)</div>
            <div class="stat-value">
              {{ schemeStatistic?.AvgProcessingTime }}
            </div>
          </div>
        </div>
        <ElDivider />

        <Search
          :schema="searchSchema"
          @reset="setSearchParams"
          @search="setSearchParams"
          :is-hide-label="true"
          layout="inline"
          button-position="right"
        />
        <ElDivider />

        <!-- 审批明细表格 -->
        <Table
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          showAction
          :data="dataList"
          :loading="loading"
          :columns="dynamicColumns"
          @register="tableRegister"
          @refresh="getList"
          :pagination="{ total }"
          row-key="Id"
        >
          <template #empty>
            <ElEmpty :description="'暂无更多数据~'" />
          </template>
          <template #button>
            <Permission permission="Create">
              <BaseButton type="default" @click="exportInstanceData" :loading="exportLoading">
                <Icon icon="vi-tdesign:tree-list" />
                <span>{{ '导出审批表单数据' }}</span>
              </BaseButton>
              <BaseButton
                type="default"
                @click="exportApprovalData"
                :loading="exportApprovalLoading"
              >
                <Icon icon="vi-tdesign:user-transmit" />
                <span>{{ '导出审批记录数据' }}</span>
              </BaseButton>
            </Permission>
          </template>
        </Table>
      </div>
      <div v-else class="empty-state">
        <ElEmpty description="请选择流程模版查看统计" />
      </div>
    </ContentWrap>

    <!-- 流程详情弹窗 -->
    <Dialog v-model="dialogDetailVisible" title="流程详情" width="80%" maxHeight="80vh">
      <WorkflowApproval ref="workflowApproval" :instanceId="selectedInstanceId" />
      <template #footer>
        <ElButton @click="dialogDetailVisible = false">关闭</ElButton>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="tsx">
import { ref, onMounted, unref, computed, reactive } from 'vue'
import {
  ElMenu,
  ElSubMenu,
  ElMenuItem,
  ElCard,
  ElTable,
  ElTableColumn,
  ElEmpty,
  ElMessage,
  ElTag,
  ElRow,
  ElStatistic
} from 'element-plus'
import { Table, TableColumn } from '@/components/Table'
import { Search } from '@/components/Search'
// 假设你有ChartComponent组件用于图表展示
import ChartComponent from './dataComponents/ChartComponent.vue'
import { getWorkflowSchemeGroupListApi } from '@/api/workflow/workflowSchemeGroup'
import { getWorkflowSchemeListApi } from '@/api/workflow/workflowScheme'
import {
  getWorkflowInstanceListApi,
  getSchemeFormDataListApi,
  exportSchemeFormData,
  getWorkflowSchemeStatisticApi,
  exportApprovalFormData
} from '@/api/workflow/workflowInstance'
import { useTable } from '@/hooks/web/useTable'
// 工具相关
import { useI18n } from '@/hooks/web/useI18n'
import { exportBlobToExcel } from '@/utils/export'
import { ResultCode } from '@/constants'
import { FormSchema } from '@/components/Form'
import WorkflowApproval from './components/workflowApproval.vue'
import { getUserListApi } from '@/api/base/user'
import { getDictionaryList } from '@/utils/dictionaryUtil'
const { t } = useI18n()

const categoryList = ref<any[]>([])
const selectedCategoryId = ref('')
const selectedScheme = ref<any>(null)
const statistics = ref<any[]>([])
const chartData = ref<any[]>([])
const tableData = ref<any[]>([])

// ================== 表格与分页 ==================
const { tableRegister, tableState, tableMethods } = useTable({
  fetchDataApi: async () => {
    const { pageSize, currentPage } = tableState
    const res = await getSchemeFormDataListApi({
      PageIndex: unref(currentPage),
      PageSize: unref(pageSize),
      SchemeId: selectedScheme?.value?.Id || '-',
      ...unref(searchParams)
    })
    return {
      list: res.Item || [],
      total: res.Total || 0
    }
  }
})

const { total, loading, dataList, pageSize, currentPage } = tableState
const { getList, getElTableExpose, delList } = tableMethods

// ================== 动态列生成 ==================
const dynamicColumns = computed(() => {
  if (!dataList.value.length) return []

  // 从第一条数据中提取所有字段作为列
  const firstRow = dataList.value[0]
  const headColumns: TableColumn[] = [
    {
      type: 'index',
      field: 'index',
      label: '序号',
      fixed: 'left',
      align: 'center'
    }
  ]
  const columns: TableColumn[] = Object.keys(firstRow).map((key) => {
    const isField = key === '审批编号'
    return {
      field: key,
      label: key,
      minWidth: getColumnWidth(key),
      slots: {
        default: getColumnSlot(key)
      },
      fixed: isField ? 'left' : false
    }
  })

  const allColumns = headColumns.concat(columns)
  console.log('动态列：', allColumns)
  return allColumns
})

// 列宽设置
const getColumnWidth = (key: string) => {
  const widthMap: Record<string, string> = {
    流转信息: '400',
    审批编号: '180',
    审批标题: '200',
    发起时间: '180',
    更新时间: '180'
  }
  const returnWidth = widthMap[key]
  if (!returnWidth) {
    const baseWidth = 100
    const increment = 60
    const threshold = 4

    // 每4个字增加60宽度
    const incrementCount = Math.ceil(key.length / threshold) - 1
    return baseWidth + incrementCount * increment
  }
  return returnWidth
}

// 列自定义插槽
const getColumnSlot = (key: string) => {
  return (scope: any) => {
    const value = scope.row[key]
    if (key === '流转信息') {
      return (
        <div class="flow-info">
          {formatFlowInfo(value).map((line: string, index: number) => (
            <span key={index} class="flow-line">
              {line}
            </span>
          ))}
        </div>
      )
    } else if (key === '审批编号') {
      return (
        <span
          onClick={() => viewWorkflowDetail(scope.row['实例ID'])}
          class={' cursor-pointer'}
          style="color:var(--el-color-primary)"
        >
          {value}
        </span>
      )
    } else if (key === '审批状态') {
      return <ElTag type={getApprovalStatusType(value)}>{value}</ElTag>
    }
    return <span>{value}</span>
  }
}

const getApprovalStatusType = (status: string) => {
  switch (status) {
    case '草稿':
      return 'warning'
    case '审批中':
      return 'primary'
    case '已完成':
      return 'success'
    case '已撤销':
      return 'info'
    case '已退回':
      return 'warning'
    case '已拒绝':
      return 'danger'
    default:
      return 'info'
  }
}

const searchSchema = reactive<FormSchema[]>([
  {
    field: 'Title',
    label: t('workflowInstance.Title'),
    component: 'Input',
    componentProps: {
      placeholder: '审批标题，支持模糊查询'
    }
  },
  {
    field: 'InstanceNo',
    label: t('workflowInstance.InstanceNo'),
    component: 'Input'
  },
  {
    field: 'StartTime',
    label: t('workflowInstance.ApplyForTime'),
    component: 'DatePicker',
    componentProps: {
      type: 'daterange',
      valueFormat: 'YYYY-MM-DD'
    }
  },
  {
    field: 'Initiators',
    label: t('workflowInstance.Initiator'),
    component: 'AdvanceSelect',
    componentProps: {
      fetchApi: getUserListApi,
      labelField: 'DisplayName',
      valueField: 'Id',
      searchField: 'DisplayName',
      pageSize: 50,
      multiple: true,
      isScrollLoad: true,
      optionSlot: (item: any) => {
        // const str = `${item.DisplayName}`
        return (
          <span>
            {item.DisplayName}
            <span style="color:var(--el-text-color-placeholder);font-size:12px;">
              （{item.DeptName || '-'} / {item.PostName || '-'}）
            </span>
          </span>
        )
      }
    }
  },
  {
    field: 'Status',
    label: t('workflowInstance.Status'),
    component: 'Select',
    componentProps: {
      options: getDictionaryList('WorkflowInstanceStatus')
    }
  }
])

// 处理流转信息的格式化显示
const formatFlowInfo = (flowInfo) => {
  if (!flowInfo) return []
  return flowInfo.split('\r\n').filter((line) => line.trim())
}

// ================== 查询参数与操作 ==================
const searchParams = ref({})
const setSearchParams = (params: any) => {
  // console.log('设置查询参数：', params)
  if (params?.StartTime) {
    params.StartTime_min = params.StartTime[0]
    params.StartTime_max = params.StartTime[1]
    delete params.StartTime
  }
  currentPage.value = 1
  searchParams.value = params
  getList()
}

// ================== 数据导出 ==================
const exportLoading = ref(false)
const exportInstanceData = async () => {
  if (!selectedScheme.value) {
    ElMessage.warning('请先选择流程模版')
    return
  }
  exportLoading.value = true
  const exportRes = await exportSchemeFormData({
    ...unref(searchParams),
    SchemeId: selectedScheme.value.Id
  })
  if (exportRes.Status == ResultCode.SUCCESS) {
    const blobData = exportRes.Item?.data
    exportBlobToExcel(blobData, selectedScheme.value.Name)
    ElMessage.success('导出成功')
  }
  exportLoading.value = false
}

// 审批记录导出
const exportApprovalLoading = ref(false)
const exportApprovalData = async () => {
  if (!selectedScheme.value) {
    ElMessage.warning('请先选择流程模版')
    return
  }
  exportApprovalLoading.value = true
  const exportRes = await exportApprovalFormData({
    ...unref(searchParams),
    SchemeId: selectedScheme.value.Id
  })
  if (exportRes.Status == ResultCode.SUCCESS) {
    const blobData = exportRes.Item?.data
    exportBlobToExcel(blobData, selectedScheme.value.Name + '-审批记录')
    ElMessage.success('导出成功')
  }
  exportApprovalLoading.value = false
}

// 加载流程分类和模版
const loadCategories = async () => {
  const { Item: groups } = await getWorkflowSchemeGroupListApi({ PageSize: 100 })
  const { Item: templates } = await getWorkflowSchemeListApi({ PageSize: 100 })
  // 分类下挂模版
  categoryList.value = (groups || []).map((cat: any) => ({
    ...cat,
    Templates: (templates || []).filter((tpl: any) => tpl.Category === cat.Id)
  }))
  // 默认选中第一个分类
  if (categoryList.value.length) {
    selectedCategoryId.value = categoryList?.value[0]?.Templates[0]?.Id

    selectedScheme.value = categoryList?.value[0]?.Templates[0] || null
    // 加载统计数据
    getSchemeStatistic()
    getList()
  }
}

const handleCategorySelect = (catId: string) => {
  selectedCategoryId.value = catId
  selectedScheme.value = null
}

// 统计面板大数据
const schemeStatistic = ref()
const getSchemeStatistic = async () => {
  const res = await getWorkflowSchemeStatisticApi({ SchemeId: selectedScheme.value?.Id })
  if (res.Status == ResultCode.SUCCESS) {
    schemeStatistic.value = res.Item || {}
  }
}

// 分类变更时
const handleTemplateSelect = async (cat: any, tpl: any) => {
  selectedScheme.value = tpl
  // 加载统计数据
  getSchemeStatistic()
  getList()
}

// ================== 流程详情 ==================
const dialogDetailVisible = ref(false)
const selectedInstanceId = ref<string>('')
const viewWorkflowDetail = (instanceId: string) => {
  selectedInstanceId.value = instanceId
  // 打开流程详情页
  dialogDetailVisible.value = true
}

onMounted(() => {
  loadCategories()
})
</script>

<style scoped lang="less">
.workflow-data-center {
  display: flex;
}
.data-center-sidebar {
  // --el-card-padding: 0;
  :deep(.el-card__body) {
    padding: 0;
  }
}
.category-menu {
  border: none;
  background: none;
}
.scheme-icon {
  width: 25px;
  height: 25px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 20%;
  margin-right: 6px;
  .el-icon {
    margin: 0px;
  }
}
.statistics-header {
  display: flex;
  font-size: 16px;
  margin-bottom: 18px;
  align-items: flex-end;
  .template-title {
    font-weight: bold;
  }
  .template-desc {
    font-size: 13px;
    color: var(--el-text-color-placeholder);
    padding-left: 10px;
  }
}
:deep(.flow-info) {
  color: var(--el-color-primary);
}
.statistics-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  .stat-cards {
    background-color: var(--app-content-bg-color);
    padding: 10px 20px;
    width: 200px;
    border-radius: 6px;
    text-align: left;
    display: flex;
    flex-direction: column;
    gap: 5px;
    .stat-label {
      font-size: 12px;
      color: #606266;
    }
    .stat-value {
      color: #303133;
      font-size: 20px;
      font-weight: 600;
    }
  }
}
</style>
