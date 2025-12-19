import request from '@/axios'
import { WorkflowCcRecordRequestParam, WorkflowCcRecordInfo } from './types'

/**
 * @Description: 获取流程抄送记录表列表
 * @returns 流程抄送记录表列表
 */
export const getWorkflowCcRecordListApi = (data: WorkflowCcRecordRequestParam) => {
  return request.get({ url: '/WorkflowCcRecord/GetList', params: data })
}

/**
 * @Description: 获取流程抄送记录表详细信息
 * @returns 流程抄送记录表信息
 */
export const getWorkflowCcRecordByIdApi = (id: string) => {
  return request.get({ url: `/WorkflowCcRecord/Get/${id}` })
}

/**
 * @Description: 创建流程抄送记录表
 * @param data 流程抄送记录表信息
 * @returns 流程抄送记录表信息
 */
export function createWorkflowCcRecordApi(data: WorkflowCcRecordInfo) {
  return request.post({ url: '/WorkflowCcRecord/create', data })
}

/**
 * @Description: 更新流程抄送记录表
 * @param data 流程抄送记录表信息
 * @returns 流程抄送记录表信息
 */
export function updateWorkflowCcRecordApi(data: string) {
  return request.put({ url: `/WorkflowCcRecord/update`, data })
}

/**
 * @Description: 更新流程抄送记录表（部分字段）
 * @param id 流程抄送记录表ID
 * @param data 流程抄送记录表信息
 * @returns 流程抄送记录表信息
 */
export function patchWorkflowCcRecordApi(id: string, data: string) {
  return request.patch({ url: `/WorkflowCcRecord/patch/${id}`, data })
}

/**
 * @Description: 批量更新流程抄送记录表
 * @param ids 流程抄送记录表ID列表
 * @param data 流程抄送记录表信息
 * @returns 更新成功数量
 */
export function batchPatchWorkflowCcRecordApi(
  ids: string[] | string,
  data: Partial<WorkflowCcRecordInfo>
) {
  return request.patch({ url: `/WorkflowCcRecord/batch_patch/${ids}`, data })
}

/**
 * @Description: 删除流程抄送记录表
 * @param id 流程抄送记录表ID
 * @returns 删除结果
 */
export function deleteWorkflowCcRecordApi(id: string) {
  return request.delete({ url: `/WorkflowCcRecord/delete/${id}` })
}

/**
 * @Description: 批量删除流程抄送记录表
 * @param ids 流程抄送记录表ID列表
 * @returns 删除结果
 */
export function batchDeleteWorkflowCcRecordApi(ids: string[]) {
  return request.delete({ url: `/WorkflowCcRecord/batch_delete/${ids}` })
}
