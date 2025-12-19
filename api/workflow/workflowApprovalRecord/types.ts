// 流程审批记录表
export interface WorkflowApprovalRecordInfo {
  // 主键ID
  Id?: string
  // 流程实例ID
  InstanceId: string
  // 节点实例ID
  NodeInstanceId?: string
  // 审批人ID
  Approver?: string
  // 审批人姓名
  ApproverName?: string
  // 审批动作：AGREE-同意，REFUSE-拒绝，RETURN-退回
  Action?: string
  // 审批意见
  Remark?: string
  // 审批时的表单数据
  FormData?: string
  // 创建时间
  CreateTime?: string
}

// 流程审批记录表参数

/**
 * 工作流审批记录模型
 */
export interface WorkflowApprovalRecordModel extends WorkflowApprovalRecordInfo {
  /**
   * 流程模版ID
   */
  SchemeId?: string
  /**
   * 流程标题
   */
  Title?: string
  /**
   * 流程实例编号
   */
  InstanceNo?: string
  /**
   * 发起人ID
   */
  Initiator?: string
  /**
   * 发起人姓名
   */
  InitiatorName?: string
  /**
   * 发起人部门
   */
  InitiatorDept?: string
  InitiatorAvatar?: string
  InitiatorSex?: number

  /**
   * 节点ID
   */
  NodeId?: string
  /**
   * 节点名称
   */
  NodeName?: string
  /**
   * 节点类型
   */
  NodeType?: string
  /**
   * 处理人ID
   */
  Assignee?: string
  /**
   * 处理人姓名
   */
  AssigneeName?: string
  /**
   * 处理人头像
   */
  AssigneeAvatar?: string
  /**
   * 处理人性别
   */
  AssigneeSex?: number
  /**
   * 节点状态：0-待处理，1-通过，2-已跳过，3-已退回,4-拒绝,5-转交,6-撤销
   */
  Status?: number
  /**
   * 节点开始时间
   */
  StartTime?: string
  /**
   * 节点完成时间
   */
  EndTime?: string
  /**
   * 处理时长(分钟)
   */
  Duration?: number
  /**
   * 处理顺序优先级,顺签时需要用到
   */
  StepIndex?: number
  /**
   * 操作类型 3 - 退回
   */
  OperationType?: number
  /**
   * 操作描述
   */
  OperationRemark?: string
}

/**
 * 流程审批记录表请求参数
 */
export interface WorkflowApprovalRecordRequestParam extends PageRequestParam {
  // 主键ID
  Id?: string
  // 流程实例ID
  InstanceId?: string
  // 节点实例ID
  NodeInstanceId?: string
  // 审批人ID
  Approver?: string
  // 审批人姓名
  ApproverName?: string
  // 审批动作：AGREE-同意，REFUSE-拒绝，RETURN-退回
  Action?: string
  // 审批意见
  Remark?: string
  // 审批时的表单数据
  FormData?: string
  // 创建时间
  CreateTime?: string
  /**
   * 流程模版ID
   */
  SchemeId?: string
  /**
   * 流程标题
   */
  Title?: string
  /**
   * 流程实例编号
   */
  InstanceNo?: string
  /**
   * 发起人ID
   */
  Initiator?: string
  /**
   * 发起人姓名
   */
  InitiatorName?: string
  /**
   * 发起人部门
   */
  InitiatorDept?: string
  /**
   * 节点ID
   */
  NodeId?: string
  /**
   * 节点名称
   */
  NodeName?: string
  /**
   * 节点类型
   */
  NodeType?: string
  /**
   * 处理人ID
   */
  Assignee?: string
  /**
   * 处理人姓名
   */
  AssigneeName?: string
  /**
   * 节点状态
   */
  Status?: number
  /**
   * 节点开始时间
   */
  StartTime?: string
  /**
   * 节点完成时间
   */
  EndTime?: string
  /**
   * 处理时长(分钟)
   */
  Duration?: number
  /**
   * 处理顺序优先级
   */
  StepIndex?: number
  /**
   * 操作类型
   */
  OperationType?: number
  /**
   * 操作描述
   */
  OperationRemark?: string
}
