import request from '@/axios'
import { WorkflowTaskRequestParam, WorkflowTaskInfo } from './types'

/**
 * @Description: 获取工作流任务表列表
 * @returns 工作流任务表列表
 */
export const getWorkflowTaskListApi = (data: WorkflowTaskRequestParam) => {
  return request.get({ url: '/WorkflowTask/GetList', params: data })
}

/**
 * @Description: 获取工作流任务表详细信息
 * @returns 工作流任务表信息
 */
export const getWorkflowTaskByIdApi = (id: string) => {
  return request.get({ url: `/WorkflowTask/Get/${id}` })
}

/**
 * @Description: 创建工作流任务表
 * @param data 工作流任务表信息
 * @returns 工作流任务表信息
 */
export function createWorkflowTaskApi(data: WorkflowTaskInfo) {
  return request.post({ url: '/WorkflowTask/create', data })
}

/**
 * @Description: 更新工作流任务表
 * @param data 工作流任务表信息
 * @returns 工作流任务表信息
 */
export function updateWorkflowTaskApi(data: string) {
  return request.put({ url: `/WorkflowTask/update`, data })
}

/**
 * @Description: 更新工作流任务表（部分字段）
 * @param id 工作流任务表ID
 * @param data 工作流任务表信息
 * @returns 工作流任务表信息
 */
export function patchWorkflowTaskApi(id: string, data: string) {
  return request.patch({ url: `/WorkflowTask/patch/${id}`, data })
}

/**
 * @Description: 批量更新工作流任务表
 * @param ids 工作流任务表ID列表
 * @param data 工作流任务表信息
 * @returns 更新成功数量
 */
export function batchPatchWorkflowTaskApi(ids: string[] | string, data: Partial<WorkflowTaskInfo>) {
  return request.patch({ url: `/WorkflowTask/batch_patch/${ids}`, data })
}

/**
 * @Description: 删除工作流任务表
 * @param id 工作流任务表ID
 * @returns 删除结果
 */
export function deleteWorkflowTaskApi(id: string) {
  return request.delete({ url: `/WorkflowTask/delete/${id}` })
}

/**
 * @Description: 批量删除工作流任务表
 * @param ids 工作流任务表ID列表
 * @returns 删除结果
 */
export function batchDeleteWorkflowTaskApi(ids: string[]) {
  return request.delete({ url: `/WorkflowTask/batch_delete/${ids}` })
}
