export default {
  string: 'string',
  object: 'object',
  array: 'array',
  number: 'number',
  date: 'date',
  user: 'user',
  dept: 'dept',
  role: 'role',
  dateRange: 'dateRange'
}

/**
 * 流程节点类型枚举
 */
export type ProcessNodeType =
  | 'ROOT' // 发起人（流程起点）
  | 'APPROVAL' // 审批节点
  | 'CC' // 抄送节点
  | 'CONDITIONS' // 条件分支（多路分支）
  | 'CONDITION' // 单个条件分支
  | 'CONCURRENTS' // 并行分支（多路并行）
  | 'CONCURRENT' // 单个并行分支
  | 'DELAY' // 延时节点
  | 'TRIGGER' // 触发器节点
  | 'EMPTY' // 占位节点
  | 'TRANSACTOR' // 办理人节点
  | 'NODE' // 普通节点（扩展用）

/**
 * 条件分支内的单个条件
 */
export interface ConditionItem {
  field: string // 字段名（如 amount）
  title: string // 字段中文名（如 金额）
  type: string // 字段类型（如 number/string/select）
  operator: string // 操作符（如 >、=、包含、in 等）
  value: any // 比较值
  valueType?: string // 值类型（如 constant/field/variable）
}

/**
 * 条件分组（用于复杂条件表达式）
 */
export interface ConditionGroup {
  groupType: 'AND' | 'OR' // 组内条件关系
  cids: string[] // 组内条件ID集合
  conditions: ConditionItem[] // 组内所有条件
}

/**
 * 审批节点-无人可审批时的处理方式
 */
export interface NobodyHandler {
  handler: 'TO_PASS' | 'TO_REFUSE' | 'TO_USER' // 自动通过/自动拒绝/指定人员
  assignedUser: Array<{ id: string; label: string; type?: string }> // 指定处理人
}

/**
 * 审批节点-时限设置
 */
export interface TimeLimit {
  timeout: { unit: 'H' | 'D'; value: number } // 超时时长（单位/数值）
  handler: {
    type: 'REFUSE' | 'PASS' // 超时处理方式
    notify: { once: boolean; hour: number } // 通知设置
  }
}

/**
 * 触发器节点-HTTP配置
 */
export interface TriggerHttp {
  method: 'GET' | 'POST'
  url: string
  headers: Array<{ name: string; isField: boolean; value: string }>
  contentType: 'FORM' | 'JSON'
  params: Array<{ name: string; isField: boolean; value: string }>
  retry: number
  handlerByScript: boolean
  success: string // 成功回调脚本
  fail: string // 失败回调脚本
}

/**
 * 触发器节点-Email配置
 */
export interface TriggerEmail {
  subject: string
  to: string[]
  content: string
}

/**
 * 流程节点主类（全业务场景，所有属性全注释）
 */
export class ProcessNode {
  /**
   * 节点唯一ID，前端生成，流程内唯一
   */
  id: string = ''

  /**
   * 父节点ID，根节点为空字符串
   */
  parentId: string = ''

  /**
   * 节点类型，见 ProcessNodeType
   */
  type: ProcessNodeType = 'NODE'

  /**
   * 节点名称（如“发起人”、“审批人”、“抄送人”、“条件分支”等）
   */
  name: string = ''

  /**
   * 节点属性，具体内容随 type 不同而不同
   */
  props: {
    /**
     * 指定人员（ROOT/APPROVAL/CC/TRANSACTOR/等节点）
     * 业务：发起人、审批人、抄送人等
     */
    assignedUser?: Array<{ id: string; label: string; type?: string }>

    /**
     * 表单字段权限（所有节点可用）
     * 业务：控制节点可见/可编辑/必填字段
     */
    formPerms?: Array<{ field: string; title: string; perm: string }>

    /**
     * 指定类型（APPROVAL节点）
     * 业务：指定审批人方式（如指定人员/角色/部门/发起人/上级等）
     */
    assignedType?:
      | 'ASSIGN_USER'
      | 'ASSIGN_ROLE'
      | 'SELF'
      | 'SELF_SELECT'
      | 'LEADER'
      | 'LEADER_TOP'
      | 'FORM_USER'

    /**
     * 审批模式（APPROVAL节点）
     * 业务：会签(AND)或或签(OR)
     */
    mode?: 'AND' | 'OR'

    /**
     * 是否允许加签（APPROVAL节点）
     * 业务：审批人可加签他人
     */
    sign?: boolean

    /**
     * 无人可审批时的处理方式（APPROVAL节点）
     * 业务：自动通过/拒绝/指定人
     */
    nobody?: NobodyHandler

    /**
     * 审批时限设置（APPROVAL节点）
     * 业务：超时自动处理
     */
    timeLimit?: TimeLimit

    /**
     * 发起人自选审批人（APPROVAL节点）
     * 业务：发起人可自选审批人
     */
    selfSelect?: { multiple: boolean }

    /**
     * 领导审批终止条件（APPROVAL节点）
     * 业务：如“到顶级领导”或“到指定级别”
     */
    leaderTop?: { endCondition: 'TOP' | 'LEVEL'; endLevel: number }

    /**
     * 领导审批级别（APPROVAL节点）
     * 业务：如“上级1级”、“上级2级”
     */
    leader?: { level: number }

    /**
     * 指定角色（APPROVAL节点）
     * 业务：按角色审批
     */
    role?: Array<{ id: string; label: string; type?: string }>

    /**
     * 指定部门（APPROVAL节点）
     * 业务：按部门审批
     */
    dept?: Array<{ id: string; label: string; type?: string }>

    /**
     * 驳回设置（APPROVAL节点）
     * 业务：驳回到流程结束或指定节点
     */
    refuse?: { toEnd: boolean; target: string }

    /**
     * 表单发起人（APPROVAL节点）
     * 业务：如“发起人自己审批”
     */
    formUser?: string

    /**
     * 条件分支相关（CONDITIONS/CONDITION节点）
     * 业务：流程分支判断
     */
    groupsType?: 'AND' | 'OR' // 条件组之间的关系
    groups?: ConditionGroup[] // 条件分组
    expression?: string // 自定义表达式（高级分支）

    /**
     * 抄送节点相关（CC节点）
     * 业务：是否允许发起人添加抄送人
     */
    shouldAdd?: boolean

    /**
     * 触发器节点相关（TRIGGER节点）
     * 业务：流程自动触发外部接口/邮件
     */
    type?: 'WEBHOOK' | 'EMAIL'
    http?: TriggerHttp
    email?: TriggerEmail

    /**
     * 延时节点相关（DELAY节点）
     * 业务：流程自动延时
     */
    time?: number // 延时时长
    unit?: 'D' | 'H' | 'M' // 时间单位
    dateTime?: string // 指定时间点
  } = {}

  /**
   * 子节点（主干流程的下一个节点，结构同 ProcessNode，可递归）
   * 业务：流程主线流转
   */
  children?: ProcessNode

  /**
   * 分支节点（如条件/并行分支），每个分支为一个 ProcessNode
   * 业务：条件分支、并行分支
   */
  branchs?: ProcessNode[]
}
