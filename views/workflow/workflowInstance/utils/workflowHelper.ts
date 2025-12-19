import { WorkflowInstanceInfo } from '@/api/workflow/workflowInstance/types'
import { advancedTextParser } from '@/utils'
import manAvatar from '@/assets/imgs/manager-man.png'
import womanAvatar from '@/assets/imgs/manager-woman.png'
import userAvatar from '@/assets/imgs/user.png'
import defaultAvatar from '@/assets/imgs/avatar.png'
import { getFileUrl } from '@/api/common'
import { UserAvatarItem } from '@/components/UserAvatar'
import { UserInfo } from '@/api/base/user/types'

// 状态标签类型
export const getInstanceStatusType: any = (status: number) => {
  switch (status) {
    case 0:
      return 'warning'
    case 1:
      return 'primary'
    case 2:
      return 'success'
    case 3:
      return 'info'
    case 4:
      return 'warning'
    case 5:
      return 'danger'
    case 6:
      return 'danger'
    default:
      return 'info'
  }
}

// 状态标签类型
export const getInstanceProgressStatusType: any = (status: number) => {
  switch (status) {
    case 0:
      return 'var(--el-color-warning)'
    case 1:
      return 'var(--el-color-primary)'
    case 2:
      return 'var(--el-color-success)'
    case 3:
      return 'var(--el-color-info)'
    case 4:
      return 'var(--el-color-warning)'
    case 5:
      return 'var(--el-color-danger)'
    case 6:
      return 'var(--el-color-danger)'
    default:
      return 'var(--el-color-info)'
  }
}

// 状态文字
export const getInstanceStatusText = (status: number) => {
  switch (status) {
    case 0:
      return '草稿'
    case 1:
      return '处理中'
    case 2:
      return '审批通过'
    case 3:
      return '已撤销'
    case 4:
      return '已退回'
    case 5:
      return '已拒绝'
    default:
      return '未知'
  }
}

export const getMyApprovaStatusText = (item: WorkflowInstanceInfo) => {
  switch (item.Status) {
    case 0:
      return '草稿'
    case 1:
      return `待我处理`
    case 2:
      return '审批通过'
    case 3:
      return '已撤销'
    case 4:
      return '已被退回，待我处理'
    case 5:
      return '已拒绝'
    default:
      return '未知'
  }
}

// 状态标签类型
export const getApprovalInstanceStatusType: any = (status: number) => {
  switch (status) {
    case 0:
      return 'primary'
    case 1:
      return 'success'
    case 2:
      return 'info'
    case 3:
      return 'warning'
    case 4:
      return 'danger'
    case 5:
      return 'primary'
    case 6:
      return 'info'
    default:
      return 'info'
  }
}

export const getApprovalInstanceStatusText = (item: WorkflowInstanceInfo) => {
  switch (item.Status) {
    case 0:
      return '已处理'
    case 1:
      return `通过`
    case 2:
      return '跳过'
    case 3:
      return '退回'
    case 4:
      return '拒绝'
    case 5:
      return '转交'
    case 6:
      return '撤销'
    default:
      return '未知'
  }
}

export const getApprovalInstanceDesc = (item: WorkflowInstanceInfo) => {
  switch (item.Status) {
    case 0:
      return '已处理了一条审批'
    case 1:
      return `通过了审批`
    case 2:
      return `跳过了审批`
    case 3:
      return `退回了审批`
    case 4:
      return `拒绝了审批`
    case 5:
      return `转交了审批`
    case 6:
      return `撤销审批`
    default:
      return '未知'
  }
}

export const getApprovalInstanceActionIcon = (status: any) => {
  if (!status) return ''

  switch (status) {
    case 1:
      return 'vi-ant-design:check-circle-twotone'
    case 2:
      return ''
    case 3:
      return 'vi-tdesign:rollback'
    case 4:
      return 'vi-ant-design:minus-circle-twotone'
    case 5:
      return 'vi-ant-design:right-circle-twotone'
    case 6:
      return 'vi-ant-design:close-circle-twotone'
    default:
      return ''
  }
}

// 获取通知状态栏的状态
export const getNotificationStatusText = (status) => {
  switch (status) {
    case 0:
      return '审批更新'
    case 1:
      return `待处理`
    case 2:
      return '审批通过'
    case 3:
      return '审批拒绝'
    case 4:
      return '被退回'
    case 5:
      return '被转交'
    case 6:
      return '被抄送'
    default:
      return '未知'
  }
}
// 状态标签类型
export const getNotificationStatusType: any = (status: number, type) => {
  switch (status) {
    case 0:
      return 'primary'
    case 1:
      return 'primary'
    case 2:
      return 'success'
    case 3:
      return type == 2 ? 'error' : 'danger'
    case 4:
      return 'warning'
    case 5:
      return 'primary'
    case 6:
      return 'primary'
    default:
      return 'info'
  }
}

export const getNextApproverInfo = (instance) => {
  // 这里需要根据你的业务逻辑获取下一个审批人信息
  // 假设 instance 中有 CurrentNodeName 或类似字段
  if (instance.CurrentNodeName) {
    return `等待 ${instance.CurrentNodeName} 审批`
  }
  return '等待审批'
}

export const formatToDateTimeWf = (dateString) => {
  if (!dateString) return '-'
  try {
    const date = new Date(dateString)
    return date.toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch {
    return '-'
  }
}

// 获取表单真实数据，用于格式化
export const TryGetFormRealValue = (value: string) => {
  if (!value) return ''
  if (value.startsWith('[') && value.endsWith(']')) {
    const parsed = JSON.parse(value)
    const showItem: any = []
    parsed.forEach((item) => {
      if (item.indexOf('FileStorage/download') != -1) {
        // 说明是文件上传
        showItem.push(item.split('?')[1])
      } else {
        showItem.push(item)
      }
    })
    return showItem.join('; ')
  }
  return value
}

export const genericTextParser = (text: string) => {
  const summarys = advancedTextParser(text)
  // 遍历数据
  const temp = summarys
    ?.map((tempItem: any, index: number) => {
      return `${tempItem.title}：${tempItem.value}`.padEnd(10, ' ')
      // return (
      //   <div>
      //     <span class="form-field-label">{tempItem.title}：</span>
      //     <span class="form-field-value">{tempItem.value}</span>
      //   </div>
      // )
    })
    .join(';  ')
  return temp
}

// 获取节点用户头像
export const getNodeUserAvatar = (
  avatar?: string | undefined,
  sex?: number | undefined,
  name?: string | undefined
) => {
  // node.UserSex == 1 ? manAvatar : womanAvatar
  if (avatar) {
    // 直接获取用户的头像
    return getFileUrl(avatar)
  } else {
    if (sex == 1) {
      return manAvatar
    } else if (sex == 0) {
      return womanAvatar
    } else {
      if (name) {
        return name?.slice(-2)
      }
      return defaultAvatar
    }
  }
  return userAvatar
}

// 获取节点用户头像
export const formatNodeUserToUserAvatarItem = (user?: any) => {
  const avatarInfo: UserAvatarItem = {}
  if (user) {
    avatarInfo.name = user.Name
    avatarInfo.url = getFileUrl(user.Avatar)
  }
  return avatarInfo
}
