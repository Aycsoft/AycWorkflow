<template>
  <ContentWrap :title="t('workflowCcRecord.TableComment')">
    <Search
      :schema="searchSchema"
      @reset="setSearchParams"
      @search="setSearchParams"
      layout="inline"
      button-position="right"
    />
    <ElDivider />

    <Table
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      showAction
      :columns="tableColumns"
      :data="dataList"
      :loading="loading"
      @register="tableRegister"
      @refresh="getList"
      :pagination="{ total }"
      row-key="Id"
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
    </Table>
  </ContentWrap>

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
</template>

<script setup lang="tsx">
// ================== 导入 ==================
import { ref, unref, reactive } from 'vue'
import { ElDivider, ElMessage, ElTag } from 'element-plus'
import { ContentWrap } from '@/components/ContentWrap'
import { Table } from '@/components/Table'
import { Search } from '@/components/Search'
import { BaseButton } from '@/components/Button'
import Permission from '@/components/Permission/src/Permission.vue'
import handleForm from './components/handleForm.vue'
import { useTable } from '@/hooks/web/useTable'
import { FormSchema } from '@/components/Form'
import { TableColumn } from '@/components/TableEditable'

// 接口，数据实体相关
import {
  getWorkflowCcRecordListApi,
  createWorkflowCcRecordApi,
  updateWorkflowCcRecordApi,
  batchDeleteWorkflowCcRecordApi
} from '@/api/workflow/workflowCcRecord'
import type { WorkflowCcRecordInfo } from '@/api/workflow/workflowCcRecord/types'

// 缓存,字典,选项相关
import { optionsDefault, formatStatus } from '@/utils/optionFormat'
import { useOptionCacheStore } from '@/store/modules/optionCache'

// 工具相关
import { useI18n } from '@/hooks/web/useI18n'
const { t } = useI18n()
const optionCache = useOptionCacheStore()

// ================== 表格与分页 ==================
const { tableRegister, tableState, tableMethods } = useTable({
  fetchDataApi: async () => {
    const { pageSize, currentPage } = tableState
    const res = await getWorkflowCcRecordListApi({
      PageIndex: unref(currentPage),
      PageSize: unref(pageSize),
      ...unref(searchParams)
    })
    return {
      list: res.Item || [],
      total: res.Total || 0
    }
  },
  fetchDelApi: async () => !!(await batchDeleteWorkflowCcRecordApi(unref(ids)))
})

const { total, loading, dataList, pageSize, currentPage } = tableState
const { getList, getElTableExpose, delList } = tableMethods

// ================== 自定义数据缓存 ==================

// ================== CRUD 配置 ==================
const tableColumns = reactive<TableColumn[]>([
  {
    field: 'selection',
    type: 'selection'
  },
  {
    field: 'index',
    label: t('form.serialNumber'),
    type: 'index'
  },
  {
    field: 'InstanceId',
    label: t('workflowCcRecord.InstanceId')
  },
  {
    field: 'CcUserName',
    label: t('workflowCcRecord.CcUserName')
  },
  {
    field: 'CcNodeId',
    label: t('workflowCcRecord.CcNodeId')
  },
  {
    field: 'CcTime',
    label: t('workflowCcRecord.CcTime')
  },
  {
    field: 'IsRead',
    label: t('workflowCcRecord.IsRead'),
    slots: {
      default: (data: any) => formatStatus(data.row.StatusCode)
    }
  },
  {
    field: 'ReadTime',
    label: t('workflowCcRecord.ReadTime')
  },
  {
    field: 'action',
    label: t('form.action'),
    search: { hidden: true },
    table: {
      width: 240,
      slots: {
        default: (data: any) => {
          const row = data.row as WorkflowCcRecordInfo
          return (
            <>
              <Permission permission="Update">
                <BaseButton type="primary" onClick={() => openDialog(row, 'edit')}>
                  {t('form.edit')}
                </BaseButton>
              </Permission>
              <Permission permission="Read">
                <BaseButton type="success" onClick={() => openDialog(row, 'detail')}>
                  {t('form.detail')}
                </BaseButton>
              </Permission>
              <Permission permission="Delete">
                <BaseButton type="danger" onClick={() => delData(row)}>
                  {t('form.delete')}
                </BaseButton>
              </Permission>
            </>
          )
        }
      }
    }
  }
])

const searchSchema = reactive<FormSchema[]>([
  {
    field: 'InstanceId',
    label: t('workflowCcRecord.InstanceId'),
    component: 'Input'
  },
  {
    field: 'CcUserName',
    label: t('workflowCcRecord.CcUserName'),
    component: 'Input'
  },
  {
    field: 'CcNodeId',
    label: t('workflowCcRecord.CcNodeId'),
    component: 'Input'
  },
  {
    field: 'CcTime',
    label: t('workflowCcRecord.CcTime'),
    component: 'DatePicker',
    componentProps: { type: 'date' }
  },
  {
    field: 'IsRead',
    label: t('workflowCcRecord.IsRead'),
    component: 'Switch',
    componentProps: {
      options: optionsDefault
    }
  },
  {
    field: 'ReadTime',
    label: t('workflowCcRecord.ReadTime'),
    component: 'DatePicker',
    componentProps: { type: 'date' }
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
const dialogVisible = ref(false)
const dialogTitle = ref('')
const currentRow = ref<WorkflowCcRecordInfo>()
const actionType = ref('')
const handleFormRef = ref()
const saveLoading = ref(false)

const openAddDialog = () => {
  dialogTitle.value = t('form.add')
  currentRow.value = undefined
  dialogVisible.value = true
  actionType.value = ''
}

const openDialog = (row: WorkflowCcRecordInfo, type: string) => {
  dialogTitle.value = type === 'edit' ? t('form.edit') : t('form.detail')
  actionType.value = type
  currentRow.value = row
  dialogVisible.value = true
}

const save = async () => {
  const handleForm = unref(handleFormRef)
  const formData = await handleForm?.submit()
  if (!formData) return
  saveLoading.value = true
  try {
    if (actionType.value === 'edit') {
      formData.Id = currentRow.value?.Id
      const res = await updateWorkflowCcRecordApi(formData)
      if (res) ElMessage.success(t('form.updateSuccess'))
    } else {
      const res = await createWorkflowCcRecordApi(formData)
      if (res) ElMessage.success(t('form.addSuccess'))
    }
    // currentPage.value = 1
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

const delData = async (row?: WorkflowCcRecordInfo) => {
  const elTableExpose = await getElTableExpose()
  ids.value = row
    ? [row.Id]
    : elTableExpose?.getSelectionRows().map((v: WorkflowCcRecordInfo) => v.Id) || []
  if (!ids.value.length) return
  delLoading.value = true
  await delList(unref(ids).length).finally(() => {
    delLoading.value = false
  })
}
</script>
