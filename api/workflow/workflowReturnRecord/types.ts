// 流程退回记录表
export interface WorkflowReturnRecordInfo {
  // 主键ID
  Id?: string
  // 流程实例ID
  InstanceId?: string
  // 退回节点ID
  FromNodeId?: string
  // 目标节点ID
  ToNodeId?: string
  // 退回人ID
  ReturnUser?: string
  // 退回人姓名
  ReturnUserName?: string
  // 退回原因
  Reason?: string
  // 创建时间
  CreateTime?: string
}

// 流程退回记录表参数
export interface WorkflowReturnRecordRequestParam extends PageRequestParam {
  // 主键ID
  Id?: string
  // 流程实例ID
  InstanceId?: string
  // 退回节点ID
  FromNodeId?: string
  // 目标节点ID
  ToNodeId?: string
  // 退回人ID
  ReturnUser?: string
  // 退回人姓名
  ReturnUserName?: string
  // 退回原因
  Reason?: string
  // 创建时间
  CreateTime?: string
}
