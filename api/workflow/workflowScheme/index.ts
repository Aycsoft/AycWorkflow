import request from '@/axios'
import { WorkflowSchemeRequestParam, WorkflowSchemeInfo } from './types'

/**
 * @Description: 获取流程审批表单列表
 * @returns 流程审批表单列表
 */
export const getWorkflowSchemeListApi = (data: WorkflowSchemeRequestParam) => {
  return request.get({ url: '/WorkflowScheme/GetList', params: data })
}

/**
 * @Description: 获取流程审批表单列表
 * @returns 流程审批表单列表
 */
export const getWorkflowSchemeModelListApi = (data: WorkflowSchemeRequestParam) => {
  return request.get({ url: '/WorkflowScheme/GetModelList', params: data })
}

/**
 * @Description: 获取流程审批表单列表
 * @returns 流程审批表单列表
 */
export const getWorkflowSchemeAuthorizeModelListApi = (data: WorkflowSchemeRequestParam) => {
  return request.get({ url: '/WorkflowScheme/GetAuthorizeList', params: data })
}

/**
 * @Description: 获取流程审批表单详细信息
 * @returns 流程审批表单信息
 */
export const getWorkflowSchemeByIdApi = (id: string) => {
  return request.get({ url: `/WorkflowScheme/Get/${id}` })
}

/**
 * @Description: 获取流程审批表单详细信息
 * @returns 流程审批表单信息
 */
export const getWorkflowSchemeModelByIdApi = (id: string) => {
  return request.get({ url: `/WorkflowScheme/GetModel/${id}` })
}

/**
 * @Description: 创建流程审批表单
 * @param data 流程审批表单信息
 * @returns 流程审批表单信息
 */
export function createWorkflowSchemeApi(data: WorkflowSchemeInfo) {
  return request.post({ url: '/WorkflowScheme/create', data })
}

/**
 * @Description: 创建流程审批表单
 * @param data 流程审批表单信息
 * @returns 流程审批表单信息
 */
export function createWorkflowSchemeModelApi(data: WorkflowSchemeInfo) {
  return request.post({ url: '/WorkflowScheme/createModel', data })
}

/**
 * @Description: 更新流程审批表单
 * @param data 流程审批表单信息
 * @returns 流程审批表单信息
 */
export function updateWorkflowSchemeApi(data: string) {
  return request.put({ url: `/WorkflowScheme/update`, data })
}

/**
 * @Description: 更新流程审批表单
 * @param data 流程审批表单信息
 * @returns 流程审批表单信息
 */
export function updateWorkflowSchemeModelApi(data: string) {
  return request.put({ url: `/WorkflowScheme/updateModel`, data })
}

/**
 * @Description: 更新流程审批表单（部分字段）
 * @param id 流程审批表单ID
 * @param data 流程审批表单信息
 * @returns 流程审批表单信息
 */
export function patchWorkflowSchemeApi(id: string, data: string) {
  return request.patch({ url: `/WorkflowScheme/patch/${id}`, data })
}

/**
 * @Description: 批量更新流程审批表单
 * @param ids 流程审批表单ID列表
 * @param data 流程审批表单信息
 * @returns 更新成功数量
 */
export function batchPatchWorkflowSchemeApi(
  ids: string[] | string,
  data: Partial<WorkflowSchemeInfo>
) {
  return request.patch({ url: `/WorkflowScheme/batch_patch/${ids}`, data })
}

/**
 * @Description: 删除流程审批表单
 * @param id 流程审批表单ID
 * @returns 删除结果
 */
export function deleteWorkflowSchemeApi(id: string) {
  return request.delete({ url: `/WorkflowScheme/delete/${id}` })
}

/**
 * @Description: 删除流程审批表单
 * @param id 流程审批表单ID
 * @returns 删除结果
 */
export function deleteWorkflowSchemeModelApi(id: string) {
  return request.delete({ url: `/WorkflowScheme/deleteModel/${id}` })
}

/**
 * @Description: 批量删除流程审批表单
 * @param ids 流程审批表单ID列表
 * @returns 删除结果
 */
export function batchDeleteWorkflowSchemeApi(ids: string[]) {
  return request.delete({ url: `/WorkflowScheme/batch_delete/${ids}` })
}

/**
 * @Description: 解析流程信息，获取准确的流转节点及审批人
 * @param processNode 流程节点数据
 * @param formData 表单填写的数据
 * @returns 流程节点及审批人列表
 */
export function getAuditUserByProcessJsonApi(data: { processNode: string; formData: any }) {
  return request.post({ url: '/WorkflowScheme/GetAuditUserByProcessJson', data })
}

/**
 * @Description: 解析流程信息，获取准确的流转节点及审批人
 * @param schemeId 流程ID
 * @param formData 表单填写的数据
 * @returns 流程节点及审批人列表
 */
export function getAuditUserBySchemeIdApi(data: { schemeId: string; formData: any }) {
  return request.post({ url: '/WorkflowScheme/GetAuditUserBySchemeId', data })
}
