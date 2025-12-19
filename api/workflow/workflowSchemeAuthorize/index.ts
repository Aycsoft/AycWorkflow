import request from '@/axios'
import { WorkflowSchemeAuthorizeRequestParam, WorkflowSchemeAuthorizeInfo } from './types'

/**
 * @Description: 获取流程表单发起权限列表
 * @returns 流程表单发起权限列表
 */
export const getWorkflowSchemeAuthorizeListApi = (data: WorkflowSchemeAuthorizeRequestParam) => {
  return request.get({ url: '/WorkflowSchemeAuthorize/GetList', params: data })
}

/**
 * @Description: 获取流程表单发起权限详细信息
 * @returns 流程表单发起权限信息
 */
export const getWorkflowSchemeAuthorizeByIdApi = (id: string) => {
  return request.get({ url: `/WorkflowSchemeAuthorize/Get/${id}` })
}

/**
 * @Description: 创建流程表单发起权限
 * @param data 流程表单发起权限信息
 * @returns 流程表单发起权限信息
 */
export function createWorkflowSchemeAuthorizeApi(data: WorkflowSchemeAuthorizeInfo) {
  return request.post({ url: '/WorkflowSchemeAuthorize/create', data })
}

/**
 * @Description: 更新流程表单发起权限
 * @param data 流程表单发起权限信息
 * @returns 流程表单发起权限信息
 */
export function updateWorkflowSchemeAuthorizeApi(data: string) {
  return request.put({ url: `/WorkflowSchemeAuthorize/update`, data })
}

/**
 * @Description: 更新流程表单发起权限（部分字段）
 * @param id 流程表单发起权限ID
 * @param data 流程表单发起权限信息
 * @returns 流程表单发起权限信息
 */
export function patchWorkflowSchemeAuthorizeApi(id: string, data: string) {
  return request.patch({ url: `/WorkflowSchemeAuthorize/patch/${id}`, data })
}

/**
 * @Description: 批量更新流程表单发起权限
 * @param ids 流程表单发起权限ID列表
 * @param data 流程表单发起权限信息
 * @returns 更新成功数量
 */
export function batchPatchWorkflowSchemeAuthorizeApi(
  ids: string[] | string,
  data: Partial<WorkflowSchemeAuthorizeInfo>
) {
  return request.patch({ url: `/WorkflowSchemeAuthorize/batch_patch/${ids}`, data })
}

/**
 * @Description: 删除流程表单发起权限
 * @param id 流程表单发起权限ID
 * @returns 删除结果
 */
export function deleteWorkflowSchemeAuthorizeApi(id: string) {
  return request.delete({ url: `/WorkflowSchemeAuthorize/delete/${id}` })
}

/**
 * @Description: 批量删除流程表单发起权限
 * @param ids 流程表单发起权限ID列表
 * @returns 删除结果
 */
export function batchDeleteWorkflowSchemeAuthorizeApi(ids: string[]) {
  return request.delete({ url: `/WorkflowSchemeAuthorize/batch_delete/${ids}` })
}
