import { WorkflowDesignFieldInfo } from '../workflowDesignField/types'
import { WorkflowDesignFormInfo } from '../workflowDesignForm/types'
import { WorkflowDesignFormDataInfo } from '../workflowDesignFormData/types'
import { WorkflowSchemeAuthorizeInfo } from '../workflowSchemeAuthorize/types'

// 流程审批表单
export interface WorkflowSchemeInfo {
  // 主键ID
  Id?: string
  // 表单名称
  Name?: string
  // 表单图标
  Icon?: string
  // 图标颜色
  IconColor?: string
  // 图标背景颜色
  IconBg?: string
  // 所属分类
  Category?: string
  // 所属分类名称
  CategoryName?: string
  // 表单ID
  DesignFormId?: string
  // 流程JSON
  DesignProcess?: string
  // 描述信息
  Description?: string
  // 表单状态：0-草稿，1-发布，2-作废
  Status?: number
  // 删除标记
  IsDeleted?: number
  // 创建时间
  CreateTime?: string
  // 创建人
  Creator?: string
  // 更新时间
  UpdateTime?: string
  // 更新人
  Updator?: string
  // 版本号
  Version?: string

  DesignFormEntity?: WorkflowDesignFormInfo // 表单设计实体
  DesignFieldList?: WorkflowDesignFieldInfo[] // 表单字段列表
  DesignFormDataList?: WorkflowDesignFormDataInfo[] // 表单数据列表
  SchemeAuthorizeList?: WorkflowSchemeAuthorizeInfo[] // 流程表单权限列表
}

// 流程审批表单参数
export interface WorkflowSchemeRequestParam extends PageRequestParam {
  // 主键ID
  Id?: string
  // 表单名称
  Name?: string
  // 表单图标
  Icon?: string
  // 图标颜色
  IconColor?: string
  // 图标背景颜色
  IconBg?: string
  // 所属分类
  Category?: string
  // 表单ID
  DesignFormId?: string
  // 流程ID
  DesignProcessId?: string
  // 描述信息
  Description?: string
  // 表单状态：0-草稿，1-发布，2-作废
  Status?: number
  // 删除标记
  IsDeleted?: number
  // 创建时间
  CreateTime?: string
  // 创建人
  Creator?: string
  // 更新时间
  UpdateTime?: string
  // 更新人
  Updator?: string
  // 版本号
  Version?: string
}
