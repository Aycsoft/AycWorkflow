<template>
  <div class="flex w-100% h-100%">
    <ContentWrap :title="'审批中心'" class="w-250px">
      <div class="flex justify-center items-center">
        <ElInput class="flex-[2]" placeholder="搜索流程" clearable />
      </div>
      <!-- <ElTabs v-model="activeTab" class="tabs-container" tab-position="left">
        <ElTabPane label="待处理" name="pending" />
        <ElTabPane label="已处理" name="processed" />
        <ElTabPane label="我发起的" name="initiated" />
        <ElTabPane label="抄送我的" name="cc" />
      </ElTabs> -->
      <div class="custom-segmented">
        <ElSegmented
          v-model="activeTab"
          :options="statusOptions"
          direction="vertical"
          block
          @change="handleChangeSearchType"
        >
          <template #default="scope">
            <div class="relative">
              <div class="status-item">
                <Icon :size="20" :icon="scope.item.icon" />
                <!-- <ElImage :src="qewq" style="width: 20px; height: 20px" /> -->
                <span>{{ scope.item.label }}</span>
                <span v-if="scope.item.count > 0">
                  <!-- {{ scope.item.count }} -->
                  <ElTag class="status-count" effect="dark" round type="danger">
                    {{ scope.item.count }}
                  </ElTag>
                </span>
              </div>
            </div>
            <!-- <div class="absolute right-[-10px] top-[-10px]">
              <ElTag effect="dark" round type="danger">{{ pendingCount }}</ElTag>
            </div> -->
          </template>
        </ElSegmented>
      </div>
    </ContentWrap>
    <ContentWrap class="flex-[3] ml-20px">
      <Search
        :schema="searchSchema"
        @reset="setSearchParams"
        @search="setSearchParams"
        label-position="top"
        :is-hide-label="true"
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
        height="calc(100vh - 400px)"
        @row-click="
          (row) => {
            // console.log(row)
            // viewWorkflowDetail(row.Id)
          }
        "
      >
        <template #empty>
          <ElEmpty :description="activeTab == '1' ? '没有需要处理的流程~' : '暂无更多数据~'" />
        </template>
        <template #button>
          <Permission permission="Create">
            <BaseButton type="default" @click="openCreateInstanceDialog">
              <Icon icon="vi-tdesign:add-circle" />
              <span>{{ '发起流程' }}</span>
            </BaseButton>
            <BaseButton
              v-if="activeTab == 4"
              type="primary"
              @click="
                () => {
                  handleReadAll()
                }
              "
              :loading="readAllLoading"
            >
              <Icon icon="vi-ant-design:read-outlined" />
              <span>{{ '一键已读' }}</span>
            </BaseButton>
            <!-- <BaseButton type="default" @click="exportInstanceData" :loading="exportLoading">
              <Icon icon="vi-ant-design:file-excel-twotone" />
              <span>{{ '导出数据' }}</span>
            </BaseButton> -->
          </Permission>
        </template>
      </Table>
    </ContentWrap>
  </div>

  <!-- 原始表单操作 -->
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

  <!-- 发起流程弹窗 -->
  <Dialog v-model="dialogCreateVisible" :title="dialogCreateTitle" width="80%" maxHeight="80vh">
    <InstanceDialog
      ref="createInstanceDialogRef"
      :initial-panel="reSubmitInstance ? 'form' : 'select'"
      :re-submit-instance="reSubmitInstance"
      :edit-draft-instance="currentEditDraft"
      @confirm="handleCreateInstanceConfirm"
      @save-draft="handleCreateInstanceSaveDraft"
      @update-draft="handleUpdateDraft"
      @submit-draft="handleSubmitDraft"
      @close="closeInstanceForm"
    />
  </Dialog>

  <!-- 流程详情弹窗 -->
  <Dialog v-model="dialogDetailVisible" title="流程详情" width="80%" maxHeight="80vh">
    <WorkflowApproval
      ref="workflowApproval"
      :instanceId="selectedInstanceId"
      @submitSuccess="handleSubmitSuccess"
      @reflash="loadWorkflowApproval"
    />
    <template #footer>
      <ElButton v-if="hasAvailableActions('DELETE')" type="danger" @click="handleAction('DELETE')">
        <Icon icon="vi-ant-design:delete-twotone" />
        <span>删除</span>
      </ElButton>
      <ElButton v-if="hasAvailableActions('CANCEL')" @click="handleAction('CANCEL')">
        <Icon icon="vi-ant-design:close-circle-twotone" />
        <span>撤销</span>
      </ElButton>
      <ElButton v-if="hasAvailableActions('RETURN')" @click="handleAction('RETURN')">
        <Icon icon="vi-ant-design:delivered-procedure-outlined" />
        <span>退回</span>
      </ElButton>
      <ElButton v-if="hasAvailableActions('TRANSFER')" @click="handleAction('TRANSFER')">
        <Icon icon="vi-ant-design:user-switch-outlined" />
        <span>转交</span>
      </ElButton>
      <ElButton v-if="hasAvailableActions('REFUSE')" type="danger" @click="handleAction('REFUSE')">
        <Icon icon="vi-ant-design:minus-circle-twotone" />
        <span>拒绝</span>
      </ElButton>
      <ElButton v-if="hasAvailableActions('AGREE')" type="primary" @click="handleAction('AGREE')">
        <Icon icon="vi-ant-design:check-circle-twotone" />
        <span>同意</span>
      </ElButton>
      <ElButton @click="dialogDetailVisible = false">关闭</ElButton>
    </template>
  </Dialog>
