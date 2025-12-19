import request from '@/axios'
import { WorkflowTransferRecordRequestParam, WorkflowTransferRecordInfo } from './types'

/**
 * @Description: 获取流程转交记录表列表
 * @returns 流程转交记录表列表
 */
export const getWorkflowTransferRecordListApi = (data: WorkflowTransferRecordRequestParam) => {
  return request.get({ url: '/WorkflowTransferRecord/GetList', params: data })
}

/**
 * @Description: 获取流程转交记录表详细信息
 * @returns 流程转交记录表信息
 */
export const getWorkflowTransferRecordByIdApi = (id: string) => {
  return request.get({ url: `/WorkflowTransferRecord/Get/${id}` })
}

/**
 * @Description: 创建流程转交记录表
 * @param data 流程转交记录表信息
 * @returns 流程转交记录表信息
 */
export function createWorkflowTransferRecordApi(data: WorkflowTransferRecordInfo) {
  return request.post({ url: '/WorkflowTransferRecord/create', data })
}

/**
 * @Description: 更新流程转交记录表
 * @param data 流程转交记录表信息
 * @returns 流程转交记录表信息
 */
export function updateWorkflowTransferRecordApi(data: string) {
  return request.put({ url: `/WorkflowTransferRecord/update`, data })
}

/**
 * @Description: 更新流程转交记录表（部分字段）
 * @param id 流程转交记录表ID
 * @param data 流程转交记录表信息
 * @returns 流程转交记录表信息
 */
export function patchWorkflowTransferRecordApi(id: string, data: string) {
  return request.patch({ url: `/WorkflowTransferRecord/patch/${id}`, data })
}

/**
 * @Description: 批量更新流程转交记录表
 * @param ids 流程转交记录表ID列表
 * @param data 流程转交记录表信息
 * @returns 更新成功数量
 */
export function batchPatchWorkflowTransferRecordApi(
  ids: string[] | string,
  data: Partial<WorkflowTransferRecordInfo>
) {
  return request.patch({ url: `/WorkflowTransferRecord/batch_patch/${ids}`, data })
}

/**
 * @Description: 删除流程转交记录表
 * @param id 流程转交记录表ID
 * @returns 删除结果
 */
export function deleteWorkflowTransferRecordApi(id: string) {
  return request.delete({ url: `/WorkflowTransferRecord/delete/${id}` })
}

/**
 * @Description: 批量删除流程转交记录表
 * @param ids 流程转交记录表ID列表
 * @returns 删除结果
 */
export function batchDeleteWorkflowTransferRecordApi(ids: string[]) {
  return request.delete({ url: `/WorkflowTransferRecord/batch_delete/${ids}` })
}
