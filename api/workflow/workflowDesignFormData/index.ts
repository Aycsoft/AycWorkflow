import request from '@/axios'
import { WorkflowDesignFormDataRequestParam, WorkflowDesignFormDataInfo } from './types'

/**
 * @Description: 获取用户提交的表单字段数据表列表
 * @returns 用户提交的表单字段数据表列表
 */
export const getWorkflowDesignFormDataListApi = (data: WorkflowDesignFormDataRequestParam) => {
  return request.get({ url: '/WorkflowDesignFormData/GetList', params: data })
}

/**
 * @Description: 获取用户提交的表单字段数据表详细信息
 * @returns 用户提交的表单字段数据表信息
 */
export const getWorkflowDesignFormDataByIdApi = (id: string) => {
  return request.get({ url: `/WorkflowDesignFormData/Get/${id}` })
}

/**
 * @Description: 创建用户提交的表单字段数据表
 * @param data 用户提交的表单字段数据表信息
 * @returns 用户提交的表单字段数据表信息
 */
export function createWorkflowDesignFormDataApi(data: WorkflowDesignFormDataInfo) {
  return request.post({ url: '/WorkflowDesignFormData/create', data })
}

/**
 * @Description: 更新用户提交的表单字段数据表
 * @param data 用户提交的表单字段数据表信息
 * @returns 用户提交的表单字段数据表信息
 */
export function updateWorkflowDesignFormDataApi(data: string) {
  return request.put({ url: `/WorkflowDesignFormData/update`, data })
}

/**
 * @Description: 更新用户提交的表单字段数据表（部分字段）
 * @param id 用户提交的表单字段数据表ID
 * @param data 用户提交的表单字段数据表信息
 * @returns 用户提交的表单字段数据表信息
 */
export function patchWorkflowDesignFormDataApi(id: string, data: string) {
  return request.patch({ url: `/WorkflowDesignFormData/patch/${id}`, data })
}

/**
 * @Description: 批量更新用户提交的表单字段数据表
 * @param ids 用户提交的表单字段数据表ID列表
 * @param data 用户提交的表单字段数据表信息
 * @returns 更新成功数量
 */
export function batchPatchWorkflowDesignFormDataApi(
  ids: string[] | string,
  data: Partial<WorkflowDesignFormDataInfo>
) {
  return request.patch({ url: `/WorkflowDesignFormData/batch_patch/${ids}`, data })
}

/**
 * @Description: 删除用户提交的表单字段数据表
 * @param id 用户提交的表单字段数据表ID
 * @returns 删除结果
 */
export function deleteWorkflowDesignFormDataApi(id: string) {
  return request.delete({ url: `/WorkflowDesignFormData/delete/${id}` })
}

/**
 * @Description: 批量删除用户提交的表单字段数据表
 * @param ids 用户提交的表单字段数据表ID列表
 * @returns 删除结果
 */
export function batchDeleteWorkflowDesignFormDataApi(ids: string[]) {
  return request.delete({ url: `/WorkflowDesignFormData/batch_delete/${ids}` })
}
