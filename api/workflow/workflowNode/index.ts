import request from '@/axios'
import { WorkflowNodeRequestParam, WorkflowNodeInfo } from './types'

/**
 * @Description: 获取工作流节点配置列表
 * @returns 工作流节点配置列表
 */
export const getWorkflowNodeListApi = (data: WorkflowNodeRequestParam) => {
  return request.get({ url: '/WorkflowNode/GetList', params: data })
}

/**
 * @Description: 获取工作流节点配置详细信息
 * @returns 工作流节点配置信息
 */
export const getWorkflowNodeByIdApi = (id: string) => {
  return request.get({ url: `/WorkflowNode/Get/${id}` })
}

/**
 * @Description: 创建工作流节点配置
 * @param data 工作流节点配置信息
 * @returns 工作流节点配置信息
 */
export function createWorkflowNodeApi(data: WorkflowNodeInfo) {
  return request.post({ url: '/WorkflowNode/create', data })
}

/**
 * @Description: 更新工作流节点配置
 * @param data 工作流节点配置信息
 * @returns 工作流节点配置信息
 */
export function updateWorkflowNodeApi(data: string) {
  return request.put({ url: `/WorkflowNode/update`, data })
}

/**
 * @Description: 更新工作流节点配置（部分字段）
 * @param id 工作流节点配置ID
 * @param data 工作流节点配置信息
 * @returns 工作流节点配置信息
 */
export function patchWorkflowNodeApi(id: string, data: string) {
  return request.patch({ url: `/WorkflowNode/patch/${id}`, data })
}

/**
 * @Description: 批量更新工作流节点配置
 * @param ids 工作流节点配置ID列表
 * @param data 工作流节点配置信息
 * @returns 更新成功数量
 */
export function batchPatchWorkflowNodeApi(ids: string[] | string, data: Partial<WorkflowNodeInfo>) {
  return request.patch({ url: `/WorkflowNode/batch_patch/${ids}`, data })
}

/**
 * @Description: 删除工作流节点配置
 * @param id 工作流节点配置ID
 * @returns 删除结果
 */
export function deleteWorkflowNodeApi(id: string) {
  return request.delete({ url: `/WorkflowNode/delete/${id}` })
}

/**
 * @Description: 批量删除工作流节点配置
 * @param ids 工作流节点配置ID列表
 * @returns 删除结果
 */
export function batchDeleteWorkflowNodeApi(ids: string[]) {
  return request.delete({ url: `/WorkflowNode/batch_delete/${ids}` })
}
