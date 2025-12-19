/**
 * 处理日期时间工具
 */
import dayjs from 'dayjs'
import { useI18n } from '@/hooks/web/useI18n'

const DATE_TIME_FORMAT = 'YYYY-MM-DD HH:mm:ss'
const DATE_FORMAT = 'YYYY-MM-DD'

export function formatToDateTime(date?: dayjs.ConfigType, format = DATE_TIME_FORMAT): string {
  if (dayjs(date).isValid()) {
    return dayjs(date).format(format)
  }
  return ''
}

export function formatToDate(date?: dayjs.ConfigType, format = DATE_FORMAT): string {
  if (dayjs(date).isValid()) {
    return dayjs(date).format(format)
  }
  return ''
}

/**
 * 计算两个时间的差，返回易读的相对时间
 * @param date 要比较的时间
 * @param baseDate 当前时间
 * @returns 相对时间字符串，如 "10秒前"、"2分钟前"、"1小时前" 等
 */
export function getTimeAgo(date: dayjs.ConfigType, baseDate?: dayjs.ConfigType): string {
  const { t } = useI18n()
  const targetDate = dayjs(date)
  const base = baseDate ? dayjs(baseDate) : dayjs()

  if (!targetDate.isValid()) {
    return ''
  }

  const diffInSeconds = base.diff(targetDate, 'second')

  // 如果是未来时间
  if (diffInSeconds < 0) {
    return formatToDateTime(date)
  }
  // 小于10秒
  if (diffInSeconds < 10) {
    return `${t('common.justNow')}`
  }

  // 小于1分钟
  if (diffInSeconds < 60) {
    return `${diffInSeconds}${t('common.secondAgo')}`
  }

  // 小于1小时
  const diffInMinutes = Math.floor(diffInSeconds / 60)
  if (diffInMinutes < 60) {
    return `${diffInMinutes}${t('common.minuteAgo')}`
  }

  // 小于1天
  const diffInHours = Math.floor(diffInMinutes / 60)
  if (diffInHours < 24) {
    return `${diffInHours}${t('common.hourAgo')}`
  }

  // 小于1月（30天）
  const diffInDays = Math.floor(diffInHours / 24)
  if (diffInDays < 30) {
    return `${diffInDays}${t('common.dayAgo')}`
  }

  // 小于1年（12个月）
  const diffInMonths = Math.floor(diffInDays / 30)
  if (diffInMonths < 12) {
    return `${diffInMonths}${t('common.monthAgo')}`
  }

  // 1年以上
  const diffInYears = Math.floor(diffInMonths / 12)
  return `${diffInYears}${t('common.yearAgo')}`
}

/**
 * 获取相对时间（更精确的月份计算）
 * @param date 要比较的时间
 * @param baseDate 当前时间
 * @returns 相对时间字符串
 */
export function getTimeAgoAccurate(date: dayjs.ConfigType, baseDate?: dayjs.ConfigType): string {
  const { t } = useI18n()
  const targetDate = dayjs(date)
  const base = baseDate ? dayjs(baseDate) : dayjs()

  if (!targetDate.isValid()) {
    return ''
  }

  // 如果是未来时间
  if (base.isBefore(targetDate)) {
    return formatToDateTime(date)
  }

  const diffInSeconds = base.diff(targetDate, 'second')
  const diffInMinutes = base.diff(targetDate, 'minute')
  const diffInHours = base.diff(targetDate, 'hour')
  const diffInDays = base.diff(targetDate, 'day')
  const diffInMonths = base.diff(targetDate, 'month')
  const diffInYears = base.diff(targetDate, 'year')
  if (diffInSeconds < 10) {
    return `${t('common.justNow')}`
  } else if (diffInSeconds < 60) {
    return `${diffInSeconds}${t('common.secondAgo')}`
  } else if (diffInMinutes < 60) {
    return `${diffInMinutes}${t('common.minuteAgo')}`
  } else if (diffInHours < 24) {
    return `${diffInHours}${t('common.hourAgo')}`
  } else if (diffInDays < 30) {
    return `${diffInDays}${t('common.dayAgo')}`
  } else if (diffInMonths < 12) {
    return `${diffInMonths}${t('common.monthAgo')}`
  } else {
    return `${diffInYears}${t('common.yearAgo')}`
  }
}

/**
 * 计算两个时间的耗时，返回“X天X小时X分钟X秒”格式
 * @param start 开始时间
 * @param end 结束时间
 * @returns 耗时字符串
 */
export function getDurationText(start: dayjs.ConfigType, end: dayjs.ConfigType): string {
  if (end == '0001-01-01 00:00:00') {
    end = new Date()
  }
  const startDate = dayjs(start)
  const endDate = dayjs(end)
  if (!startDate.isValid() || !endDate.isValid()) return ''

  let diff = endDate.diff(startDate, 'second')
  if (diff < 0) diff = 0

  const days = Math.floor(diff / (24 * 3600))
  const hours = Math.floor((diff % (24 * 3600)) / 3600)
  const minutes = Math.floor((diff % 3600) / 60)
  const seconds = diff % 60

  let result = ''
  if (days > 0) result += `${days}天`
  if (hours > 0) result += `${hours}小时`
  if (minutes > 0) result += `${minutes}分钟`
  if (seconds > 0 || result === '') result += `${seconds}秒`
  return result
}

export const dateUtil = dayjs