</template>

<script setup lang="tsx">
// ================== 导入 ==================
//#region  导入数据
import { ref, unref, reactive, computed, watch } from 'vue'
import { ElAvatar, ElDivider, ElImage, ElLink, ElMessage, ElTag, ElSegmented } from 'element-plus'
import { ContentWrap } from '@/components/ContentWrap'
import { Table } from '@/components/Table'
import { Search } from '@/components/Search'
import { BaseButton } from '@/components/Button'
import Permission from '@/components/Permission/src/Permission.vue'
import handleForm from './components/handleForm.vue'
import { useTable } from '@/hooks/web/useTable'
import { FormSchema } from '@/components/Form'
import { TableColumn } from '@/components/TableEditable'
import { useRoute, useRouter } from 'vue-router'
const route = useRoute()
const router = useRouter()

// 接口，数据实体相关
import {
  getWorkflowInstanceListApi,
  createWorkflowInstanceApi,
  updateWorkflowInstanceApi,
  batchDeleteWorkflowInstanceApi,
  getAvailableActionsApi,
  exportSchemeFormData,
  getWorkflowInstanceApprovalListApi,
  getPendingCountApi,
  getCcUnReadCount,
  markAllAsReadApi
} from '@/api/workflow/workflowInstance'
import type { WorkflowInstanceInfo } from '@/api/workflow/workflowInstance/types'

// 缓存,字典,选项相关
import { optionsDefault, formatStatus } from '@/utils/optionFormat'
import { useOptionCacheStore } from '@/store/modules/optionCache'

// 工具相关
import { useI18n } from '@/hooks/web/useI18n'
const { t } = useI18n()
// 用户信息
import { useUserStore } from '@/store/modules/user'
const userStore = useUserStore()
// ================== 用户数据 ==================
const userInfo = computed(() => userStore.getUserInfo || {})

import { advancedTextParser } from '@/utils'
import WorkflowApproval from './components/workflowApproval.vue'
import row from '@/components/FormCreateDesigner/config/rule/row'
import { ResultCode } from '@/constants'
import { exportBlobToExcel } from '@/utils/export'
import defaultAvatar from '@/assets/imgs/avatar.png'
import { getDurationText, getTimeAgoAccurate } from '@/utils/dateUtil'
import eventBus from '@/utils/eventBus'

import { useClipboard } from '@/hooks/web/useClipboard'
import Icon from '@/components/Icon/src/Icon.vue'
import { getNodeUserAvatar, TryGetFormRealValue } from './utils/workflowHelper'
import { getUserListApi } from '@/api/base/user'
import { getDictionaryList } from '@/utils/dictionaryUtil'
import { Dropdown } from '@/components/Dropdown'
import { UserAvatar } from '@/components/UserAvatar'
import InstanceDialog from './instance/instanceDialog.vue'
const { copy, copied, text, isSupported } = useClipboard()

const optionCache = useOptionCacheStore()
// 在组件中接收

