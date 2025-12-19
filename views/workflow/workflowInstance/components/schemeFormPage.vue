<template>
  <div class="instance-form-layout">
    <!-- 表单头部 -->
    <div class="form-header">
      <div class="form-header-left">
        <ElButton type="default" @click="emitBack">
          <Icon icon="vi-tdesign:arrow-left" />
          <span>返回 </span>
        </ElButton>
      </div>
      <div class="form-header-center">
        <div
          class="form-header-icon"
          :style="{
            background: scheme.IconBg || '#409eff',
            color: scheme.IconColor || '#fff'
          }"
        >
          <Icon :size="20" :icon="scheme.Icon || 'vi-tdesign:list'" />
        </div>
        <div class="form-header-title">{{ scheme.Name }}</div>
      </div>
      <div class="form-header-right">
        <ElButton type="default" @click="emitSubmit">
          <Icon icon="vi-tdesign:user-arrow-up" />
          <span>发起申请 </span>
        </ElButton>
      </div>
    </div>
    <!-- 表单+流程进度 -->
    <div class="form-progress-wrap">
      <div class="progress-panel">
        <ProgressInfo :workflowSchemeId="scheme.Id" />
      </div>
    </div>
    <designForm v-show="false" />
  </div>
</template>

<script setup lang="ts">
import { ElButton } from 'element-plus'
import ProgressInfo from '@/views/workflow/schemeDesign/progressInfo.vue'
import designForm from '../../schemeDesign/designForm.vue'
import { Icon } from '@/components/Icon'

const props = defineProps<{ scheme: any }>()
const emit = defineEmits(['back', 'submit'])

const emitBack = () => {
  emit('back')
}
const emitSubmit = () => {
  emit('submit')
}
</script>

<style scoped lang="less">
.instance-form-layout {
  background: #fff;
  border-radius: 8px;
  padding: 0;
  min-height: 600px;
}
.form-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 15px;
  box-shadow: 0px 1px 3px 0px var(--el-border-color-light);
  margin-bottom: 15px;
  .form-header-center {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .form-header-icon {
    width: 32px;
    height: 32px;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .form-header-title {
    font-size: 18px;
    font-weight: bold;
  }
}
.form-progress-wrap {
  display: flex;
  gap: 32px;
  align-items: flex-start;
  padding: 32px;
}
.progress-panel {
  flex: 1;
  min-width: 320px;
  max-width: 480px;
  background: #fff;
  border-radius: 8px;
  padding: 0 0 0 24px;
  box-shadow: none;
}
</style>
