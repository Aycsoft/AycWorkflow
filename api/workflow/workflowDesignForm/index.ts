import request from '@/axios'
import { WorkflowDesignFormRequestParam, WorkflowDesignFormInfo } from './types'

/**
 * @Description: 获取设计表单信息表列表
 * @returns 设计表单信息表列表
 */
export const getWorkflowDesignFormListApi = (data: WorkflowDesignFormRequestParam) => {
  return request.get({ url: '/WorkflowDesignForm/GetList', params: data })
}

/**
 * @Description: 获取设计表单信息表详细信息
 * @returns 设计表单信息表信息
 */
export const getWorkflowDesignFormByIdApi = (id: string) => {
  return request.get({ url: `/WorkflowDesignForm/Get/${id}` })
}

/**
 * @Description: 创建设计表单信息表
 * @param data 设计表单信息表信息
 * @returns 设计表单信息表信息
 */
export function createWorkflowDesignFormApi(data: WorkflowDesignFormInfo) {
  return request.post({ url: '/WorkflowDesignForm/create', data })
}

/**
 * @Description: 更新设计表单信息表
 * @param data 设计表单信息表信息
 * @returns 设计表单信息表信息
 */
export function updateWorkflowDesignFormApi(data: string) {
  return request.put({ url: `/WorkflowDesignForm/update`, data })
}

/**
 * @Description: 更新设计表单信息表（部分字段）
 * @param id 设计表单信息表ID
 * @param data 设计表单信息表信息
 * @returns 设计表单信息表信息
 */
export function patchWorkflowDesignFormApi(id: string, data: string) {
  return request.patch({ url: `/WorkflowDesignForm/patch/${id}`, data })
}

/**
 * @Description: 批量更新设计表单信息表
 * @param ids 设计表单信息表ID列表
 * @param data 设计表单信息表信息
 * @returns 更新成功数量
 */
export function batchPatchWorkflowDesignFormApi(
  ids: string[] | string,
  data: Partial<WorkflowDesignFormInfo>
) {
  return request.patch({ url: `/WorkflowDesignForm/batch_patch/${ids}`, data })
}

/**
 * @Description: 删除设计表单信息表
 * @param id 设计表单信息表ID
 * @returns 删除结果
 */
export function deleteWorkflowDesignFormApi(id: string) {
  return request.delete({ url: `/WorkflowDesignForm/delete/${id}` })
}

/**
 * @Description: 批量删除设计表单信息表
 * @param ids 设计表单信息表ID列表
 * @returns 删除结果
 */
export function batchDeleteWorkflowDesignFormApi(ids: string[]) {
  return request.delete({ url: `/WorkflowDesignForm/batch_delete/${ids}` })
}