//#endregion

const props = defineProps({
  defaultActiveTab: {
    type: [String, Number],
    default: () => ''
  },
  openInstanceId: {
    type: [String],
    default: () => ''
  }
})

//#region 表格渲染
// ================== 表格与分页 ==================
const { tableRegister, tableState, tableMethods } = useTable({
  fetchDataApi: async () => {
    // 请求待处理数量
    await getInstancePendingCount()
    await getInstanceCcUnReadCount()
    const { pageSize, currentPage } = tableState
    const res = await getWorkflowInstanceApprovalListApi({
      PageIndex: unref(currentPage),
      PageSize: unref(pageSize),
      ...unref(searchParams),
      ...unref(customSearchParams)
    })

    return {
      list: res.Item || [],
      total: res.Total || 0
    }
  },
  fetchDelApi: async () => !!(await batchDeleteWorkflowInstanceApi(unref(ids)))
})

const { total, loading, dataList, pageSize, currentPage } = tableState
const { getList, getElTableExpose, delList } = tableMethods

// ================== 自定义数据缓存 ==================

// ================== CRUD 配置 ==================
const tableColumns = reactive<TableColumn[]>([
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
                {temp_row.CcId ? (
                  <div class={'instance-desc'}>
                    {/* 是抄送 */}
                    <span>
                      抄送流程 -{' '}
                      {temp_row?.IsRead == 1 ? (
                        <ElTag type="success" size="small" effect="light" round>
                          已读
                        </ElTag>
                      ) : (
                        <ElTag type="warning" size="small" effect="light" round>
                          未读
                        </ElTag>
                      )}
                    </span>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        )
      }
    }
  },
  {
    field: 'Summary',
    label: t('workflowInstance.Summary'),
    minWidth: 180,
    slots: {
      default: (data: any) => {
        const temp_row = data.row
        const summarys = advancedTextParser(temp_row?.Summary)
        // 遍历数据
        const temp = summarys?.map((tempItem: any, index: number) => (
          <div class="form-field-row" key={index}>
            <span class="form-field-label">{tempItem.title}：</span>
            <span class="form-field-value">{TryGetFormRealValue(tempItem.value)}</span>
          </div>
        ))
        return <div class="form-fields">{temp}</div>
      }
    }
  },
  {
    field: 'Initiator',
    label: t('workflowInstance.Initiator'),
    minWidth: 180,
    width: 250,
    slots: {
      default: (data: any) => {
        const temp_row = data.row
        return (
          <div class={'instance-info-panel'}>
            <div class={'instance-info'}>
              <span class={'instance-desc'}>发起人：</span>
              <span class={'instance-value'}>
                {/* <ElAvatar
                  style={'position: relative; top:3px; margin-right: 6px'}
                  size={18}
                  src={temp_row?.InitiatorAvatar || defaultAvatar}
                /> */}
                {/* <ElImage
                  class="instance-avatar"
                  src={getNodeUserAvatar(temp_row?.InitiatorAvatar, temp_row?.InitiatorSex)}
                /> */}
                <UserAvatar
                  size={30}
                  radius={4}
                  class={'instance-avatar'}
                  data={{
                    avatar: temp_row?.InitiatorAvatar,
                    name: temp_row?.InitiatorName,
                    sex: temp_row?.InitiatorSex
                  }}
                />
                <span style="color:var(--el-color-primary)">{temp_row?.InitiatorName}</span>
                <span style="color:var(--el-text-color-placeholder)"> / </span>
                {temp_row?.InitiatorDept}
              </span>
            </div>
            <div class={'instance-info'}>
              <span class={'instance-desc'}>发起时间：</span>
              <span class={'instance-value'}>{temp_row?.StartTime}</span>
            </div>
          </div>
        )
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
          case 1:
            tempEelement = (
              <div onClick={() => viewWorkflowDetail(temp_row.Id)}>
                <ElTag type="primary" effect="dark">
                  {temp_row.CurrentNodeName + ' - ' + t('workflowInstance.Status1')}
                </ElTag>
                <div class={'approval-panel'}>
                  <span class={'approval-tip'}>当前审批人：</span>
                  <span class={'approval-user'}>{temp_row.CurrentAssigneeName}</span>
                </div>
                <div class={'approval-panel'}>
                  <span class={'approval-tip'}>
                    最近更新：{getTimeAgoAccurate(temp_row.UpdateTime) || '--'}
                  </span>
                </div>
              </div>
            )
            break
          case 2:
            tempEelement = (
              <div>
                <ElTag type="success" effect="dark">
                  {t('workflowInstance.Status2')}
                </ElTag>
                <div class={'approval-panel'}>
                  <span class={'approval-tip'}>审批完成时间：</span>
                  <span class={'approval-time'}>{temp_row.EndTime}</span>
                </div>
              </div>
            )
            break
          case 3:
            tempEelement = (
              <div>
                <ElTag type="info" effect="dark">
                  {t('workflowInstance.Status3')}
                </ElTag>
                <div class={'approval-panel'}>
                  <span class={'approval-tip'}>撤销原因：</span>
                  <span class={'approval-cancel'}>{temp_row.Remark || '--'}</span>
                </div>
              </div>
            )
            break
          case 4:
            tempEelement = (
              <div onClick={() => viewWorkflowDetail(temp_row.Id)}>
                <ElTag type="warning" effect="dark">
                  {t('workflowInstance.Status4')}至节点 - {temp_row.CurrentNodeName}
                </ElTag>
                <div class={'approval-panel'}>
                  <span class={'approval-tip'}>退回至审批人：</span>
                  <span class={'approval-user'}>{temp_row.CurrentAssigneeName}</span>
                </div>
                <div class={'approval-panel'}>
                  <span class={'approval-tip'}>退回原因：</span>
                  <span class={'approval-return'}>{temp_row.Remark || '--'}</span>
                </div>
              </div>
            )
            break
          case 5:
            tempEelement = (
              <div>
                <ElTag type="danger" effect="dark">
                  {t('workflowInstance.Status5')}
                </ElTag>
                <div class={'approval-panel'}>
                  <span class={'approval-tip'}>拒绝原因：</span>
                  <span class={'approval-error'}>{temp_row.Remark || '--'}</span>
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
    label: t('form.action'),
    slots: {
      default: (data: any) => {
        const row = data.row
        const dropdownActions: any = []
        if (row.Status == 0) {
          // 草稿
          dropdownActions.push({
            label: '编辑草稿',
            permission: 'Read',
            onClick: (row) => editDraft(row)
          })
        }
        if (hasReSubmitPermission(row) == 1) {
          dropdownActions.push({
            label: '重新提交',
            permission: 'Read',
            onClick: (row) => openReSubmitForm(row)
          })
        }
        if (row.Status == 0 || row.Status == 3) {
          dropdownActions.push({
            label: t('form.delete'),
            color: '#f53f3f',
            divided: true,
            permission: 'Read',
            onClick: (row) => delData(row)
          })
        }
        return (
          <div class={'approval-action-button'}>
            <Permission permission="Read">
              {hasApprovalPermission(row) == 1 ? (
                <BaseButton type="text" onClick={() => viewWorkflowDetail(row.Id)}>
                  <Icon icon="vi-ant-design:audit-outlined" />
                  <span>审批</span>
                </BaseButton>
              ) : hasApprovalPermission(row) == 2 ? (
                <BaseButton type="text" onClick={() => viewWorkflowDetail(row.Id)}>
                  <Icon icon="vi-ant-design:eye-outlined" />
                  <span>流程进度</span>
                </BaseButton>
              ) : (
                <BaseButton type="info" text onClick={() => viewWorkflowDetail(row.Id)}>
                  <Icon icon="vi-ant-design:deployment-unit-outlined" />
                  <span>流程详情</span>
                </BaseButton>
              )}
              {/* {hasReplayPermission(row) == 1 ? (
                <BaseButton type="warning" text onClick={() => viewWorkflowDetail(row.Id)}>
                  <Icon icon="vi-tdesign:edit-2" />
                  <span>重新提交</span>
                </BaseButton>
              ) : null} */}
            </Permission>
            {dropdownActions.length > 0 ? (
              <Dropdown
                icon="ep:more-filled"
                iconSize={13}
                trigger="hover"
                iconColor="var(--el-color-primary)"
                actions={dropdownActions}
                class={'relative top-1'}
                row={row}
              />
            ) : null}
          </div>
        )
      }
    }
  }
])

const shortcuts = [
  {
    text: '近一周',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setDate(start.getDate() - 7)
      return [start, end]
    }
  },
  {
    text: '近一个月',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setMonth(start.getMonth() - 1)
      return [start, end]
    }
  },
  {
    text: '近三个月',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setMonth(start.getMonth() - 3)
      return [start, end]
    }
  }
]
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
      valueFormat: 'YYYY-MM-DD',
      shortcuts: shortcuts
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

