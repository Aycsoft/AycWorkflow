import request from '@/axios'
import {
  WorkflowInstanceRequestParam,
  WorkflowInstanceInfo,
  StartWorkflowRequest,
  WorkflowActionRequest,
  WorkflowReturnRequest,
  WorkflowTransferRequest,
  CancelWorkflowRequest,
  WorkflowBatchOperation,
  CreateWorkflowDraftRequest,
  SubmitDraftRequest,
  UpdateDraftRequest
} from './types'
import { WorkflowCcRecordRequestParam } from '../workflowCcRecord/types'
import { WorkflowApprovalRecordRequestParam } from '../workflowApprovalRecord/types'

/**
 * @Description: 获取流程实例表列表
 * @returns 流程实例表列表
 */
export const getWorkflowInstanceListApi = (data: WorkflowInstanceRequestParam) => {
  return request.get({ url: '/WorkflowInstance/GetList', params: data })
}

/**
 * @Description: 获取流程实例表列表
 * @returns 流程实例表列表
 */
export const getWorkflowInstanceModelListApi = (data: WorkflowInstanceRequestParam) => {
  return request.get({ url: '/WorkflowInstance/GetModelList', params: data })
}

/**
 * @Description: 查询列表 - 针对审批中心的数据 - 管理员目前可以查询到全部数据，方便测试
 * @returns 流程实例表列表
 */
export const getWorkflowInstanceApprovalListApi = (data: WorkflowInstanceRequestParam) => {
  return request.get({ url: '/WorkflowInstance/GetApprovalListAsync', params: data })
}

/**
 * @Description: 获取流程实例表详细信息
 * @returns 流程实例表信息
 */
export const getWorkflowInstanceByIdApi = (id: string) => {
  return request.get({ url: `/WorkflowInstance/Get/${id}` })
}

/**
 * @Description: 创建流程实例表
 * @param data 流程实例表信息
 * @returns 流程实例表信息
 */
export function createWorkflowInstanceApi(data: WorkflowInstanceInfo) {
  return request.post({ url: '/WorkflowInstance/create', data })
}

/**
 * @Description: 更新流程实例表
 * @param data 流程实例表信息
 * @returns 流程实例表信息
 */
export function updateWorkflowInstanceApi(data: string) {
  return request.put({ url: `/WorkflowInstance/update`, data })
}

/**
 * @Description: 更新流程实例表（部分字段）
 * @param id 流程实例表ID
 * @param data 流程实例表信息
 * @returns 流程实例表信息
 */
export function patchWorkflowInstanceApi(id: string, data: string) {
  return request.patch({ url: `/WorkflowInstance/patch/${id}`, data })
}

/**
 * @Description: 批量更新流程实例表
 * @param ids 流程实例表ID列表
 * @param data 流程实例表信息
 * @returns 更新成功数量
 */
export function batchPatchWorkflowInstanceApi(
  ids: string[] | string,
  data: Partial<WorkflowInstanceInfo>
) {
  return request.patch({ url: `/WorkflowInstance/batch_patch/${ids}`, data })
}

/**
 * @Description: 删除流程实例表
 * @param id 流程实例表ID
 * @returns 删除结果
 */
export function deleteWorkflowInstanceApi(id: string) {
  return request.delete({ url: `/WorkflowInstance/delete/${id}` })
}

/**
 * @Description: 批量删除流程实例表
 * @param ids 流程实例表ID列表
 * @returns 删除结果
 */
export function batchDeleteWorkflowInstanceApi(ids: string[]) {
  return request.delete({ url: `/WorkflowInstance/batch_delete/${ids}` })
}

// ========== 流程相关操作 ==========

/**
 * @Description: 获取待处理列表
 * @param data 查询参数
 * @returns 待处理流程列表
 */
export function getPendingCountApi() {
  return request.get({ url: '/WorkflowInstance/GetPendingCount' })
}

