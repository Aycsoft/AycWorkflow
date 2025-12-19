/**
 * 遍历获取指定条件的完整对象
 * @param datas 数据列表
 * @param keyName 索引字段名
 * @param keyValue 索引值
 * @param isTree 是否树形数据（默认false）
 * @param childrenName 树形数据的子节点字段名（默认'children'）
 * @returns 找到的完整对象，未找到返回空对象
 */
export const foreachGetData = (
  datas,
  keyName,
  keyValue,
  isTree = false,
  childrenName = 'children'
) => {
  if (!datas || !Array.isArray(datas)) {
    return {}
  }

  // 平铺数据查找
  if (!isTree) {
    const foundItem = datas.find((item) => item[keyName] === keyValue)
    return foundItem ? foundItem : {}
  }

  // 树形数据递归查找
  for (const item of datas) {
    if (item[keyName] === keyValue) {
      return item
    }

    if (item[childrenName]?.length) {
      const result = foreachGetData(
        item[childrenName],
        keyName,
        keyValue,
        true, // 保持树形查找
        childrenName
      )
      // 检查是否找到了有效对象（非空对象）
      if (Object.keys(result).length > 0) {
        return result
      }
    }
  }

  return {}
}
