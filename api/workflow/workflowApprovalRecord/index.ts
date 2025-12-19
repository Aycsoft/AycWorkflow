import request from '@/axios'
import { WorkflowApprovalRecordRequestParam, WorkflowApprovalRecordInfo } from './types'

/**
 * @Description: 获取流程审批记录表列表
 * @returns 流程审批记录表列表
 */
export const getWorkflowApprovalRecordListApi = (data: WorkflowApprovalRecordRequestParam) => {
  return request.get({ url: '/WorkflowApprovalRecord/GetList', params: data })
}

/**
 * @Description: 获取流程审批记录表详细信息
 * @returns 流程审批记录表信息
 */
export const getWorkflowApprovalRecordByIdApi = (id: string) => {
  return request.get({ url: `/WorkflowApprovalRecord/Get/${id}` })
}

/**
 * @Description: 创建流程审批记录表
 * @param data 流程审批记录表信息
 * @returns 流程审批记录表信息
 */
export function createWorkflowApprovalRecordApi(data: WorkflowApprovalRecordInfo) {
  return request.post({ url: '/WorkflowApprovalRecord/create', data })
}

/**
 * @Description: 更新流程审批记录表
 * @param data 流程审批记录表信息
 * @returns 流程审批记录表信息
 */
export function updateWorkflowApprovalRecordApi(data: string) {
  return request.put({ url: `/WorkflowApprovalRecord/update`, data })
}

/**
 * @Description: 更新流程审批记录表（部分字段）
 * @param id 流程审批记录表ID
 * @param data 流程审批记录表信息
 * @returns 流程审批记录表信息
 */
export function patchWorkflowApprovalRecordApi(id: string, data: string) {
  return request.patch({ url: `/WorkflowApprovalRecord/patch/${id}`, data })
}

/**
 * @Description: 批量更新流程审批记录表
 * @param ids 流程审批记录表ID列表
 * @param data 流程审批记录表信息
 * @returns 更新成功数量
 */
export function batchPatchWorkflowApprovalRecordApi(
  ids: string[] | string,
  data: Partial<WorkflowApprovalRecordInfo>
) {
  return request.patch({ url: `/WorkflowApprovalRecord/batch_patch/${ids}`, data })
}

/**
 * @Description: 删除流程审批记录表
 * @param id 流程审批记录表ID
 * @returns 删除结果
 */
export function deleteWorkflowApprovalRecordApi(id: string) {
  return request.delete({ url: `/WorkflowApprovalRecord/delete/${id}` })
}

/**
 * @Description: 批量删除流程审批记录表
 * @param ids 流程审批记录表ID列表
 * @returns 删除结果
 */
export function batchDeleteWorkflowApprovalRecordApi(ids: string[]) {
  return request.delete({ url: `/WorkflowApprovalRecord/batch_delete/${ids}` })
}
