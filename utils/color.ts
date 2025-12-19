/**
 * 判断是否 十六进制颜色值.
 * 输入形式可为 #fff000 #f00
 *
 * @param   String  color   十六进制颜色值
 * @return  Boolean
 */
export const isHexColor = (color: string) => {
  const reg = /^#([0-9a-fA-F]{3}|[0-9a-fA-f]{6})$/
  return reg.test(color)
}

/**
 * RGB 颜色值转换为 十六进制颜色值.
 * r, g, 和 b 需要在 [0, 255] 范围内
 *
 * @return  String          类似#ff00ff
 * @param r
 * @param g
 * @param b
 */
export const rgbToHex = (r: number, g: number, b: number) => {
  // tslint:disable-next-line:no-bitwise
  const hex = ((r << 16) | (g << 8) | b).toString(16)
  return '#' + new Array(Math.abs(hex.length - 7)).join('0') + hex
}

/**
 * 将RGB文本转换为十六进制颜色值
 * @param {string} rgbText - RGB颜色文本，如 "rgb(205, 238, 255)"
 * @returns {string} 十六进制颜色值，如 "#cdeeff"
 */
function rgbTextToHex(rgbText) {
  // 支持多种RGB格式
  const patterns = [
    /rgb\((\d+),\s*(\d+),\s*(\d+)\)/, // rgb(205, 238, 255)
    /rgba?\((\d+),\s*(\d+),\s*(\d+)/, // 支持rgba格式
    /(\d+),\s*(\d+),\s*(\d+)/ // 直接数字
  ]

  let r, g, b

  for (const pattern of patterns) {
    const match = rgbText.match(pattern)
    if (match) {
      r = parseInt(match[1])
      g = parseInt(match[2])
      b = parseInt(match[3])
      break
    }
  }

  if (r === undefined || g === undefined || b === undefined) {
    throw new Error('无法解析RGB格式')
  }

  // 验证范围
  if (r < 0 || r > 255 || g < 0 || g > 255 || b < 0 || b > 255) {
    throw new Error('RGB数值必须在0-255范围内')
  }

  // 转换为十六进制
  const toHex = (num) => {
    const hex = num.toString(16)
    return hex.length === 1 ? '0' + hex : hex
  }

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

/**
 * 将 HEX 颜色转换为 RGB 表示
 * @param {string} hex 要转换的颜色
 * @returns 传入颜色的 RGB 表示
 */
export const hexToRGB = (hex: string, opacity?: number) => {
  let sHex = hex.toLowerCase()
  if (isHexColor(hex)) {
    if (sHex.length === 4) {
      let sColorNew = '#'
      for (let i = 1; i < 4; i += 1) {
        sColorNew += sHex.slice(i, i + 1).concat(sHex.slice(i, i + 1))
      }
      sHex = sColorNew
    }
    const sColorChange: number[] = []
    for (let i = 1; i < 7; i += 2) {
      sColorChange.push(parseInt('0x' + sHex.slice(i, i + 2)))
    }
    return opacity
      ? 'RGBA(' + sColorChange.join(',') + ',' + opacity + ')'
      : 'RGB(' + sColorChange.join(',') + ')'
  }
  return sHex
}

/**
 * 判断颜色是否为深色
 * @param color 十六进制颜色
 */
export const colorIsDark = (color: string) => {
  if (!isHexColor(color)) return
  const [r, g, b] = hexToRGB(color)
    .replace(/(?:\(|\)|rgb|RGB)*/g, '')
    .split(',')
    .map((item) => Number(item))
  return r * 0.299 + g * 0.578 + b * 0.114 < 192
}

/**
 * 使 HEX 颜色变暗指定百分比
 * @param {string} color 要处理的颜色
 * @param {number} amount 变暗的百分比
 * @returns {string} 处理后的 HEX 颜色
 */
export const darken = (color: string, amount: number) => {
  if (!isHexColor(color)) {
    try {
      color = rgbTextToHex(color)
    } catch (error) {
      console.error(error)
      return color
    }
  }
  color = color.indexOf('#') >= 0 ? color.substring(1, color.length) : color
  amount = Math.trunc((255 * amount) / 100)
  return `#${subtractLight(color.substring(0, 2), amount)}${subtractLight(
    color.substring(2, 4),
    amount
  )}${subtractLight(color.substring(4, 6), amount)}`
}

/**
 * 使 6 位 HEX 颜色变亮指定百分比
 * @param {string} color 要变亮的颜色
 * @param {number} amount 变亮的百分比
 * @returns {string} 处理后的 HEX 颜色
 */
export const lighten = (color: string, amount: number) => {
  // console.log(isHexColor(color))
  if (!isHexColor(color)) {
    try {
      color = rgbTextToHex(color)
    } catch (error) {
      console.error(error)
      return color
    }
  }
  color = color.indexOf('#') >= 0 ? color.substring(1, color.length) : color
  amount = Math.trunc((255 * amount) / 100)
  return `#${addLight(color.substring(0, 2), amount)}${addLight(
    color.substring(2, 4),
    amount
  )}${addLight(color.substring(4, 6), amount)}`
}

/* Suma el porcentaje indicado a un color (RR, GG o BB) hexadecimal para aclararlo */
/**
 * 给 HEX 颜色的 R、G 或 B 分量增加指定百分比，使其变亮
 * @param {string} color 要变亮的颜色分量
 * @param {number} amount 增加的百分比
 * @returns {string} 处理后的颜色分量
 */
const addLight = (color: string, amount: number) => {
  const cc = parseInt(color, 16) + amount
  const c = cc > 255 ? 255 : cc
  return c.toString(16).length > 1 ? c.toString(16) : `0${c.toString(16)}`
}

/**
 * 计算 rgb 颜色的亮度
 * @param {number} r 红色分量
 * @param {number} g 绿色分量
 * @param {number} b 蓝色分量
 */
const luminanace = (r: number, g: number, b: number) => {
  const a = [r, g, b].map((v) => {
    v /= 255
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  })
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722
}

/**
 * 计算两个 rgb 颜色的对比度
 * @param {string} rgb1 rgb 颜色1
 * @param {string} rgb2 rgb 颜色2
 */
const contrast = (rgb1: string[], rgb2: number[]) => {
  return (
    (luminanace(~~rgb1[0], ~~rgb1[1], ~~rgb1[2]) + 0.05) /
    (luminanace(rgb2[0], rgb2[1], rgb2[2]) + 0.05)
  )
}

/**
 * 根据背景色与黑/白色的对比度，判断最佳文本颜色（黑或白）
 * @param hexColor - 用户最后选择的颜色
 */
export const calculateBestTextColor = (hexColor: string) => {
  const rgbColor = hexToRGB(hexColor.substring(1))
  const contrastWithBlack = contrast(rgbColor.split(','), [0, 0, 0])

  return contrastWithBlack >= 12 ? '#000000' : '#FFFFFF'
}

/**
 * 给 HEX 颜色的 R、G 或 B 分量减少指定百分比，使其变暗
 * @param {string} color 要变暗的颜色分量
 * @param {number} amount 减少的百分比
 * @returns {string} 处理后的颜色分量
 */
const subtractLight = (color: string, amount: number) => {
  const cc = parseInt(color, 16) - amount
  const c = cc < 0 ? 0 : cc
  return c.toString(16).length > 1 ? c.toString(16) : `0${c.toString(16)}`
}

/**
 * 混合两个颜色
 *
 * @param {string} color1 - 第一个颜色，必须是以 # 开头的 6 位十六进制颜色
 * @param {string} color2 - 第二个颜色，必须是以 # 开头的 6 位十六进制颜色
 * @param {number} [weight=0.5] - color1 的权重，范围 0~1，0 表示全部为 color2，1 表示全部为 color1
 * @returns {string} 混合后的颜色，6 位十六进制颜色，以 # 开头
 */
export const mix = (color1: string, color2: string, weight: number = 0.5): string => {
  let color = '#'
  for (let i = 0; i <= 2; i++) {
    const c1 = parseInt(color1.substring(1 + i * 2, 3 + i * 2), 16)
    const c2 = parseInt(color2.substring(1 + i * 2, 3 + i * 2), 16)
    const c = Math.round(c1 * weight + c2 * (1 - weight))
    color += c.toString(16).padStart(2, '0')
  }
  return color
}
