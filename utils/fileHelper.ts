import { getFileUrl } from '@/api/common'
import { FileStorageInfo } from '@/api/common/type'
import { ElMessage } from 'element-plus'

// 下载文件
export const handleDownloadFile = async (file: FileStorageInfo) => {
  try {
    const url = await getFileUrl(file.Id)
    if (!url) {
      ElMessage.error('未获取到下载地址')
      return
    }
    const a = document.createElement('a')
    a.href = url
    // 尝试设置下载文件名，若因 CORS 等原因被忽略则会在新标签打开
    a.download = file.FileName || ''
    a.target = '_blank'
    document.body.appendChild(a)
    a.click()
    a.remove()
    ElMessage.success('开始下载文件')
  } catch (err) {
    console.error(err)
    ElMessage.error('下载失败')
  }
}
