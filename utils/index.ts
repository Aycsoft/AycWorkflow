// import { getFileUrl } from '@/api/common'
// import manAvatar from '@/assets/imgs/manager-man.png?url'
// import womanAvatar from '@/assets/imgs/manager-woman.png?url'
// import userAvatar from '@/assets/imgs/user.png?url'
// import defaultAvatar from '@/assets/imgs/avatar.png?url'

/**
 *
 * @param component 需要注册的组件
 * @param alias 组件别名
 * @returns any
 */
export const withInstall = <T>(component: T, alias?: string) => {
  const comp = component as any
  comp.install = (app: any) => {
    app.component(comp.name || comp.displayName, component)
    if (alias) {
      app.config.globalProperties[alias] = component
    }
  }
  return component as T & Plugin
}

/**
 * @param str 需要转下划线的驼峰字符串
 * @returns 字符串下划线
 */
export const humpToUnderline = (str: string): string => {
  return str.replace(/([A-Z])/g, '-$1').toLowerCase()
}

/**
 * @param str 需要转驼峰的下划线字符串
 * @returns 字符串驼峰
 */
export const underlineToHump = (str: string): string => {
  if (!str) return ''
  return str.replace(/\-(\w)/g, (_, letter: string) => {
    return letter.toUpperCase()
  })
}

/**
 * 驼峰转下划线
 * @param str 需要转下划线的驼峰字符串 (如: PurchaseSuppliers, purchaseSuppliers)
 * @returns 下划线分隔的字符串 (如: purchase_suppliers)
 */
export const humpToUnderscore = (str: string): string => {
  if (!str) return ''
  return str
    .replace(/([A-Z])/g, '_$1') // 在大写字母前加下划线
    .toLowerCase() // 转小写
    .replace(/^_/, '') // 移除开头的下划线
}

/**
 * 驼峰转下划线（增强版，处理连续大写字母）
 * @param str 需要转下划线的驼峰字符串
 * @returns 下划线分隔的字符串
 */
export const humpToUnderscoreAdvanced = (str: string): string => {
  if (!str) return ''
  return str
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2') // 处理连续大写字母，如 XMLHttp -> XML_Http
    .replace(/([a-z\d])([A-Z])/g, '$1_$2') // 处理普通驼峰，如 userId -> user_Id
    .toLowerCase() // 转小写
}

/**
 * 驼峰转横杠
 */
export const humpToDash = (str: string): string => {
  return str.replace(/([A-Z])/g, '-$1').toLowerCase()
}

export const setCssVar = (prop: string, val: any, dom = document.documentElement) => {
  dom.style.setProperty(prop, val)
}

export const getCssVar = (prop: string, dom = document.documentElement) => {
  return getComputedStyle(dom).getPropertyValue(prop)
}

/**
 * 查找数组对象的某个下标
 * @param {Array} ary 查找的数组
 * @param {Functon} fn 判断的方法
 */
export const findIndex = <T = Recordable>(ary: Array<T>, fn: Fn): number => {
  if (ary.findIndex) {
    return ary.findIndex(fn)
  }
  let index = -1
  ary.some((item: T, i: number, ary: Array<T>) => {
    const ret: T = fn(item, i, ary)
    if (ret) {
      index = i
      return ret
    }
  })
  return index
}

export const trim = (str: string) => {
  return str.replace(/(^\s*)|(\s*$)/g, '')
}

/**
 * @param {Date | number | string} time 需要转换的时间
 * @param {String} fmt 需要转换的格式 如 yyyy-MM-dd、yyyy-MM-dd HH:mm:ss
 */
export function formatTime(time: Date | number | string, fmt: string) {
  if (!time) return ''
  else {
    const date = new Date(time)
    const o = {
      'M+': date.getMonth() + 1,
      'd+': date.getDate(),
      'H+': date.getHours(),
      'm+': date.getMinutes(),
      's+': date.getSeconds(),
      'q+': Math.floor((date.getMonth() + 3) / 3),
      S: date.getMilliseconds()
    }
    if (/(y+)/.test(fmt)) {
      fmt = fmt.replace(RegExp.$1, (date.getFullYear() + '').substr(4 - RegExp.$1.length))
    }
    for (const k in o) {
      if (new RegExp('(' + k + ')').test(fmt)) {
        fmt = fmt.replace(
          RegExp.$1,
          RegExp.$1.length === 1 ? o[k] : ('00' + o[k]).substr(('' + o[k]).length)
        )
      }
    }
    return fmt
  }
}

