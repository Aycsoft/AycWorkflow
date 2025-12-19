import manAvatar from '@/assets/imgs/manager-man.png'
import womanAvatar from '@/assets/imgs/manager-woman.png'
import userAvatar from '@/assets/imgs/user.png'
import defaultAvatar from '@/assets/imgs/avatar.png'
import { getFileUrl } from '@/api/common'
import { ElImage } from 'element-plus'

// 获取节点用户头像
export const getNodeMemberAvatar = (avatar?: string | undefined, name?: string | undefined) => {
  // node.UserSex == 1 ? manAvatar : womanAvatar
  let avatarUrl = ''
  if (avatar) {
    // 直接获取用户的头像
    avatarUrl = getFileUrl(avatar)
  }

  return (
    <>
      {avatarUrl ? (
        <ElImage class="user-node-avatar" src={avatarUrl} />
      ) : (
        <div class="member-avatar">{name?.slice(-2)}</div>
      )}
    </>
  )
}