//#endregion

// ================== 搜索相关 ==================
const activeTab = ref<string | number>('')
const statusOptions = ref([
  {
    label: '全部',
    value: '',
    icon: 'vi-ant-design:unordered-list-outlined'
  },
  {
    label: '待我处理',
    value: 1,
    icon: 'vi-ant-design:clock-circle-outlined',
    count: 0
  },
  {
    label: '已处理的',
    value: 2,
    icon: 'vi-ant-design:check-circle-outlined'
  },
  {
    label: '我发起的',
    value: 3,
    icon: 'vi-ant-design:edit-outlined'
  },
  {
    label: '抄送我的',
    value: 4,
    icon: 'vi-ant-design:copy-outlined'
  }
  // {
  //   label: '我的草稿',
  //   value: '0',
  //   icon: 'vi-ant-design:file-text-outlined'
  // }
])

const customSearchParams = ref({})
const handleChangeSearchType = (value: number | undefined) => {
  const params: any = { SearchStatusType: value }
  setCustomSearchParams(params)
}
const setCustomSearchParams = (params: any) => {
  currentPage.value = 1
  customSearchParams.value = params
  getList()
}

const hasApprovalPermission = (row: WorkflowInstanceInfo) => {
  // return availableActions.value.includes(action)
  if (row.Status == 1 || row.Status == 4) {
    if (isUserIdExist(row.CurrentAssignee, userInfo.value.Id)) {
      return 1
    } else {
      return 2
    }
  } else {
    return 0
  }
}
const hasReSubmitPermission = (row: WorkflowInstanceInfo) => {
  if (row.Initiator == userInfo.value.Id && (row.Status == 3 || row.Status == 5)) {
    return 1
  } else {
    return 0
  }
}

