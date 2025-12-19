<template>
  <div class="w-full">
    <!-- 审批表单页面 -->
    <FcDesigner
      ref="fcDesignerRef"
      class="form-designer"
      :height="designerHeight"
      :config="formDesignConfig"
      @save="handleSave"
    />
  </div>
</template>

<script setup lang="tsx">
// ================== 导入 ==================
import { ref, computed, onMounted, onUnmounted, unref, watch, nextTick } from 'vue'
import { useOptionCacheStore } from '@/store/modules/optionCache'

// 工具相关
import { useI18n } from '@/hooks/web/useI18n'
import FcDesigner from '@/components/FormCreateDesigner'
import { useDesign } from '@/hooks/web/useDesign'
import { useUserStoreWithOut } from '@/store/modules/user'
import { ElMessage } from 'element-plus'
import MemberSelectDialog from '@/views/base/user/components/memberSelectDialog.vue'
import MemberSelectDragRule from '@/views/base/user/components/rule/memberSelectRule'
// import CustomUpload from './rule/upload'
// import CustomSelect from '@/components/FormCreateDesigner/config/rule/select'
// import uniqueId from '@form-create/utils/lib/unique'

// ================== 变量 ==================
const userStore = useUserStoreWithOut()
const globalFetch = FcDesigner.designerForm.fetch
const { t } = useI18n()
const optionCache = useOptionCacheStore()
const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('form-design')

const props = defineProps({
  designFormData: {
    type: Object,
    default: () => ({})
  }
})

const formDesignConfig = ref({
  // showSaveBtn: true,
  ai: {
    // 自定义AI接口地址，好像是Plus才有这个功能，写着玩
    api: 'https://api.form-create.com/ai/v1/chat/form'
  },
  //配置field是否可以编辑
  fieldReadonly: false,
  //配置name是否可以编辑
  nameReadonly: false
})
const emit = defineEmits(['saveForm'])

const handleSave = (data) => {
  console.log('保存数据', data)
  // 保存数据到服务器
  // ...
  // 提示保存成功
  ElMessage.success(t('form.saveSuccess'))
  emit('saveForm', data)
}

const testFuction = (res) => {
  console.log(res)
}

const fcDesignerRef = ref()

// 计算设计器高度
const designerHeight = computed(() => {
  return 'calc(100vh - 220px)' // 减去头部高度
})
// 设置 请求前置，用于处理表单组件请求的token等，主要是不暴露出去，也可以通过beforeFetch单独处理
FcDesigner.designerForm.fetch = FcDesigner.formCreate.fetch = (config) => {
  config.headers[userStore.getTokenKey] = userStore.getToken
  return globalFetch(config)
}

watch(
  () => props.designFormData,
  async (formData) => {
    if (formData) {
      // console.log('formData', formData)
      // 回显设计的表单
      await nextTick()
      fcDesignerRef.value.setOptions(formData.Options || {})
      fcDesignerRef.value.setRule(formData.Rules || [])
    } else {
      await nextTick()
      // 清空设计器
      fcDesignerRef.value.setOptions({})
      fcDesignerRef.value.setRule([])
    }
    // console.log('designFormData变化了', newVal)
    // 可以在这里添加逻辑来处理数据变化后的操作
  }
)

const getDesigner = () => {
  return fcDesignerRef.value
}
defineExpose({
  getDesigner
})

onMounted(async () => {
  fcDesignerRef.value.setOptions(props.designFormData?.Options || {})
  fcDesignerRef.value.setRule(props.designFormData?.Rules || [])
  // 页面加载完成后的初始化
  // try {
  //   // 示例：从服务器端获取保存的JSON规则
  //   const { data } = await axios.get('/api/getForm')
  //   const { ruleJson, optionsJson } = data
  //   // 回显设计的表单
  //   fcDesignerRef.value.setOptions(optionsJson)
  //   fcDesignerRef.value.setRule(ruleJson)
  // } catch (error) {
  //   console.error('加载表单数据失败', error)
  // }
  // 添加业务组件
  // console.log('设计器实例', fcDesignerRef.value)
  if (fcDesignerRef.value) {
    FcDesigner.component('memberSelect', MemberSelectDialog)
    fcDesignerRef.value.addMenu({
      name: 'custom'
    })
    // 加载成员选择组件
    fcDesignerRef.value.addComponent(MemberSelectDragRule)
  }
})
</script>

<style lang="less" scoped></style>
