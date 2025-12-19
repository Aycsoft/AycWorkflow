import { UserInfo } from '@/api/base/user/types'
import {
  WorkflowApprovalRecordInfo,
  WorkflowApprovalRecordModel
} from '../workflowApprovalRecord/types'
import { WorkflowCcRecordInfo } from '../workflowCcRecord/types'
import { WorkflowDesignFormInfo } from '../workflowDesignForm/types'
import { WorkflowNodeInstanceInfo } from '../workflowNodeInstance/types'
import { WorkflowSchemeInfo } from '../workflowScheme/types'

// 流程实例表
export interface WorkflowInstanceInfo {
  // 主键ID
  Id?: string
  // 流程方案ID
  SchemeId?: string
  // 表单ID
  FormId?: string
  // 流程实例编号
  InstanceNo?: string
  // 流程标题
  Title?: string
  // 摘要信息
  Summary?: string
  /**
   * 0-草稿，1-进行中，2-审批通过，3-已撤销，4-已退回,5-审批不通过
   */
  Status?: number
  // 当前节点ID
  CurrentNodeId?: string
  // 当前节点名称
  CurrentNodeName?: string
  // 当前处理人
  CurrentAssignee?: string
  // 当前处理人
  CurrentAssigneeName?: string
  // 发起人ID
  Initiator?: string
  // 发起人姓名
  InitiatorName?: string
  // 发起人头像
  InitiatorAvatar?: string
  // 发起人部门
  InitiatorDept?: string
  // 发起时间
  StartTime?: string
  // 完成时间
  EndTime?: string
  // 表单数据JSON
  FormData?: string
  // 版本号
  Version?: number
  // 删除标记
  IsDeleted?: number
  // 创建时间
  CreateTime?: string
  // 更新时间
  UpdateTime?: string

  // 抄送实例id
  CcId?: string
  // 是否已读
  IsRead?: number
}

// 流程实例表参数
export interface WorkflowInstanceRequestParam extends PageRequestParam {
  // 主键ID
  Id?: string
  // 流程方案ID
  SchemeId?: string
  // 表单ID
  FormId?: string
  // 流程实例编号
  InstanceNo?: string
  // 流程标题
  Title?: string
  // 摘要信息
  Summary?: string
  // 流程状态：0-草稿，1-进行中，2-已完成，3-已撤销，4-已退回
  Status?: number
  // 当前节点ID
  CurrentNodeId?: string
  // 当前节点名称
  CurrentNodeName?: string
  // 当前处理人
  CurrentAssignee?: string
  // 发起人ID
  Initiator?: string
  // 发起人姓名
  InitiatorName?: string
  // 发起人部门
  InitiatorDept?: string
  // 发起时间
  StartTime?: string
  // 完成时间
  EndTime?: string
  // 表单数据JSON
  FormData?: string
  // 版本号
  Version?: number
  // 删除标记
  IsDeleted?: number
  // 创建时间
  CreateTime?: string
  // 更新时间
  UpdateTime?: string
  // 搜索类型：null - 全部(目前只针对流程实例中的数据，不包含审批。。。)， 1 - 待我处理，2 - 已处理，3 - 我发起的，4 - 抄送我的
  SearchStatusType?: number
  // 用于查询与我相关的全部 - 用户ID
  UserId?: string
}

/**
 * 发起流程请求
 */
export interface StartWorkflowRequest {
  /** 流程方案ID */
  SchemeId?: string
  /** 流程标题 */
  Title?: string
  /** 表单数据 */
  FormData?: Record<string, any>
  /** 上一段流程 */
  ParentInstanceId?: string
}

/**
 * 流程操作请求
 */
export interface WorkflowActionRequest {
  /** 流程实例ID */
  InstanceId?: string
  /** 备注信息 */
  Remark?: string
  /** 表单数据 */
  FormData?: Record<string, any>
}

/**
 * 流程退回请求
 */
export interface WorkflowReturnRequest extends WorkflowActionRequest {
  /** 目标节点ID */
  TargetNodeId?: string
}

/**
 * 流程转交请求
 */
export interface WorkflowTransferRequest extends WorkflowActionRequest {
  /** 转交目标用户ID */
  ToUserId?: string
  /** 转交目标用户姓名 */
  ToUserName?: string
}

/**
 * 撤销流程请求
 */
export interface CancelWorkflowRequest {
  /** 撤销原因 */
  Reason?: string
}

/**
 * 批量操作请求
 * 用于批量审批、批量退回等场景。
 */
export interface WorkflowBatchOperation {
  /** 流程实例ID */
  InstanceId?: string
  /** 操作动作（如同意、退回等） */
  Action?: string
  /** 操作备注 */
  Remark?: string
  /** 表单数据 */
  FormData?: Record<string, any>
}

/**
 * 创建流程草稿请求
 */
export interface CreateWorkflowDraftRequest {
  /** 流程方案ID */
  SchemeId?: string
  /** 流程标题 */
  Title?: string
  /** 表单数据 */
  FormData?: Record<string, any>
}

/**
 * 提交草稿请求
 */
export interface SubmitDraftRequest {
  /** 表单数据 */
  FormData?: Record<string, any>
}

/**
 * 更新草稿请求
 */
export interface UpdateDraftRequest {
  /** 流程方案ID,这个是没有用的，是为了防止对象冲突设置的 */
  SchemeId?: string
  /** 流程标题 */
  Title?: string
  /** 表单数据 */
  FormData?: Record<string, any>
}

// 工作流待办列表
export interface WorkflowTodoList {
  PendingInstances: PageList<Array<WorkflowInstanceInfo>>
  ProcessedInstances: PageList<Array<WorkflowInstanceInfo>>
  MyStartedInstances: PageList<Array<WorkflowInstanceInfo>>
  CcToMeRecords: PageList<Array<WorkflowCcRecordInfo>>
}

// 工作流统计
export interface WorkflowStatistics {
  PendingCount: number
  ProcessedCount: number
  MyStartedCount: number
  CcToMeCount: number
  TotalCount: number
  DraftCount?: number
  MyDraftCount?: number
}

// 工作流活动
export interface WorkflowActivity {
  InstanceId: string
  Title: string
  Action: string
  Time: string
  Status: number
}

// 工作流仪表板
export interface WorkflowDashboard {
  TodoList: WorkflowTodoList
  Statistics: WorkflowStatistics
  RecentActivities: WorkflowApprovalRecordModel[]
}

// 流程实例详情
export interface WorkflowInstanceDetail {
  InitiatorInfo?: UserInfo
  Instance?: WorkflowInstanceInfo
  NodeInstances?: WorkflowNodeInstanceInfo[]
  ApprovalRecords?: WorkflowApprovalRecordInfo[]
  Scheme?: WorkflowSchemeInfo
  DesignForm?: WorkflowDesignFormInfo
  CanOperate: boolean
  AvailableActions?: string[]
  InstanceProcessSteps?: any[]
  UploadFiles?: any[]
}
