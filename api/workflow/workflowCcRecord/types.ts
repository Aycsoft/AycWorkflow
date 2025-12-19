// 流程抄送记录表
export interface WorkflowCcRecordInfo {
  // 主键ID
  Id?: string
  // 流程实例ID
  InstanceId?: string
  // 抄送人ID
  CcUser?: string
  // 抄送人姓名
  CcUserName?: string
  // 抄送节点ID
  CcNodeId?: string
  // 抄送时间
  CcTime?: string
  // 是否已读
  IsRead?: number
  // 阅读时间
  ReadTime?: string
  // 创建时间
  CreateTime?: string
}

// 流程抄送记录表参数
export interface WorkflowCcRecordRequestParam extends PageRequestParam {
  // 主键ID
  Id?: string
  // 流程实例ID
  InstanceId?: string
  // 抄送人ID
  CcUser?: string
  // 抄送人姓名
  CcUserName?: string
  // 抄送节点ID
  CcNodeId?: string
  // 抄送时间
  CcTime?: string
  // 是否已读
  IsRead?: number
  // 阅读时间
  ReadTime?: string
  // 创建时间
  CreateTime?: string
}
