// 流程转交记录表
export interface WorkflowTransferRecordInfo {
  // 主键ID
  Id?: string
  // 流程实例ID
  InstanceId?: string
  // 节点实例ID
  NodeInstanceId?: string
  // 转交人ID
  FromUser?: string
  // 转交人姓名
  FromUserName?: string
  // 接收人ID
  ToUser?: string
  // 接收人姓名
  ToUserName?: string
  // 转交原因
  Reason?: string
  // 创建时间
  CreateTime?: string
}

// 流程转交记录表参数
export interface WorkflowTransferRecordRequestParam extends PageRequestParam {
  // 主键ID
  Id?: string
  // 流程实例ID
  InstanceId?: string
  // 节点实例ID
  NodeInstanceId?: string
  // 转交人ID
  FromUser?: string
  // 转交人姓名
  FromUserName?: string
  // 接收人ID
  ToUser?: string
  // 接收人姓名
  ToUserName?: string
  // 转交原因
  Reason?: string
  // 创建时间
  CreateTime?: string
}
