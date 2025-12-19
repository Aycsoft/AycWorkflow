<template>
  <div>
    <div style="margin-bottom: 20px">
      <p class="item-desc">延时方式</p>
      <ElRadioGroup v-model="config.type">
        <ElRadioButton label="FIXED">固定时长</ElRadioButton>
        <ElRadioButton label="AUTO">自动计算</ElRadioButton>
      </ElRadioGroup>
    </div>
    <div v-if="config.type === 'FIXED'">
      <ElInput style="width: 180px" placeholder="时间单位" type="number" v-model="config.time">
        <template #append>
          <ElSelect style="width: 75px" v-model="config.unit" placeholder="请选择">
            <ElOption label="天" value="D" />
            <ElOption label="小时" value="H" />
            <ElOption label="分钟" value="M" />
          </ElSelect>
        </template>
      </ElInput>
      <span class="item-desc"> 后进入下一步</span>
    </div>
    <div class="item-desc" v-else>
      <ElTimePicker
        value-format="HH:mm:ss"
        style="width: 150px"
        v-model="config.dateTime"
        placeholder="任意时间点"
      />
      <span class="item-desc"> 后进入下一步</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ElRadioGroup,
  ElRadioButton,
  ElInput,
  ElSelect,
  ElOption,
  ElTimePicker
} from 'element-plus'

const props = defineProps<{
  config: {
    type: string
    time?: number
    unit?: string
    dateTime?: string
  }
}>()
</script>

<style scoped>
.item-desc {
  color: #939494;
}
</style>