const isUserIdExist = (userIds: string | undefined, userId: string | undefined) => {
  const idArray = userIds?.split(',')
  return idArray?.includes(userId?.toString() || '')
}

// 获取我的待办数量
const pendingCount = ref(0)
const getInstancePendingCount = async () => {
  try {
    const res = await getPendingCountApi()
    const count = res.Item || 0
    pendingCount.value = count
    // 更新待处理数量
    const pendingOption = statusOptions.value.find((item) => item.value === 1)
    if (pendingOption) {
      pendingOption.count = count
    }
    // 让首页跟着一起进行刷新
    eventBus.emit('refresh-todoCount', count)
  } catch (error) {
    console.error('获取待处理数量失败', error)
  }
}

// 获取我的未读抄送数量
const unReadCcCount = ref(0)
const getInstanceCcUnReadCount = async () => {
  try {
    const res = await getCcUnReadCount()
    const count = res.Item || 0
    unReadCcCount.value = count
    // 抄送我的数量
    const ccMeOption = statusOptions.value.find((item) => item.value === 4)
    if (ccMeOption) {
      ccMeOption.count = count
    }
    // 让首页跟着一起进行刷新
    eventBus.emit('refresh-ccMeCount', count)
  } catch (error) {
    console.error('获取抄送理数量失败', error)
  }
}

// ================== 查询参数与操作 ==================
const searchParams = ref({})
const setSearchParams = (params: any) => {
  if (params?.StartTime) {
    params.StartTime_min = params.StartTime[0]
    params.StartTime_max = params.StartTime[1]
    delete params.StartTime
  }
  currentPage.value = 1
  searchParams.value = params
  getList()
}

