// 对象数组中某个字段拼接，默认用逗号隔开
export function joinField<T, K extends keyof T>(
  arr: T[],
  field: string,
  separator: string = ','
): string {
  return arr.map((item) => item[field]).join(separator)
}

export function joinFieldWithFilter<T, K extends keyof T>(
  arr: T[],
  field: string,
  separator: string = ',',
  filterFn?: (value: T[K]) => boolean
): string {
  let values = arr.map((item) => item[field])

  if (filterFn) {
    values = values.filter(filterFn)
  }

  return values.join(separator)
}