/**
 * 生成随机字符串
 */
export function toAnyString() {
  const str: string = 'xxxxx-xxxxx-4xxxx-yxxxx-xxxxx'.replace(/[xy]/g, (c: string) => {
    const r: number = (Math.random() * 16) | 0
    const v: number = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString()
  })
  return str
}

/**
 * 首字母大写
 */
export function firstUpperCase(str: string) {
  return str.toLowerCase().replace(/( |^)[a-z]/g, (L) => L.toUpperCase())
}

/**
 * 把对象转为formData
 */
export function objToFormData(obj: Recordable) {
  const formData = new FormData()
  Object.keys(obj).forEach((key) => {
    formData.append(key, obj[key])
  })
  return formData
}

export const deepCopy = (obj) => {
  return JSON.parse(JSON.stringify(obj))
}

// 头像
export const getUserAvatarText = (name: string | undefined) => {
  if (!name) return ''
  return name.length > 2 ? name.slice(-2) : name
}

// 获取用户头像
// export const getUserAvatar = (avatar?: string | undefined, sex?: number | undefined) => {
//   // node.UserSex == 1 ? manAvatar : womanAvatar
//   if (avatar) {
//     // 直接获取用户的头像
//     return getFileUrl(avatar)
//   } else {
//     if (sex == 1) {
//       return manAvatar
//     } else if (sex == 0) {
//       return womanAvatar
//     } else {
//       return defaultAvatar
//     }
//   }
//   return userAvatar
// }

// 针对表单，处理流程摘要，支持多种复杂情况
export const advancedTextParser = (text) => {
  if (!text) return []
  const lines = text.split(/\r\n|\n/)
  const result: any = []
  let currentItem: any = null

  for (let line of lines) {
    line = line.trim()
    if (!line) continue

    // 使用正则匹配 "标题：值" 格式
    const match = line.match(/^([^：:]+)[：:]\s*(.*)$/)

    if (match) {
      // 如果是新的一条记录，保存上一条并开始新的
      if (currentItem) {
        result.push(currentItem)
      }
      currentItem = {
        title: match[1].trim(),
        value: match[2].trim()
      }
    } else if (currentItem) {
      // 如果不是标准格式，可能是值的续行
      currentItem.value += ' ' + line
    }
  }

  // 添加最后一条记录
  if (currentItem) {
    result.push(currentItem)
  }

  return result
}

export const parseTextToObjectsRegex = (text) => {
  if (!text) return []
  return text
    .split('\r\n')
    .filter((line) => line.trim())
    .map((line) => {
      const match = line.match(/([^：]+)：(.*)/)
      if (match) {
        return {
          title: match[1].trim(),
          value: match[2].trim()
        }
      }
      return null
    })
    .filter((item) => item !== null)
}

// index.ts 末尾添加以下函数：

/**
 * 单位计算方法，保留任意位小数点
 * @param value 输入值（数字、字符串、空值等）
 * @param decimal 小数位数，默认2位
 * @returns 格式化后的字符串，转换失败返回如 "0.00" 格式
 */
export const formatNumberWithDecimal = (
  value: number | string | null | undefined,
  decimal: number = 2
): string => {
  // 参数检查
  if (decimal < 0) decimal = 2

  try {
    // 空值处理
    if (value === null || value === undefined || value === '') {
      return `0${decimal > 0 ? '.' + '0'.repeat(decimal) : ''}`
    }

    // 字符串转数字
    const num = typeof value === 'string' ? parseFloat(value) : value

    // 检查是否为有效数字
    if (isNaN(num as number) || typeof num !== 'number') {
      return `0${decimal > 0 ? '.' + '0'.repeat(decimal) : ''}`
    }

    // 保留小数位
    const multiplier = Math.pow(10, decimal)
    const rounded = Math.round((num as number) * multiplier) / multiplier

    // 格式化为指定小数位
    const [integerPart, decimalPart = ''] = rounded.toString().split('.')
    const paddedDecimal = decimalPart.padEnd(decimal, '0').slice(0, decimal)

    return decimal > 0 ? `${integerPart}.${paddedDecimal}` : integerPart
  } catch (error) {
    // 异常情况返回默认值
    return `0${decimal > 0 ? '.' + '0'.repeat(decimal) : ''}`
  }
}

// 获取分页的缓存Key
export const getStoreListKey = (key, res) => {
  return `${key}List_Page_` + JSON.stringify(res || '')
}
