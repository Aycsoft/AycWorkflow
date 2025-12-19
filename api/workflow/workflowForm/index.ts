import request from '@/axios'
import { WorkflowFormRequestParam, WorkflowFormInfo } from './types'

/**
 * @Description: 获取工作流表单表列表
 * @returns 工作流表单表列表
 */
export const getWorkflowFormListApi = (data: WorkflowFormRequestParam) => {
  return request.get({ url: '/WorkflowForm/GetList', params: data })
}

/**
 * @Description: 获取工作流表单表详细信息
 * @returns 工作流表单表信息
 */
export const getWorkflowFormByIdApi = (id: string) => {
  return request.get({ url: `/WorkflowForm/Get/${id}` })
}

/**
 * @Description: 创建工作流表单表
 * @param data 工作流表单表信息
 * @returns 工作流表单表信息
 */
export function createWorkflowFormApi(data: WorkflowFormInfo) {
  return request.post({ url: '/WorkflowForm/create', data })
}

/**
 * @Description: 更新工作流表单表
 * @param data 工作流表单表信息
 * @returns 工作流表单表信息
 */
export function updateWorkflowFormApi(data: string) {
  return request.put({ url: `/WorkflowForm/update`, data })
}

/**
 * @Description: 更新工作流表单表（部分字段）
 * @param id 工作流表单表ID
 * @param data 工作流表单表信息
 * @returns 工作流表单表信息
 */
export function patchWorkflowFormApi(id: string, data: string) {
  return request.patch({ url: `/WorkflowForm/patch/${id}`, data })
}

/**
 * @Description: 批量更新工作流表单表
 * @param ids 工作流表单表ID列表
 * @param data 工作流表单表信息
 * @returns 更新成功数量
 */
export function batchPatchWorkflowFormApi(ids: string[] | string, data: Partial<WorkflowFormInfo>) {
  return request.patch({ url: `/WorkflowForm/batch_patch/${ids}`, data })
}

/**
 * @Description: 删除工作流表单表
 * @param id 工作流表单表ID
 * @returns 删除结果
 */
export function deleteWorkflowFormApi(id: string) {
  return request.delete({ url: `/WorkflowForm/delete/${id}` })
}

/**
 * @Description: 批量删除工作流表单表
 * @param ids 工作流表单表ID列表
 * @returns 删除结果
 */
export function batchDeleteWorkflowFormApi(ids: string[]) {
  return request.delete({ url: `/WorkflowForm/batch_delete/${ids}` })
}
