/**
 * 流程通用处理工具
 * @author Yang
 * @date 2025-09-29
 */
import { getAllDeptTree } from '@/api/base/department'
import { getRoleListApi } from '@/api/base/role'
import { getUserListApi } from '@/api/base/user'
import { useUserStore } from '@/store/modules/user'
import { useOptionCacheStore } from '@/store/modules/optionCache'
import { useI18n } from '@/hooks/web/useI18n'
const { t } = useI18n()
const optionCache = useOptionCacheStore()

interface ProcessNode {
  id: string
  name?: string
  type: string
  props?: any
  children?: ProcessNode | any
  branchs?: ProcessNode[] // for CONDITIONS
  parentId?: string
  nodeRaw: any
}

interface ProcessStep {
  id: string
  name: string
  type: string
  nodeRaw: any
}

// 判断表单数据是否满足条件
export const compareValue = (formValue: any, compare: string, value: any[]) => {
  if (formValue === undefined) return false
  if (compare === '<') return Number(formValue) < Number(value[0])
  if (compare === '>') return Number(formValue) > Number(value[0])
  if (compare === 'B')
    return Number(formValue) >= Number(value[0]) && Number(formValue) <= Number(value[1])
  if (compare === 'IN') return value.includes(formValue)
  if (compare === '') {
    // 用户对象等
    if (Array.isArray(value) && typeof value[0] === 'object') {
      // 比如发起人，formValue为id
      return value.some((v) => v.id === formValue)
    }
    return value.includes(formValue)
  }
  return formValue == value[0]
}

// 判断一个分支下所有条件是否成立
export const checkBranchConditions = (branchProps: any, formData: any) => {
  if (!branchProps.groups || branchProps.groups.length === 0) return true
  const groupsType = branchProps.groupsType || 'AND'
  const groupResults = branchProps.groups.map((group) => {
    const groupType = group.groupType || 'AND'
    const condResults = (group.conditions || []).map((cond) => {
      const fieldVal = formData[cond.field]
      return compareValue(fieldVal, cond.compare, cond.value)
    })
    return groupType === 'AND' ? condResults.every(Boolean) : condResults.some(Boolean)
  })
  return groupsType === 'AND' ? groupResults.every(Boolean) : groupResults.some(Boolean)
}

export const isInvalidNode = (node: any): boolean => {
  // 跳过 type=EMPTY 节点或没有 id/type 的节点
  if (!node) return true
  if (node.type === 'EMPTY') return true
  if (!node.id || !node.type) return true
  return false
}

export const skipInvalidNode = (node: any): any | null => {
  let current = node
  while (current && isInvalidNode(current)) {
    current = current.children || null
  }
  return current
}

// 生成有效的流程步骤列表 - 目前已经通过后端获取，但保留前端实现以备不时之需
// node: 流程节点数据
// formData: 表单填写的数据
// ignoreCondition: 是否忽略条件分支，获取所有节点（否则只获取命中的分支节点）
export const generateActiveProcessSteps = (
  node: any,
  formData: any,
  ignoreCondition = false
): any[] => {
  node = skipInvalidNode(node)
  if (!node) return []

  // 条件分支
  if (node.type === 'CONDITIONS' && Array.isArray(node.branchs)) {
    let result: any[] = []
    for (const branch of node.branchs) {
      // 如果忽略条件，所有分支都递归；否则只递归命中的分支
      if (ignoreCondition || checkBranchConditions(branch.props, formData)) {
        result = result.concat(
          generateActiveProcessSteps(branch.children, formData, ignoreCondition)
        )
      }
    }
    // 分支后主干
    result = result.concat(
      generateActiveProcessSteps(node.children || null, formData, ignoreCondition)
    )
    return result
  }

  // 普通节点：加入步骤，然后递归children
  const step = {
    id: node.id,
    name: node.name || node.type,
    type: node.type,
    nodeRaw: node.nodeRaw || node
  }
  const nextSteps = generateActiveProcessSteps(node.children || null, formData, ignoreCondition)
  return [step, ...nextSteps]
}

