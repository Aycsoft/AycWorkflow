import { ElMessage } from 'element-plus'
import { useI18n } from '@/hooks/web/useI18n'
import * as XLSX from 'xlsx'
const { t } = useI18n()

export const exportBlobToExcel = async (blobData, title = '导出数据') => {
  try {
    // 将Blob转换为ArrayBuffer
    const arrayBuffer = await blobData.arrayBuffer()
    // 读取工作簿
    const workbook = XLSX.read(arrayBuffer)
    // 导出文件
    XLSX.writeFile(workbook, `${title}_${new Date().toLocaleString()}.xlsx`)
    ElMessage.success(t('form.exportSuccess'))
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error(t('form.exportFailed'))
  }
}