// ================== 流程详情 ==================
const dialogDetailVisible = ref(false)
const selectedInstanceId = ref<string>('')
const viewWorkflowDetail = (instanceId: string) => {
  selectedInstanceId.value = instanceId
  // 打开流程详情页
  dialogDetailVisible.value = true
  loadAvailableActions(instanceId)
}
const workflowApproval = ref()
const hasAvailableActions = (action: string) => {
  return availableActions.value.includes(action)
}
const availableActions = ref<string[]>([])
const loadAvailableActions = async (instanceId: string) => {
  availableActions.value = []
  try {
    getAvailableActionsApi(instanceId).then((res) => {
      const { Item } = res
      availableActions.value = Item || []
    })
    // availableActions.value = Item || []
  } catch (error) {
    console.error('加载可用操作失败', error)
    availableActions.value = []
  }
}
// 审批成功后的回调
const handleSubmitSuccess = (dialog: any, result: any) => {
  // 流程审批成功后的回调
  loadAvailableActions(selectedInstanceId.value)
  getList()
  dialogDetailVisible.value = false
}

// 触发弹框
const handleAction = async (action: string) => {
  if (!selectedInstanceId.value) return
  try {
    workflowApproval.value?.submitApproval(action)
  } catch (error) {
    ElMessage.error('操作失败')
    console.error(error)
  }
}

const loadWorkflowApproval = async () => {
  // 更新数量
  getList()
}

// ================== 弹窗与表单 ==================
const dialogVisible = ref(false)
const dialogTitle = ref('')
const currentRow = ref<WorkflowInstanceInfo>()
const actionType = ref('')
const handleFormRef = ref()
const saveLoading = ref(false)

const openAddDialog = () => {
  dialogTitle.value = t('form.add')
  currentRow.value = undefined
  dialogVisible.value = true
  actionType.value = ''
}