// 获取审核人员对象
export const getAuditUser = (props, getFormItemById: any = null) => {
  const config = props
  if (!getFormItemById) {
    getFormItemById = (id?: string) => {
      return config.formPerms.find((item: any) => item.field === id)
    }
  }
  switch (config.assignedType) {
    case 'ASSIGN_USER':
      if (config.assignedUser && config.assignedUser.length > 0) {
        const texts: string[] = []
        config.assignedUser.forEach((org: { label: string }) => texts.push(org.label))
        return texts.join('、')
      } else {
        return '请指定审批人'
      }
    case 'SELF':
      return '发起人自己'
    case 'SELF_SELECT':
      return config.selfSelect?.multiple ? '发起人自选多人' : '发起人自选一人'
    case 'LEADER_TOP':
      return '多级主管依次审批'
    case 'LEADER':
      return config.leader?.level && config.leader.level > 1
        ? '发起人的第 ' + config.leader.level + ' 级主管'
        : '发起人的直接主管'
    case 'FORM_USER':
      if (!config.formUser || config.formUser === '') {
        return '表单内联系人（未选择）'
      } else {
        const text = getFormItemById(config.formUser) as any
        if (text && text.title) {
          return `表单（${text.title}）内的人员`
        } else {
          return '该表单已被移除'
        }
      }
    case 'ROLE':
      if (config.role && config.role.length > 0) {
        const texts: string[] = []
        config.role.forEach((org: { label: string }) => texts.push(org.label))
        return texts.join('、')
      } else {
        return '指定角色（未设置）'
      }
    default:
      if (config.assignedUser && config.assignedUser.length > 0) {
        const texts: string[] = []
        config.assignedUser.forEach((org: { label: string }) => texts.push(org.label))
        return texts.join('、')
      }
      return '未知设置项'
  }
}

// 获取用户，根据部门，或者角色
export const getUserByDeptOrRole = async () => {
  const deptTree = await optionCache.fetchOption('memberDeptTree', getAllDeptTree)
}

// 获取审核人员对象
export const getAuditUserTags = (nodeRaw, getFormItemById: any = null) => {
  const config = nodeRaw.props
  if (!getFormItemById) {
    getFormItemById = (id?: string) => {
      return config.formPerms.find((item: any) => item.field === id)
    }
  }
  switch (config.assignedType) {
    case 'ASSIGN_USER':
      if (config.assignedUser && config.assignedUser.length > 0) {
        const texts: string[] = []
        config.assignedUser.forEach((org: { label: string }) => texts.push(org.label))
        return texts
      } else {
        return []
      }
    case 'SELF':
      return '发起人自己'
    case 'SELF_SELECT':
      return config.selfSelect?.multiple ? '发起人自选多人' : '发起人自选一人'
    case 'LEADER_TOP':
      return '多级主管依次审批'
    case 'LEADER':
      return config.leader?.level && config.leader.level > 1
        ? '发起人的第 ' + config.leader.level + ' 级主管'
        : '发起人的直接主管'
    case 'FORM_USER':
      if (!config.formUser || config.formUser === '') {
        return '表单内联系人（未选择）'
      } else {
        const text = getFormItemById(config.formUser) as any
        if (text && text.title) {
          return `表单（${text.title}）内的人员`
        } else {
          return '该表单已被移除'
        }
      }
    case 'ROLE':
      if (config.role && config.role.length > 0) {
        const texts: string[] = []
        config.role.forEach((org: { label: string }) => texts.push(org.label))
        return texts.join('、')
      } else {
        return '指定角色（未设置）'
      }
    default:
      if (config.assignedUser && config.assignedUser.length > 0) {
        const texts: string[] = []
        config.assignedUser.forEach((org: { label: string }) => texts.push(org.label))
        return texts.join('、')
      }
      return '未知设置项'
  }
}
