import { ElCheckbox, ElSwitch, ElTag } from 'element-plus'
import { useI18n } from '@/hooks/web/useI18n'
const { t } = useI18n()

/**
 * optionFormat.tsx
 * @description: 表单列表通用格式化工具
 * @author: Young
 * @date: 2025-08-25
 */

export const optionsDefault = [
  { label: t('form.enable'), value: 1 },
  { label: t('form.disable'), value: 0 }
]
export const optionsYesOrNo = [
  { label: t('form.yes'), value: 1 },
  { label: t('form.no'), value: 0 }
]
/**
 * 通用状态配置
 * @param status 状态
 * @param sText 成功文本
 * @param fText 失败文本
 */
export const formatStatus = (
  status: number,
  type: number = 1,
  size: '' | 'small' | 'default' | 'large' = 'default'
) => {
  let sText = ''
  let fText = ''
  switch (type) {
    case 1:
      sText = optionsDefault[0].label
      fText = optionsDefault[1].label
      break
    case 2:
      sText = optionsYesOrNo[0].label
      fText = optionsYesOrNo[1].label
      break
    default:
      break
  }
  return (
    <>
      <ElTag type={status == 0 ? 'danger' : 'success'} size={size} effect="dark">
        {status == 0 ? fText : sText}
      </ElTag>
    </>
  )
}

/**
 * 通用状态配置
 * @param status 状态
 */
export const formatStatusCheckBox = (status: number) => {
  return (
    <>
      <ElCheckbox disabled checked={status == 1 ? true : false}></ElCheckbox>
    </>
  )
}
/**
 * 通用状态配置
 * @param status 状态
 */
export const formatStatusCheckBoxBool = (status: boolean) => {
  return (
    <>
      <ElCheckbox checked={status}></ElCheckbox>
    </>
  )
}

/**
 * 通用状态配置
 * @param status 状态
 */
export const formatStatusSwitch = (status: number) => {
  return (
    <>
      <ElSwitch disabled modelValue={status == 1 ? true : false} />
    </>
  )
}
/**
 * 通用状态配置
 * @param status 状态
 */
export const formatStatusSwitchBool = (status: boolean) => {
  return (
    <>
      <ElSwitch disabled modelValue={status} />
    </>
  )
}

/**
 * 通用金额格式化
 * @param status 状态
 */
export const formatterAmount = (value: any, type: any = '$') => {
  return `${type} ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}
// export const parserAmount = (value: any, type: any = '￥') => {
//   return value.replace(/\$\s?|(,*)/g, '')
// }
export const parserAmount = (value: any, symbol: string = '$') => {
  // 动态生成正则，转义特殊字符
  const reg = new RegExp(`${symbol.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}\\s?|,`, 'g')
  return value.replace(reg, '')
}

/**
 * 格式化金额，保留两位小数，可加自定义前缀或后缀
 * @param value 金额
 * @param options 配置项 { prefix?: string, suffix?: string }
 * @returns 格式化后的金额字符串
 */
export const formatAmountWithAffix = (
  value: number | string,
  options?: { prefix?: string; suffix?: string }
) => {
  const num = Number(value) || 0
  const formatted = num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  const prefix = options?.prefix ?? ''
  const suffix = options?.suffix ?? ''
  return `${prefix}${formatted}${suffix ? ' ' + suffix : ''}`
}

/**
 * 解析金额字符串，移除前缀和后缀，转换为数字
 * @param value 格式化后的金额字符串
 * @param options 配置项 { prefix?: string, suffix?: string }
 * @returns 解析后的数字
 */
export const parseAmountWithAffix = (
  value: string,
  options?: { prefix?: string; suffix?: string }
) => {
  let str = value
  if (options?.prefix) {
    str = str.replace(options.prefix, '').trim()
  }
  if (options?.suffix) {
    str = str.replace(options.suffix, '').trim()
  }
  const num = parseFloat(str.replace(/,/g, ''))
  return isNaN(num) ? 0 : num
}

/**
 * 格式化百分比，保留两位小数
 * @param value 百分比数值
 * @returns 格式化后的百分比字符串
 */
export const formatPercentage = (value: number | string) => {
  const num = Number(value) || 0
  return `${num.toFixed(2)}%`
}

/**
 * 解析百分比字符串，移除百分号，转换为数字
 * @param value 格式化后的百分比字符串
 * @returns 解析后的数字
 */
export const parsePercentage = (value: string) => {
  const str = value.replace('%', '').trim()
  const num = parseFloat(str)
  return isNaN(num) ? 0 : num
}
