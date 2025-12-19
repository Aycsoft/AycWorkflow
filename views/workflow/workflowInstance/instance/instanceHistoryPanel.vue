<template>
  <div class="draft-list-layout">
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
    >
      <template #button>
        <div class="draft-list-header">
          <ElButton v-if="showBackButton" class="mr-3" type="default" @click="$emit('back')" circle>
            <Icon icon="vi-ep:arrow-left" />
          </ElButton>
          <span class="draft-list-title">{{ title }}</span>
          <div class="header-actions">
            <slot name="header-actions"></slot>
          </div>
        </div>
      </template>
    </Table>
  </div>
</template>

<script setup lang="tsx">
import { ref, onMounted, unref, reactive, computed } from 'vue'
import { ElTable, ElTableColumn, ElButton, ElTag, ElMessage, ElAvatar } from 'element-plus'
import {
  getMyDraftsApi,
  updateDraftApi,
  submitDraftApi,
  batchDeleteWorkflowInstanceApi
} from '@/api/workflow/workflowInstance'
import { formatToDateTime, getDurationText, getTimeAgoAccurate } from '@/utils/dateUtil'
import { Table, TableColumn } from '@/components/Table'
import { useTable } from '@/hooks/web/useTable'
import { Permission } from '@/components/Permission'
import { BaseButton } from '@/components/Button'
import { template } from 'lodash-es'
import Icon from '@/components/Icon/src/Icon.vue'
import { TryGetFormRealValue } from '../utils/workflowHelper'
import { useI18n } from '@/hooks/web/useI18n'
import { advancedTextParser } from '@/utils'
import defaultAvatar from '@/assets/imgs/avatar.png'
import { useClipboard } from '@/hooks/web/useClipboard'

interface Props {
  title?: string
  showBackButton?: boolean
  fetchApi?: Function
  deleteApi?: Function
  customColumns?: TableColumn[]
}

const props = withDefaults(defineProps<Props>(), {
  title: '草稿记录',
  showBackButton: true,
  fetchApi: getMyDraftsApi,
  deleteApi: batchDeleteWorkflowInstanceApi
})

const { t } = useI18n()
const { copy, copied, text, isSupported } = useClipboard()

const draftList = ref([])
const editDialogVisible = ref(false)
const currentDraft = ref<any>(null)

// ================== 表格与分页 ==================
const searchParams = ref({})
const { tableRegister, tableState, tableMethods } = useTable({
  fetchDataApi: async () => {
    const { pageSize, currentPage } = tableState
    const res = await props.fetchApi({
      PageIndex: unref(currentPage),
      PageSize: unref(pageSize),
      ...unref(searchParams)
    })
    return {
      list: res.Item || [],
      total: res.Total || 0
    }
  },
  fetchDelApi: async () => !!(await props.deleteApi(unref(ids)))
})

const { total, loading, dataList, pageSize, currentPage } = tableState
const { getList, getElTableExpose, delList } = tableMethods

