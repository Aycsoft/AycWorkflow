import request from '@/axios'
import { WorkflowNodeInstanceFileRequestParam, WorkflowNodeInstanceFileInfo } from './types'

/**
 * @Description: 获取流程节点实例文件表列表
 * @returns 流程节点实例文件表列表
 */
export const getWorkflowNodeInstanceFileListApi = (data: WorkflowNodeInstanceFileRequestParam) => {
  return request.get({ url: '/WorkflowNodeInstanceFile/GetList', params: data })
}

/**
 * @Description: 获取流程节点实例文件表详细信息
 * @returns 流程节点实例文件表信息
 */
export const getWorkflowNodeInstanceFileByIdApi = (id: string) => {
  return request.get({ url: `/WorkflowNodeInstanceFile/Get/${id}` })
}

/**
 * @Description: 创建流程节点实例文件表
 * @param data 流程节点实例文件表信息
 * @returns 流程节点实例文件表信息
 */
export function createWorkflowNodeInstanceFileApi(data: WorkflowNodeInstanceFileInfo) {
  return request.post({ url: '/WorkflowNodeInstanceFile/create', data })
}

/**
 * @Description: 更新流程节点实例文件表
 * @param data 流程节点实例文件表信息
 * @returns 流程节点实例文件表信息
 */
export function updateWorkflowNodeInstanceFileApi(data: string) {
  return request.put({ url: `/WorkflowNodeInstanceFile/update`, data })
}

/**
 * @Description: 更新流程节点实例文件表（部分字段）
 * @param id 流程节点实例文件表ID
 * @param data 流程节点实例文件表信息
 * @returns 流程节点实例文件表信息
 */
export function patchWorkflowNodeInstanceFileApi(id: string, data: string) {
  return request.patch({ url: `/WorkflowNodeInstanceFile/patch/${id}`, data })
}

/**
 * @Description: 批量更新流程节点实例文件表
 * @param ids 流程节点实例文件表ID列表
 * @param data 流程节点实例文件表信息
 * @returns 更新成功数量
 */
export function batchPatchWorkflowNodeInstanceFileApi(
  ids: string[] | string,
  data: Partial<WorkflowNodeInstanceFileInfo>
) {
  return request.patch({ url: `/WorkflowNodeInstanceFile/batch_patch/${ids}`, data })
}

/**
 * @Description: 删除流程节点实例文件表
 * @param id 流程节点实例文件表ID
 * @returns 删除结果
 */
export function deleteWorkflowNodeInstanceFileApi(id: string) {
  return request.delete({ url: `/WorkflowNodeInstanceFile/delete/${id}` })
}

/**
 * @Description: 批量删除流程节点实例文件表
 * @param ids 流程节点实例文件表ID列表
 * @returns 删除结果
 */
export function batchDeleteWorkflowNodeInstanceFileApi(ids: string[]) {
  return request.delete({ url: `/WorkflowNodeInstanceFile/batch_delete/${ids}` })
}