/**
 * @Description: 获取抄送未读数量
 * @param data 查询参数
 * @returns 待处理流程列表
 */
export function getCcUnReadCount() {
  return request.get({ url: '/WorkflowInstance/GetCcUnReadCount' })
}

/**
 * @Description: 获取待处理列表
 * @param data 查询参数
 * @returns 待处理流程列表
 */
export function getPendingListApi(data: WorkflowInstanceRequestParam) {
  return request.get({ url: '/WorkflowInstance/GetPendingList', params: data })
}

/**
 * @Description: 获取已处理列表
 * @param data 查询参数
 * @returns 已处理流程列表
 */
export function getProcessedListApi(data: WorkflowInstanceRequestParam) {
  return request.get({ url: '/WorkflowInstance/GetProcessedList', params: data })
}

/**
 * @Description: 获取我发起的列表
 * @param data 查询参数
 * @returns 我发起的流程列表
 */
export function getMyStartedListApi(data: WorkflowInstanceRequestParam) {
  return request.get({ url: '/WorkflowInstance/GetMyStartedList', params: data })
}

/**
 * @Description: 获取抄送我的列表
 * @param data 查询参数
 * @returns 抄送我的记录列表
 */
export function getCcToMeListApi(data: WorkflowCcRecordRequestParam) {
  return request.get({ url: '/WorkflowInstance/GetCcToMeList', params: data })
}

/**
 * @Description: 获取流程详情
 * @param instanceId 流程实例ID
 * @returns 流程详情
 */
export function getWorkflowDetailApi(instanceId: string) {
  return request.get({ url: `/WorkflowInstance/GetDetail/${instanceId}` })
}

/**
 * @Description: 获取流程轨迹
 * @param instanceId 流程实例ID
 * @returns 流程轨迹列表
 */
export function getProcessTrackApi(instanceId: string) {
  return request.get({ url: `/WorkflowInstance/GetProcessTrack/${instanceId}` })
}

/**
 * @Description: 发起流程
 * @param data 发起流程请求数据
 * @returns 流程实例信息
 */
export function startWorkflowApi(data: StartWorkflowRequest) {
  return request.post({ url: '/WorkflowInstance/StartWorkflow', data })
}

/**
 * @Description: 同意流程
 * @param instanceId 流程实例ID
 * @param data 操作请求数据
 * @returns 操作结果
 */
export function agreeWorkflowApi(instanceId: string, data: WorkflowActionRequest) {
  return request.post({ url: `/WorkflowInstance/Agree/${instanceId}`, data })
}

/**
 * @Description: 拒绝流程
 * @param instanceId 流程实例ID
 * @param data 操作请求数据
 * @returns 操作结果
 */
export function refuseWorkflowApi(instanceId: string, data: WorkflowActionRequest) {
  return request.post({ url: `/WorkflowInstance/Refuse/${instanceId}`, data })
}

/**
 * @Description: 退回流程
 * @param instanceId 流程实例ID
 * @param data 退回请求数据
 * @returns 操作结果
 */
export function returnWorkflowApi(instanceId: string, data: WorkflowReturnRequest) {
  return request.post({ url: `/WorkflowInstance/Return/${instanceId}`, data })
}

/**
 * @Description: 转交流程
 * @param instanceId 流程实例ID
 * @param data 转交请求数据
 * @returns 操作结果
 */
export function transferWorkflowApi(instanceId: string, data: WorkflowTransferRequest) {
  return request.post({ url: `/WorkflowInstance/Transfer/${instanceId}`, data })
}

/**
 * @Description: 撤销流程
 * @param instanceId 流程实例ID
 * @param data 撤销请求数据
 * @returns 操作结果
 */
export function cancelWorkflowApi(instanceId: string, data: CancelWorkflowRequest) {
  return request.post({ url: `/WorkflowInstance/Cancel/${instanceId}`, data })
}

