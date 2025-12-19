import request from '@/axios'
import { WorkflowReturnRecordRequestParam, WorkflowReturnRecordInfo } from './types'

/**
 * @Description: 获取流程退回记录表列表
 * @returns 流程退回记录表列表
 */
export const getWorkflowReturnRecordListApi = (data: WorkflowReturnRecordRequestParam) => {
  return request.get({ url: '/WorkflowReturnRecord/GetList', params: data })
}

/**
 * @Description: 获取流程退回记录表详细信息
 * @returns 流程退回记录表信息
 */
export const getWorkflowReturnRecordByIdApi = (id: string) => {
  return request.get({ url: `/WorkflowReturnRecord/Get/${id}` })
}

/**
 * @Description: 创建流程退回记录表
 * @param data 流程退回记录表信息
 * @returns 流程退回记录表信息
 */
export function createWorkflowReturnRecordApi(data: WorkflowReturnRecordInfo) {
  return request.post({ url: '/WorkflowReturnRecord/create', data })
}

/**
 * @Description: 更新流程退回记录表
 * @param data 流程退回记录表信息
 * @returns 流程退回记录表信息
 */
export function updateWorkflowReturnRecordApi(data: string) {
  return request.put({ url: `/WorkflowReturnRecord/update`, data })
}

/**
 * @Description: 更新流程退回记录表（部分字段）
 * @param id 流程退回记录表ID
 * @param data 流程退回记录表信息
 * @returns 流程退回记录表信息
 */
export function patchWorkflowReturnRecordApi(id: string, data: string) {
  return request.patch({ url: `/WorkflowReturnRecord/patch/${id}`, data })
}

/**
 * @Description: 批量更新流程退回记录表
 * @param ids 流程退回记录表ID列表
 * @param data 流程退回记录表信息
 * @returns 更新成功数量
 */
export function batchPatchWorkflowReturnRecordApi(
  ids: string[] | string,
  data: Partial<WorkflowReturnRecordInfo>
) {
  return request.patch({ url: `/WorkflowReturnRecord/batch_patch/${ids}`, data })
}

/**
 * @Description: 删除流程退回记录表
 * @param id 流程退回记录表ID
 * @returns 删除结果
 */
export function deleteWorkflowReturnRecordApi(id: string) {
  return request.delete({ url: `/WorkflowReturnRecord/delete/${id}` })
}

/**
 * @Description: 批量删除流程退回记录表
 * @param ids 流程退回记录表ID列表
 * @returns 删除结果
 */
export function batchDeleteWorkflowReturnRecordApi(ids: string[]) {
  return request.delete({ url: `/WorkflowReturnRecord/batch_delete/${ids}` })
}
