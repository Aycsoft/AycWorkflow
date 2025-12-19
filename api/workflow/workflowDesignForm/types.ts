// 设计表单信息表
export interface WorkflowDesignFormInfo {
  // 主键ID
  Id?: string
  // 表单名称，用于标识表单的唯一标识
  Title?: string
  // 表单的描述信息
  Description?: string
  // 表单的规则和字段的整体配置数据，通常包含多个字段的配置
  Rules?: string
  // 表单的配置数据（例如：布局、尺寸、全局数据等）
  Options?: string
  // 表单创建时间
  CreateTime?: string
  // 表单更新时间
  UpdateTime?: string
}

// 设计表单信息表参数
export interface WorkflowDesignFormRequestParam extends PageRequestParam {
  // 主键ID
  Id?: string
  // 表单名称，用于标识表单的唯一标识
  Title?: string
  // 表单的描述信息
  Description?: string
  // 表单的规则和字段的整体配置数据，通常包含多个字段的配置
  Rules?: string
  // 表单的配置数据（例如：布局、尺寸、全局数据等）
  Options?: string
  // 表单创建时间
  CreateTime?: string
  // 表单更新时间
  UpdateTime?: string
}