/**
 * @Description: 获取用户工作台数据
 * @param param 查询参数
 * @returns 工作台数据
 */
export function getUserDashboardApi(param: WorkflowInstanceRequestParam) {
  return request.get({ url: '/WorkflowInstance/GetUserDashboard', params: param })
}

/**
 * @Description: 获取完整流程详情
 * @param instanceId 流程实例ID
 * @returns 完整流程详情
 */
export function getCompleteDetailApi(instanceId: string) {
  return request.get({ url: `/WorkflowInstance/GetCompleteDetail/${instanceId}` })
}

/**
 * @Description: 批量处理流程操作
 * @param operations 批量操作列表
 * @returns 批量操作结果
 */
export function batchProcessWorkflowsApi(operations: WorkflowBatchOperation[]) {
  return request.post({ url: '/WorkflowInstance/BatchProcess', data: operations })
}

// ========== 草稿相关操作 ==========

/**
 * @Description: 创建流程草稿
 * @param data 创建草稿请求数据
 * @returns 流程实例信息
 */
export function createWorkflowDraftApi(data: CreateWorkflowDraftRequest) {
  return request.post({ url: '/WorkflowInstance/CreateDraft', data })
}

/**
 * @Description: 提交草稿
 * @param instanceId 流程实例ID
 * @param data 提交草稿请求数据
 * @returns 操作结果
 */
export function submitDraftApi(instanceId: string, data: UpdateDraftRequest) {
  return request.post({ url: `/WorkflowInstance/SubmitDraft/${instanceId}`, data })
}

/**
 * @Description: 获取我的草稿列表
 * @param data 查询参数
 * @returns 草稿列表
 */
export function getMyDraftsApi(data: WorkflowInstanceRequestParam) {
  return request.get({ url: '/WorkflowInstance/GetMyDrafts', params: data })
}

/**
 * @Description: 更新草稿
 * @param instanceId 流程实例ID
 * @param data 更新草稿请求数据
 * @returns 流程实例信息
 */
export function updateDraftApi(instanceId: string, data: UpdateDraftRequest) {
  return request.post({ url: `/WorkflowInstance/UpdateDraft/${instanceId}`, data })
}

/**
 * @Description: 获取可用操作列表
 * @param instanceId 流程实例ID
 * @returns 操作列表
 */
export function getAvailableActionsApi(instanceId: string) {
  return request.get({ url: `/WorkflowInstance/GetAvailableActions/${instanceId}` })
}

/**
 * @Description: 获取流程统计面板数据
 * @returns 统计信息
 */
export const getWorkflowSchemeStatisticApi = (data: WorkflowInstanceRequestParam) => {
  return request.get({ url: '/WorkflowInstance/GetWorkflowSchemeStatistic', params: data })
}

/**
 * @Description: 获取流程统计数据，根据模版细腻
 * @returns 流程实例表列表
 */
export const getSchemeFormDataListApi = (data: WorkflowInstanceRequestParam) => {
  return request.get({ url: '/WorkflowInstance/GetSchemeFormDataList', params: data })
}

/**
 * @Description: 导出表格数据
 * @param data 模版信息
 * @returns 数据文件
 */
export function exportSchemeFormData(data: WorkflowInstanceRequestParam) {
  return request.get({
    url: `/WorkflowInstance/ExportSchemeFormData`,
    params: data,
    responseType: 'blob'
  })
}

/**
 * @Description: 导出表格数据
 * @param data 模版信息
 * @returns 数据文件
 */
export function exportApprovalFormData(data: WorkflowApprovalRecordRequestParam) {
  return request.get({
    url: `/WorkflowInstance/ExportApprovalFormData`,
    params: data,
    responseType: 'blob'
  })
}

/**
 * @Description: 一键已读所有抄送我的流程
 * @returns 操作结果
 */
export function markAllAsReadApi() {
  return request.post({ url: `/WorkflowInstance/MarkAllAsRead` })
}
