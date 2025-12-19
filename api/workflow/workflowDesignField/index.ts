import request from '@/axios'
import { WorkflowDesignFieldRequestParam, WorkflowDesignFieldInfo } from './types'

/**
 * @Description: 获取设计表单字段信息表列表
 * @returns 设计表单字段信息表列表
 */
export const getWorkflowDesignFieldListApi = (data: WorkflowDesignFieldRequestParam) => {
  return request.get({ url: '/WorkflowDesignField/GetList', params: data })
}

/**
 * @Description: 获取设计表单字段信息表详细信息
 * @returns 设计表单字段信息表信息
 */
export const getWorkflowDesignFieldByIdApi = (id: string) => {
  return request.get({ url: `/WorkflowDesignField/Get/${id}` })
}

/**
 * @Description: 创建设计表单字段信息表
 * @param data 设计表单字段信息表信息
 * @returns 设计表单字段信息表信息
 */
export function createWorkflowDesignFieldApi(data: WorkflowDesignFieldInfo) {
  return request.post({ url: '/WorkflowDesignField/create', data })
}

/**
 * @Description: 更新设计表单字段信息表
 * @param data 设计表单字段信息表信息
 * @returns 设计表单字段信息表信息
 */
export function updateWorkflowDesignFieldApi(data: string) {
  return request.put({ url: `/WorkflowDesignField/update`, data })
}

/**
 * @Description: 更新设计表单字段信息表（部分字段）
 * @param id 设计表单字段信息表ID
 * @param data 设计表单字段信息表信息
 * @returns 设计表单字段信息表信息
 */
export function patchWorkflowDesignFieldApi(id: string, data: string) {
  return request.patch({ url: `/WorkflowDesignField/patch/${id}`, data })
}

/**
 * @Description: 批量更新设计表单字段信息表
 * @param ids 设计表单字段信息表ID列表
 * @param data 设计表单字段信息表信息
 * @returns 更新成功数量
 */
export function batchPatchWorkflowDesignFieldApi(
  ids: string[] | string,
  data: Partial<WorkflowDesignFieldInfo>
) {
  return request.patch({ url: `/WorkflowDesignField/batch_patch/${ids}`, data })
}

/**
 * @Description: 删除设计表单字段信息表
 * @param id 设计表单字段信息表ID
 * @returns 删除结果
 */
export function deleteWorkflowDesignFieldApi(id: string) {
  return request.delete({ url: `/WorkflowDesignField/delete/${id}` })
}

/**
 * @Description: 批量删除设计表单字段信息表
 * @param ids 设计表单字段信息表ID列表
 * @returns 删除结果
 */
export function batchDeleteWorkflowDesignFieldApi(ids: string[]) {
  return request.delete({ url: `/WorkflowDesignField/batch_delete/${ids}` })
}