const openDialog = (row: WorkflowInstanceInfo, type: string) => {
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
      const res = await updateWorkflowInstanceApi(formData)
      if (res) ElMessage.success(t('form.updateSuccess'))
    } else {
      const res = await createWorkflowInstanceApi(formData)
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

const delData = async (row?: WorkflowInstanceInfo) => {
  const elTableExpose = await getElTableExpose()
  ids.value = row
    ? [row.Id]
    : elTableExpose?.getSelectionRows().map((v: WorkflowInstanceInfo) => v.Id) || []
  if (!ids.value.length) return
  delLoading.value = true
  await delList(unref(ids).length).finally(() => {
    delLoading.value = false
  })
}

// ================== 业务功能 ==================
const dialogCreateVisible = ref(false)
const dialogCreateTitle = ref('')

const openCreateInstanceDialog = () => {
  dialogCreateTitle.value = '发起流程'
  dialogCreateVisible.value = true
}

const exportLoading = ref(false)
const exportInstanceData = async () => {
  exportLoading.value = true
  const exportRes = await exportSchemeFormData({
    SchemeId: '1976949260310155264',
    Title: '组件调试申请'
  })
  if (exportRes.Status == ResultCode.SUCCESS) {
    const blobData = exportRes.Item?.data
    exportBlobToExcel(blobData)
    ElMessage.success('导出成功')
  }
  exportLoading.value = false
}

// ================== 发起流程 ==================
const handleCreateInstanceConfirm = () => {
  console.log('index', '提交成功')
  dialogCreateVisible.value = false
  setCustomSearchParams({})
}

const handleCreateInstanceSaveDraft = (res) => {
  console.log('index', '保存草稿成功')
  dialogCreateVisible.value = false
  setCustomSearchParams({})
}
const handleCreateInstanceUpdateDraft = () => {
  console.log('index', '更新成功')
}
const handleCreateInstanceSubmitDraft = () => {
  console.log('index', '转换成功')
  dialogCreateVisible.value = false
  setCustomSearchParams({})
}

// ================== 重新提交 ====================
const reSubmitInstance = ref()
const openReSubmitForm = (instanceInfo) => {
  reSubmitInstance.value = instanceInfo
  dialogCreateTitle.value = '重新申请'
  dialogCreateVisible.value = true
}

// ================== 草稿相关 ===================
const createInstanceDialogRef = ref()
const currentEditDraft = ref()

// 编辑草稿
const editDraft = (draft) => {
  currentEditDraft.value = draft
  dialogCreateTitle.value = '编辑草稿'
  dialogCreateVisible.value = true

  // const openInstanceRef = unref(createInstanceDialogRef)
  // console.log('编辑草稿', openInstanceRef)
  // unref(createInstanceDialogRef)?.openDraftForm(draft)
}

const closeInstanceForm = () => {
  console.log('关灯')
  currentEditDraft.value = null
  reSubmitInstance.value = null
}

// 处理草稿更新
const handleUpdateDraft = (result) => {
  console.log('草稿更新成功', result)
  // 刷新草稿列表等操作
  // dialogCreateVisible.value = false
  setCustomSearchParams({})
}

// 处理草稿提交
const handleSubmitDraft = (result) => {
  console.log('草稿提交成功', result)
  // 刷新列表等操作
  dialogCreateVisible.value = false
  setCustomSearchParams({})
}

// ================== 一键已读 ==================
const readAllLoading = ref(false)
const handleReadAll = async () => {
  readAllLoading.value = true
  await markAllAsReadApi()
  // 刷新
  await getList()
  ElMessage.success('操作成功')
  readAllLoading.value = false
}

// ================== 生命周期 ==================
watch(
  () => props.defaultActiveTab,
  (newVal) => {
    const numberVal = Number(newVal)
    if (numberVal == 0 || isNaN(numberVal)) {
      activeTab.value = ''
      handleChangeSearchType(undefined)
      return
    } else {
      activeTab.value = numberVal
      handleChangeSearchType(numberVal)
    }
  },
  { immediate: true }
)

// 监听路由参数变化
watch(
  () => route.query.defaultActiveTab,
  (newTab) => {
    if (newTab) {
      // 设置 activeTab
      activeTab.value = Number(newTab)
      handleChangeSearchType(Number(newTab))
    }
  },
  { immediate: true }
)

const hasHandledRef = ref(false)
// 监听路由参数变化
watch(
  () => route.query.openInstanceId,
  (_instanceId) => {
    // console.log('测试', newTab)
    if (_instanceId) {
      console.log('测试', _instanceId)
      viewWorkflowDetail(_instanceId?.toString())
    }
  },
  { immediate: true }
)
</script>

<style scoped lang="less">
//侧边分类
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

:deep(.form-fields) {
  display: flex;
  flex-direction: column;
  // gap: 2px;
  .form-field-row {
    display: flex;
    flex-direction: row;
    // gap: 0px;
    font-size: 13px;
    border-left: 2px solid var(--el-border-color);
    padding-left: 12px;
    .form-field-label {
      color: var(--el-text-color-placeholder);
    }
    .form-field-value {
      font-size: 13px;
      color: var(--el-text-color-primary);
    }
  }
}

:deep(.instance-info-panel) {
  .instance-title {
    font-size: 14px;
    font-weight: 600;
    margin-bottom: 10px;
    padding-left: 10px;
    border-left: 2px solid var(--el-text-color-placeholder);
    &.status0 {
      border-left: 2px solid var(--el-color-warning);
    }
    &.status1 {
      border-left: 2px solid var(--el-color-primary);
    }
    &.status2 {
      border-left: 2px solid var(--el-color-success);
    }
    &.status3 {
      border-left: 2px solid var(--el-color-info);
    }
    &.status4 {
      border-left: 2px solid var(--el-color-warning);
    }
    &.status5 {
      border-left: 2px solid var(--el-color-danger);
    }
  }
  .instance-info {
    // font-size: 13px;
    margin-bottom: 4px;
    .instance-desc {
      color: var(--el-text-color-placeholder);
      margin-right: 4px;
    }
    .instance-value {
      color: var(--el-text-color-primary);
    }
  }
}

:deep(.instance-avatar) {
  position: relative;
  top: 8px;
  margin-right: 6px;
  display: inline-block;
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
  .approval-time {
    color: var(--el-color-success);
  }
  .approval-error {
    color: var(--el-color-danger);
  }
  .approval-return {
    color: var(--el-color-warning);
  }
  .approval-user {
    font-size: 13px;
    color: var(--el-color-primary);
  }
}

// 操作按钮
:deep(.approval-action-button) {
  display: flex;
  gap: 6px;
  // display: flex;
  // flex-direction: column;
  // align-items: flex-start;
  // .el-button + .el-button {
  //   margin-left: 0px;
  //   margin-top: 4px;
  // }
  .base-button {
    padding: 4px 6px !important;
    .el-icon {
      top: -1px;
      left: 2px;
    }
  }
}
</style>
