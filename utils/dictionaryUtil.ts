import { useDictionaryStoreWithOut } from '@/store/modules/dictionary'
import { useI18n } from '@/hooks/web/useI18n'
import { nextTick } from 'vue'
const { t, localeLang } = useI18n()

/**
 * 初始化全部字典
 * 自动刷新，无数据时会自动请求后台
 */
export function initDicItem() {
  const store = useDictionaryStoreWithOut()
  store.setLoadCount(0)
  // 判断是否有数据，没有则自动刷新
  store.fetchProductDictionary(true)
  store.fetchDataItem(true)
}

/**
 * 快速获取数据字典或产品字典的 label
 * 自动刷新，无数据时会自动请求后台
 */
export function getDictionaryLabel(
  type: string,
  code: string | number | undefined,
  isProduct = false
) {
  const store = useDictionaryStoreWithOut()
  // 判断是否有数据，没有则自动刷新
  if (isProduct) {
    if (!store.productDictionary[type]) {
      store.fetchProductDictionary(true)
    }
    return store.getProductLabel(type, code || (code == 0 ? '0' : ''))
  } else {
    if (!store.dataItem[type]) {
      store.fetchDataItem(true)
    }
    return store.getDataItemLabel(type, code || (code == 0 ? '0' : ''))
  }
}

/**
 * 快速获取数据字典或产品字典的 label
 * 自动刷新，无数据时会自动请求后台
 */
export function getDictionaryInfo(
  type: string,
  code: string | number | undefined,
  isProduct = false
) {
  const store = useDictionaryStoreWithOut()
  // 判断是否有数据，没有则自动刷新
  if (isProduct) {
    if (!store.productDictionary[type]) {
      store.fetchProductDictionary(true)
    }
    return store.getProductInfo(type, code || '')
  } else {
    if (!store.dataItem[type]) {
      store.fetchDataItem(true)
    }
    return store.getDataItemInfo(type, code || '')
  }
}

/**
 * 快速获取整个类型的字典对象（自动刷新）
 */
export function getDictionaryType(type: string, isProduct = false) {
  const store = useDictionaryStoreWithOut()
  if (isProduct) {
    if (!store.productDictionary[type]) {
      store.fetchProductDictionary(true)
    }
    return store.getProductType(type)
  } else {
    if (!store.dataItem[type]) {
      store.fetchDataItem(true)
    }
    return store.getDataItemType(type)
  }
}

/**
 * 获取产品字典信息，因为产品数据大部分基于自定义
 * @param type 类型，参考产品字典
 * @returns
 */
export function getProducDictionarytInfo(type: string, code: string | number | undefined) {
  const store = useDictionaryStoreWithOut()
  if (!store.productDictionary[type]) {
    store.fetchProductDictionary(true)
  }
  return store.getProductInfo(type, code || '')
}

/**
 * 获取全部产品字典（自动刷新）
 */
export function getAllProductDictionary() {
  const store = useDictionaryStoreWithOut()
  if (!Object.keys(store.productDictionary).length) {
    store.fetchProductDictionary(true)
  }
  return store.getAllProductDictionary
}

/**
 * 获取全部数据字典（自动刷新）
 */
export function getAllDataItemDictionary() {
  const store = useDictionaryStoreWithOut()
  if (!Object.keys(store.dataItem).length) {
    store.fetchDataItem(true)
  }
  return store.getAllDataItem
}

/**
 * 根据type获取字典的数组形式（如 [{label:'北京',value:'111'}]）
 * 自动刷新，无数据时会自动请求后台
 */
export function getDictionaryList(type: string) {
  const store = useDictionaryStoreWithOut()

  if (!store.dataItem[type]) {
    store.fetchDataItem(true)
  }
  const dicObj = store.getDataItemType(type)
  return Object.entries(dicObj).map(([value, item]) => ({
    label: localeLang == 'en' ? item.ItemEnName || '' : item.ItemName || '',
    value: isNaN(Number(value)) ? value : Number(value)
  }))
  // return Object.entries(dicObj).map(([value, label]) => ({
  //   label,
  //   value: isNaN(Number(value)) ? value : Number(value)
  // }))
}

/**
 * 根据type获取字典的数组形式（如 [{label:'北京',value:'111'}]）
 * 自动刷新，无数据时会自动请求后台
 */
export function getProductDictionaryList(type: string, fieldId: string = 'Name') {
  const store = useDictionaryStoreWithOut()
  if (!store.productDictionary[type]) {
    store.fetchProductDictionary(true)
  }
  const dicObj = store.getProductType(type)
  const dicMap = Object.entries(dicObj).map(([value, label]) => ({
    label: label[fieldId] || '',
    value: isNaN(Number(value)) || Number(value) > 10000 ? value : Number(value)
  }))
  // console.log('dicMap', dicMap)
  return dicMap
}
