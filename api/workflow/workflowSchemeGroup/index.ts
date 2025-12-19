import request from '@/axios'
import { WorkflowSchemeGroupRequestParam, WorkflowSchemeGroupInfo } from './types'

/**
 * @Description: 获取审批表单分组列表
 * @returns 审批表单分组列表
 */
export const getWorkflowSchemeGroupListApi = (data: WorkflowSchemeGroupRequestParam) => {
  return request.get({ url: '/WorkflowSchemeGroup/GetList', params: data })
}

/**
 * @Description: 获取审批表单分组详细信息
 * @returns 审批表单分组信息
 */
export const getWorkflowSchemeGroupByIdApi = (id: string) => {
  return request.get({ url: `/WorkflowSchemeGroup/Get/${id}` })
}

/**
 * @Description: 创建审批表单分组
 * @param data 审批表单分组信息
 * @returns 审批表单分组信息
 */
export function createWorkflowSchemeGroupApi(data: WorkflowSchemeGroupInfo) {
  return request.post({ url: '/WorkflowSchemeGroup/create', data })
}

/**
 * @Description: 更新审批表单分组
 * @param data 审批表单分组信息
 * @returns 审批表单分组信息
 */
export function updateWorkflowSchemeGroupApi(data: string) {
  return request.put({ url: `/WorkflowSchemeGroup/update`, data })
}

/**
 * @Description: 更新审批表单分组（部分字段）
 * @param id 审批表单分组ID
 * @param data 审批表单分组信息
 * @returns 审批表单分组信息
 */
export function patchWorkflowSchemeGroupApi(id: string, data: string) {
  return request.patch({ url: `/WorkflowSchemeGroup/patch/${id}`, data })
}

/**
 * @Description: 批量更新审批表单分组
 * @param ids 审批表单分组ID列表
 * @param data 审批表单分组信息
 * @returns 更新成功数量
 */
export function batchPatchWorkflowSchemeGroupApi(
  ids: string[] | string,
  data: Partial<WorkflowSchemeGroupInfo>
) {
  return request.patch({ url: `/WorkflowSchemeGroup/batch_patch/${ids}`, data })
}

/**
 * @Description: 删除审批表单分组
 * @param id 审批表单分组ID
 * @returns 删除结果
 */
export function deleteWorkflowSchemeGroupApi(id: string) {
  return request.delete({ url: `/WorkflowSchemeGroup/delete/${id}` })
}

/**
 * @Description: 批量删除审批表单分组
 * @param ids 审批表单分组ID列表
 * @returns 删除结果
 */
export function batchDeleteWorkflowSchemeGroupApi(ids: string[]) {
  return request.delete({ url: `/WorkflowSchemeGroup/batch_delete/${ids}` })
}

/**
 * @Description: 获取审批表单分组列表
 * @returns 审批表单分组列表
 */
export const getWorkflowSchemeGroupModelListApi = (data: WorkflowSchemeGroupRequestParam) => {
  return request.get({ url: '/WorkflowSchemeGroup/GetModelList', params: data })
}