const defaultColumns: TableColumn[] = [
  // {
  //   field: 'selection',
  //   type: 'selection'
  // },
  {
    field: 'index',
    label: '序号',
    type: 'index'
  },
  // {
  //   field: 'Title',
  //   label: '标题'
  // },
  // {
  //   field: 'UpdateTime',
  //   label: '更新时间'
  // },
  {
    field: 'InstanceNo',
    label: t('workflowInstance.Title'),
    minWidth: 180,
    width: 300,
    slots: {
      default: (data: any) => {
        const temp_row = data.row
        return (
          <div class={'instance-info-panel'}>
            <div class={'instance-title status' + temp_row?.Status}>
              {temp_row?.Title}
              <div
                class={'instance-info cursor-pointer'}
                style="font-weight: 400;font-size:12px;"
                onClick={() => {
                  copy(temp_row?.InstanceNo)
                  ElMessage.success(t('common.copySuccess'))
                }}
              >
                <span class={'instance-desc'}>审批编号：</span>
                <span class={'instance-desc'}>{temp_row?.InstanceNo}</span>
              </div>
            </div>
          </div>
        )
      }
    }
  },
  // {
  //   field: 'Summary',
  //   label: t('workflowInstance.Summary'),
  //   minWidth: 180,
  //   slots: {
  //     default: (data: any) => {
  //       const temp_row = data.row
  //       const summarys = advancedTextParser(temp_row?.Summary)
  //       // 遍历数据
  //       const temp = summarys?.map((tempItem: any, index: number) => (
  //         <div class="form-field-row" key={index}>
  //           <span class="form-field-label">{tempItem.title}：</span>
  //           <span class="form-field-value">{TryGetFormRealValue(tempItem.value)}</span>
  //         </div>
  //       ))
  //       return <div class="form-fields">{temp}</div>
  //     }
  //   }
  // },
  {
    field: 'CreateTime',
    label: t('workflowInstance.CreateTime'),
    minWidth: 180,
    width: 250,
    slots: {
      default: (data: any) => {
        const temp_row = data.row
        return <span class={'instance-value'}>{temp_row?.StartTime}</span>
      }
    }
  },
  {
    field: 'Status',
    label: t('workflowInstance.Status'),
    minWidth: 120,
    slots: {
      default: (data: any) => {
        const temp_row = data.row
        let tempEelement: any = null
        switch (temp_row.Status) {
          case 0:
            tempEelement = (
              <div>
                <ElTag type="warning" effect="dark">
                  {t('workflowInstance.Status0')}
                </ElTag>
                <div class={'approval-panel'}>
                  <span class={'approval-tip'}>草稿已存留：</span>
                  <span class={'approval-draft'}>
                    {getDurationText(temp_row.StartTime, new Date())}
                  </span>
                </div>
              </div>
            )
            break
          default:
            tempEelement = <>未知状态</>
            break
        }
        return <div class={' cursor-pointer'}>{tempEelement}</div>
        // return formatStatus(data.row.Status)
      }
    }
  },
  {
    field: 'action',
    label: '操作',
    slots: {
      default: (data: any) => {
        const row = data.row as any
        return (
          <div class={'draft-action'}>
            <BaseButton type="text" size="small" onClick={() => editDraft(row)}>
              <Icon icon="vi-ant-design:edit-twotone" />
              <span>编辑</span>
            </BaseButton>
            <BaseButton type="danger" size="small" text onClick={() => delData(row)}>
              <Icon icon="vi-ant-design:delete-twotone" />
              <span>删除</span>
            </BaseButton>
          </div>
        )
      }
    }
  }
]

const emit = defineEmits(['back', 'open-draft', 'edit', 'delete'])
const editDraft = (draft) => {
  emit('open-draft', draft)
  emit('edit', draft)
}

// ================== 删除与导出 ==================
const delLoading = ref(false)
const ids = ref<any[]>([])

const tableColumns = computed(() => {
  return props.customColumns || defaultColumns
})

const delData = async (row?: any) => {
  const elTableExpose = await getElTableExpose()
  ids.value = row ? [row.Id] : elTableExpose?.getSelectionRows().map((v: any) => v.Id) || []
  if (!ids.value.length) return
  delLoading.value = true
  emit('delete', { ids: ids.value, row })
  await delList(unref(ids).length).finally(() => {
    delLoading.value = false
  })
}
</script>

<style scoped lang="less">
.draft-list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  // margin-bottom: 18px;
}
.draft-list-title {
  font-size: 16px;
  font-weight: bold;
  // padding-left: 16px;
}
// 审批人
:deep(.approval-panel) {
  font-size: 12px;
  padding-top: 6px;
  .approval-tip {
    color: var(--el-text-color-placeholder);
    display: block;
  }
  .approval-draft {
    // color: var(--el-color-primary);
  }
}
:deep(.draft-action) {
  .el-icon {
    top: 0;
  }
}
</style>
