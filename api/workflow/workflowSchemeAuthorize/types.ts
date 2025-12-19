// 流程表单发起权限
export interface WorkflowSchemeAuthorizeInfo {
  // 主键ID
  Id?: string
  // 流程表单ID
  SchemeId?: string
  // 对象主键
  ObjectId?: string
  // 对象名称
  ObjectName?: string
  // 对应对象类型1部门2角色3用户4所用人可看
  ObjectType?: number
}

// 流程表单发起权限参数
export interface WorkflowSchemeAuthorizeRequestParam extends PageRequestParam {
  // 主键ID
  Id?: string
  // 流程表单ID
  SchemeId?: string
  // 对象主键
  ObjectId?: string
  // 对象名称
  ObjectName?: string
  // 对应对象类型1部门2角色3用户4所用人可看
  ObjectType?: number
}
