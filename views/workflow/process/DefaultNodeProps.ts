import { reactive } from 'vue'

// 审批节点默认属性
export const APPROVAL_PROPS = {
  assignedType: 'ASSIGN_USER', // 指定类型（ASSIGN_USER: 指定人员，ASSIGN_ROLE: 指定角色等）
  mode: 'AND', // 审批模式（AND: 会签，OR: 或签）
  sign: false, // 是否允许加签
  nobody: {
    // 无人可审批时的处理方式
    handler: 'TO_PASS', // 处理方式（TO_PASS: 自动通过，TO_REFUSE: 自动拒绝等）
    assignedUser: [] // 指定处理人
  },
  timeLimit: {
    // 审批时限设置
    timeout: {
      unit: 'H', // 单位（H: 小时，D: 天）
      value: 0 // 超时时长
    },
    handler: {
      type: 'REFUSE', // 超时处理方式（REFUSE: 拒绝，PASS: 通过等）
      notify: {
        once: true, // 是否只通知一次
        hour: 1 // 通知间隔小时数
      }
    }
  },
  assignedUser: [], // 指定审批人
  formPerms: [], // 表单字段权限
  selfSelect: {
    multiple: false // 是否允许多选
  },
  leaderTop: {
    endCondition: 'TOP', // 领导审批终止条件（TOP: 到顶，LEVEL: 到指定级别）
    endLevel: 1 // 终止级别
  },
  leader: {
    level: 1 // 领导审批级别
  },
  role: [], // 指定角色
  refuse: {
    toEnd: true, // 驳回是否直接结束流程
    target: 'end' // 驳回到指定节点ID（end为流程结束）
  },
  formUser: '' // 表单发起人
}

// 办理人节点默认属性
export const TRANSACTOR_PROPS = {
  assignedType: 'ASSIGN_USER', // 指定类型（ASSIGN_USER: 指定人员，ASSIGN_ROLE: 指定角色等）
  mode: 'AND', // 审批模式（AND: 会签，OR: 或签）
  sign: false, // 是否允许加签
  nobody: {
    // 无人可审批时的处理方式
    handler: 'TO_PASS', // 处理方式（TO_PASS: 自动通过，TO_REFUSE: 自动拒绝等）
    assignedUser: [] // 指定处理人
  },
  timeLimit: {
    // 审批时限设置
    timeout: {
      unit: 'H', // 单位（H: 小时，D: 天）
      value: 0 // 超时时长
    },
    handler: {
      type: 'REFUSE', // 超时处理方式（REFUSE: 拒绝，PASS: 通过等）
      notify: {
        once: true, // 是否只通知一次
        hour: 1 // 通知间隔小时数
      }
    }
  },
  assignedUser: [], // 指定审批人
  formPerms: [], // 表单字段权限
  selfSelect: {
    multiple: false // 是否允许多选
  },
  leaderTop: {
    endCondition: 'TOP', // 领导审批终止条件（TOP: 到顶，LEVEL: 到指定级别）
    endLevel: 1 // 终止级别
  },
  leader: {
    level: 1 // 领导审批级别
  },
  role: [], // 指定角色
  refuse: {
    toEnd: true, // 驳回是否直接结束流程
    target: 'end' // 驳回到指定节点ID（end为流程结束）
  },
  formUser: '' // 表单发起人
}

// 根节点默认属性
export const ROOT_PROPS = {
  assignedUser: [], // 发起人
  formPerms: [] // 表单字段权限
}

// 条件节点默认属性
export const CONDITION_PROPS = {
  groupsType: 'OR', // 条件组逻辑关系（OR/AND）
  groups: [
    {
      groupType: 'AND', // 条件组内条件关系（OR/AND）
      cids: [], // 条件ID集合
      conditions: [] // 组内子条件
    }
  ],
  expression: '' // 自定义表达式，灵活构建逻辑关系
}

// 抄送节点默认属性
export const CC_PROPS = {
  shouldAdd: false, // 是否需要添加抄送人
  assignedUser: [] // 抄送人
}

// 触发器节点默认属性
export const TRIGGER_PROPS = {
  type: 'WEBHOOK', // 触发器类型（WEBHOOK/EMAIL等）
  http: {
    method: 'GET', // 请求方法（GET/POST）
    url: '', // URL地址
    headers: [
      // HTTP Header
      {
        name: '', // Header名称
        isField: true, // 是否为表单字段
        value: '' // Header值（支持表达式）
      }
    ],
    contentType: 'FORM', // 请求参数类型
    params: [
      // 请求参数
      {
        name: '', // 参数名
        isField: true, // 是否为表单字段
        value: '' // 参数值（支持表达式）
      }
    ],
    retry: 1, // 重试次数
    handlerByScript: false, // 是否脚本处理
    success: 'function handlerOk(res) {\n  return true;\n}', // 成功回调脚本
    fail: 'function handlerFail(res) {\n  return true;\n}' // 失败回调脚本
  },
  email: {
    subject: '', // 邮件主题
    to: [], // 收件人
    content: '' // 邮件内容
  }
}

// 延时节点默认属性
export const DELAY_PROPS = {
  type: 'FIXED', // 延时类型（FIXED: 固定时长，AUTO: 到指定时间点）
  time: 0, // 延时时间
  unit: 'M', // 时间单位（D: 天，H: 小时，M: 分钟）
  dateTime: '' // 指定时间点（AUTO类型时使用）
}

// 全局流程设计数据
export const store = reactive({
  nodeMap: new Map(), // 节点ID映射Map
  isEdit: null, // 是否编辑状态
  selectedNode: {} as any, // 当前选中节点
  design: {
    formItems: [] as any[], // 表单项集合
    process: {
      // 节点ID，当前流程内唯一，由前端随机生成
      id: 'root',
      parentId: '', // 父级节点ID，用来向上搜索
      // 节点类型，ROOT(发起人，根节点)、APPROVAL(审批)、CC(抄送)、CONDITION(条件)、CONCURRENT（并行节点）、DELAY(延时节点)、EMPTY(空节点，占位)
      type: 'ROOT',
      name: '发起人',
      props: {
        assignedUser: [] // 发起人
      }, // 节点属性，见上方props说明
      children: {} // 子节点项，内部字段与当前结构相同，为条件/并行节点的组合末端节点
    }
  }
})

export default {
  APPROVAL_PROPS,
  CC_PROPS,
  DELAY_PROPS,
  CONDITION_PROPS,
  ROOT_PROPS,
  TRIGGER_PROPS,
  TRANSACTOR_PROPS
}
