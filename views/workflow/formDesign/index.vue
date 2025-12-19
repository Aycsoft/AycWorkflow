<template>
  <div class="w-full">
    <FcDesigner class="form-designer" ref="fcDesignerRef" />
  </div>
</template>

<script setup lang="tsx">
// ================== 导入 ==================
import { ref, unref, reactive, onMounted } from 'vue'
import { useOptionCacheStore } from '@/store/modules/optionCache'

// 工具相关
import { useI18n } from '@/hooks/web/useI18n'
import FcDesigner from '@/components/FormCreateDesigner'
import { ElAvatar, ElTag, ElTabs, ElTabPane } from 'element-plus'
import { IconColorPicker } from '@/components/IconColorPicker'
import { useDesign } from '@/hooks/web/useDesign'
import { useIcon } from '@/hooks/web/useIcon'
const { t } = useI18n()
const optionCache = useOptionCacheStore()
const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('form-design')

const headSetting = ref({
  headTitle: ref('未命名审批'),
  headTip: ref('将自动保存编辑的内容'),
  headTag: ref('流程表单')
})

const tabModel = ref('baseInfo')
const iconColorSet = ref({
  icon: 'vi-tdesign:control-platform',
  color: '#fff',
  bgColor: '#409eff'
})

onMounted(() => {})
</script>
<style lang="less">
:deep(.page-section) {
  padding: 0 !important;
}
.form-schema {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
  box-shadow: 0 1px 4px 0 rgba(17, 31, 44, 0.04);
  border-bottom: 1px solid rgba(126, 134, 142, 0.16);
  padding: 0px 10px 0px;
  // height: 50px;
  .form-schema-tab {
    .el-tabs__header {
      margin: 0px;
    }
    .el-tabs__item {
      font-size: 14px;
      padding: 35px 20px;
    }
    .el-tabs__nav-wrap:after {
      height: 0px;
    }
  }
}
</style>
