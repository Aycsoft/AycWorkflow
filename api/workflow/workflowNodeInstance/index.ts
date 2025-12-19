import request from '@/axios'
import { WorkflowNodeInstanceRequestParam, WorkflowNodeInstanceInfo } from './types'

/**
 * @Description: 获取流程节点实例表列表
 * @returns 流程节点实例表列表
 */
export const getWorkflowNodeInstanceListApi = (data: WorkflowNodeInstanceRequestParam) => {
  return request.get({ url: '/WorkflowNodeInstance/GetList', params: data })
}

/**
 * @Description: 获取流程节点实例表详细信息
 * @returns 流程节点实例表信息
 */
export const getWorkflowNodeInstanceByIdApi = (id: string) => {
  return request.get({ url: `/WorkflowNodeInstance/Get/${id}` })
}

/**
 * @Description: 创建流程节点实例表
 * @param data 流程节点实例表信息
 * @returns 流程节点实例表信息
 */
export function createWorkflowNodeInstanceApi(data: WorkflowNodeInstanceInfo) {
  return request.post({ url: '/WorkflowNodeInstance/create', data })
}

/**
 * @Description: 更新流程节点实例表
 * @param data 流程节点实例表信息
 * @returns 流程节点实例表信息
 */
export function updateWorkflowNodeInstanceApi(data: string) {
  return request.put({ url: `/WorkflowNodeInstance/update`, data })
}

/**
 * @Description: 更新流程节点实例表（部分字段）
 * @param id 流程节点实例表ID
 * @param data 流程节点实例表信息
 * @returns 流程节点实例表信息
 */
export function patchWorkflowNodeInstanceApi(id: string, data: string) {
  return request.patch({ url: `/WorkflowNodeInstance/patch/${id}`, data })
}

/**
 * @Description: 批量更新流程节点实例表
 * @param ids 流程节点实例表ID列表
 * @param data 流程节点实例表信息
 * @returns 更新成功数量
 */
export function batchPatchWorkflowNodeInstanceApi(
  ids: string[] | string,
  data: Partial<WorkflowNodeInstanceInfo>
) {
  return request.patch({ url: `/WorkflowNodeInstance/batch_patch/${ids}`, data })
}

/**
 * @Description: 删除流程节点实例表
 * @param id 流程节点实例表ID
 * @returns 删除结果
 */
export function deleteWorkflowNodeInstanceApi(id: string) {
  return request.delete({ url: `/WorkflowNodeInstance/delete/${id}` })
}

/**
 * @Description: 批量删除流程节点实例表
 * @param ids 流程节点实例表ID列表
 * @returns 删除结果
 */
export function batchDeleteWorkflowNodeInstanceApi(ids: string[]) {
  return request.delete({ url: `/WorkflowNodeInstance/batch_delete/${ids}` })
}
