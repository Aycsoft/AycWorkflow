<template>
  <ContentWrap :title="t('workflowScheme.TableComment')">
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
  getWorkflowSchemeListApi,
  createWorkflowSchemeApi,
  updateWorkflowSchemeApi,
  batchDeleteWorkflowSchemeApi
} from '@/api/workflow/workflowScheme'
import type { WorkflowSchemeInfo } from '@/api/workflow/workflowScheme/types'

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
    const res = await getWorkflowSchemeListApi({
      PageIndex: unref(currentPage),
      PageSize: unref(pageSize),
      ...unref(searchParams)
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
    field: 'Name',
    label: t('workflowScheme.Name')
  },
  {
    field: 'Icon',
    label: t('workflowScheme.Icon')
  },
  {
    field: 'IconColor',
    label: t('workflowScheme.IconColor')
  },
  {
    field: 'IconBg',
    label: t('workflowScheme.IconBg')
  },
  {
    field: 'Category',
    label: t('workflowScheme.Category')
  },
  {
    field: 'DesignFormId',
    label: t('workflowScheme.DesignFormId')
  },
  {
    field: 'DesignProcessId',
    label: t('workflowScheme.DesignProcessId')
  },
  {
    field: 'Status',
    label: t('workflowScheme.Status')
  },
  {
    field: 'IsDeleted',
    label: t('workflowScheme.IsDeleted'),
    slots: {
      default: (data: any) => formatStatus(data.row.StatusCode)
    }
  },
  {
    field: 'Creator',
    label: t('workflowScheme.Creator')
  },
  {
    field: 'Updator',
    label: t('workflowScheme.Updator')
  },
  {
    field: 'Version',
    label: t('workflowScheme.Version')
  },
  {
    field: 'action',
    label: t('form.action'),
    search: { hidden: true },
    table: {
      width: 240,
      slots: {
        default: (data: any) => {
          const row = data.row as WorkflowSchemeInfo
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
    field: 'Name',
    label: t('workflowScheme.Name'),
    component: 'Input'
  },
  {
    field: 'Icon',
    label: t('workflowScheme.Icon'),
    component: 'Input'
  },
  {
    field: 'IconColor',
    label: t('workflowScheme.IconColor'),
    component: 'Input'
  },
  {
    field: 'IconBg',
    label: t('workflowScheme.IconBg'),
    component: 'Input'
  },
  {
    field: 'Category',
    label: t('workflowScheme.Category'),
    component: 'Input'
  },
  {
    field: 'DesignFormId',
    label: t('workflowScheme.DesignFormId'),
    component: 'Input'
  },
  {
    field: 'DesignProcessId',
    label: t('workflowScheme.DesignProcessId'),
    component: 'Input'
  },
  {
    field: 'Status',
    label: t('workflowScheme.Status'),
    component: 'RadioGroup',
    componentProps: { options: [] },
    optionApi: async () => {}
  },
  {
    field: 'IsDeleted',
    label: t('workflowScheme.IsDeleted'),
    component: 'Switch',
    componentProps: {
      options: optionsDefault
    }
  },
  {
    field: 'Creator',
    label: t('workflowScheme.Creator'),
    component: 'Input'
  },
  {
    field: 'Updator',
    label: t('workflowScheme.Updator'),
    component: 'Input'
  },
  {
    field: 'Version',
    label: t('workflowScheme.Version'),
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

const openDialog = (row: WorkflowSchemeInfo, type: string) => {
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
      const res = await updateWorkflowSchemeApi(formData)
      if (res) ElMessage.success(t('form.updateSuccess'))
    } else {
      const res = await createWorkflowSchemeApi(formData)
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
</script>
