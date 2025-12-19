// 审批表单分组
export interface WorkflowSchemeGroupInfo {
  // 主键ID
  Id?: string
  // 分组名称
  Name?: string
  // 分组描述
  Description?: string
  // 创建时间
  CreateTime?: string
  // 创建人
  Creator?: string
  // 更新时间
  UpdateTime?: string
  // 更新人
  Updator?: string
  // 模版总数
  Count?: number
}

// 审批表单分组参数
export interface WorkflowSchemeGroupRequestParam extends PageRequestParam {
  // 主键ID
  Id?: string
  // 分组名称
  Name?: string
  // 分组描述
  Description?: string
  // 创建时间
  CreateTime?: string
  // 创建人
  Creator?: string
  // 更新时间
  UpdateTime?: string
  // 更新人
  Updator?: string
  // 模版总数
  Count?: number
}
