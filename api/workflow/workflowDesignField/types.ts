// 设计表单字段信息表
export interface WorkflowDesignFieldInfo {
  // 主键ID
  Id?: string
  // 对应表单表的ID
  FormId?: string
  // 字段名称，用于标识字段的唯一标识
  Field?: string
  // 字段显示标签，用户界面上显示的文本
  Title?: string
  // 字段类型（例如：input, select, checkbox）
  Type?: string
  // 字段的附加属性（例如：选择框的选项）
  Options?: string
  // 组件配置项（例如：{ required: true, min: 5 }）
  Props?: string
  // 是否必填
  Required?: string
  // 组件的完整规则
  Rule?: string
  // 字段创建时间
  CreatedTime?: string
  // 字段更新时间
  UpdatedTime?: string
}

// 设计表单字段信息表参数
export interface WorkflowDesignFieldRequestParam extends PageRequestParam {
  // 主键ID
  Id?: string
  // 对应表单表的ID
  FormId?: string
  // 字段名称，用于标识字段的唯一标识
  Field?: string
  // 字段显示标签，用户界面上显示的文本
  Title?: string
  // 字段类型（例如：input, select, checkbox）
  Type?: string
  // 字段的附加属性（例如：选择框的选项）
  Options?: string
  // 组件配置项（例如：{ required: true, min: 5 }）
  Props?: string
  // 是否必填
  Required?: string
  // 组件的完整规则
  Rule?: string
  // 字段创建时间
  CreatedTime?: string
  // 字段更新时间
  UpdatedTime?: string
}
