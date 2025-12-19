// 用户提交的表单字段数据表
export interface WorkflowDesignFormDataInfo {
  // 主键ID，自增
  Id?: string
  // 表单ID
  FormId?: string
  // 字段ID，指向 fields 表
  FieldId?: string
  // 字段名称，指向 fields 表中的 field
  Field?: string
  // 用户提交的字段值
  Value?: string
  // 数据创建时间
  CreatedTime?: string
  // 表单更新时间
  UpdatedTime?: string
}

// 用户提交的表单字段数据表参数
export interface WorkflowDesignFormDataRequestParam extends PageRequestParam {
  // 主键ID，自增
  Id?: string
  // 表单ID
  FormId?: string
  // 字段ID，指向 fields 表
  FieldId?: string
  // 字段名称，指向 fields 表中的 field
  Field?: string
  // 用户提交的字段值
  Value?: string
  // 数据创建时间
  CreatedTime?: string
  // 表单更新时间
  UpdatedTime?: string
}
