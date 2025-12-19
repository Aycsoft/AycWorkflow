// 工作流表单表
export interface WorkflowFormInfo {
  // 主键ID
  Id?: string
  // 表单名称
  Name?: string
  // 表单描述
  Description?: string
  // 表单JSON配置
  FormConfig?: string
  // 是否已发布
  IsPublished?: string
  // 创建时间
  CreateTime?: string
  // 创建人
  Creator?: string
  // 更新时间
  UpdateTime?: string
  // 更新人
  Updator?: string
}

// 工作流表单表参数
export interface WorkflowFormRequestParam extends PageRequestParam {
  // 主键ID
  Id?: string
  // 表单名称
  Name?: string
  // 表单描述
  Description?: string
  // 表单JSON配置
  FormConfig?: string
  // 是否已发布
  IsPublished?: string
  // 创建时间
  CreateTime?: string
  // 创建人
  Creator?: string
  // 更新时间
  UpdateTime?: string
  // 更新人
  Updator?: string
}
