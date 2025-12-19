<template>
  <div>
    <div class="instance-header">
      <h3 class="instance-title">创建流程实例</h3>
      <ElInput
        v-model="localSearchKeyWord"
        style="width: 440px; height: 40px"
        placeholder="搜索流程表单"
        @input="onSearch"
      >
        <template #append>
          <BaseButton style="display: flex">
            <Icon icon="vi-ep:search" />
          </BaseButton>
        </template>
      </ElInput>
      <BaseButton type="default" round>
        <Icon icon="vi-ant-design:history-outlined" />
        <span>历史记录</span>
      </BaseButton>
    </div>
    <div class="instance-select-layout">
      <!-- 左侧分类列表 -->
      <div class="scheme-group-panel h-[calc(80vh-65px)] w-150px">
        <div
          class="scheme-group-item"
          :class="{ active: currentCategory === '' }"
          @click="emitCategory('')"
        >
          全部
        </div>
        <div
          v-for="group in schemeGroupList"
          :key="group.Id"
          class="scheme-group-item"
          :class="{ active: currentCategory === group.Id }"
          @click="emitCategory(group.Id)"
        >
          {{ group.Name }}
        </div>
      </div>
      <!-- 右侧模版卡片区 -->
      <ElScrollbar height="calc(80vh-65px)">
        <div class="scheme-list-panel">
          <div class="scheme-list-title">
            <Icon icon="vi-ant-design:question-circle-twotone" style="top: 3px" />
            选择流程进行申请
          </div>
          <div class="scheme-card-list">
            <div
              v-for="scheme in filteredSchemeList"
              :key="scheme.Id"
              class="scheme-card"
              @click="emitScheme(scheme)"
            >
              <div
                class="scheme-card-head"
                :style="{
                  background: getHeadBgColor(scheme.IconBg),
                  color: scheme.IconColor || '#fff'
                }"
              >
                <Icon :size="32" :icon="scheme.Icon || 'vi-tdesign:list'" />
              </div>
              <div class="scheme-card-content">
                <div class="scheme-card-title">
                  <span class="font-bold">{{ scheme.Name }}</span>
                  <ElTag type="primary" effect="plain" round>
                    <div class="flex items-center gap-1">
                      <Icon icon="vi-ant-design:tag-twotone" />
                      {{ scheme.CategoryName }}
                    </div>
                  </ElTag>
                </div>
                <div class="scheme-card-desc">{{ scheme.Description }}</div>
              </div>
            </div>
          </div>
        </div>
      </ElScrollbar>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElInput, ElScrollbar, ElTag } from 'element-plus'
import { Icon } from '@/components/Icon'
import { darken, lighten } from '@/utils/color'

const props = defineProps<{
  schemeGroupList: any[]
  schemeList: any[]
  currentCategory: string
  searchKeyWord: string
}>()
const emit = defineEmits(['selectCategory', 'search', 'selectScheme'])

const localSearchKeyWord = ref(props.searchKeyWord)
watch(
  () => props.searchKeyWord,
  (val) => {
    localSearchKeyWord.value = val
  }
)

const emitCategory = (id: string) => {
  emit('selectCategory', id)
}
const onSearch = (val: string) => {
  emit('search', val)
}
const emitScheme = (scheme: any) => {
  emit('selectScheme', scheme)
}
const filteredSchemeList = computed(() => {
  if (!props.currentCategory) return props.schemeList
  return props.schemeList.filter((s) => s.Category === props.currentCategory)
})
const getHeadBgColor = (color: string) => {
  color = color || '#409eff'
  return `linear-gradient(235deg, ${lighten(color, 8)}, ${darken(color, 16)})`
}
</script>

<style scoped lang="less">
.instance-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 50px;
  padding-bottom: 15px;
  --input-head-border-radius: 20px;

  :deep(.el-input-group) {
    box-shadow: var(--el-box-shadow-lighter);
    border-radius: var(--input-head-border-radius);
  }

  :deep(.el-input__wrapper) {
    border-radius: var(--input-head-border-radius) 0px 0px var(--input-head-border-radius);
    padding: 1px 18px;
  }

  :deep(.el-input-group__append) {
    border-radius: 0px var(--input-head-border-radius) var(--input-head-border-radius) 0px;
    background-color: var(--el-color-primary);
    color: var(--el-color-white);
    box-shadow: unset;
  }
}

.instance-select-layout {
  display: flex;
  gap: 0px;
  align-items: flex-start;
  background-color: var(--app-content-bg-color);
}

.scheme-group-panel {
  background-color: var(--el-dialog-bg-color);
  width: 150px;
  min-width: 150px;
  border-radius: 8px 0 0 8px;
  box-shadow: 0 2px 8px #f0f1f2;
  padding: 24px 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.scheme-group-item {
  padding: 12px 24px;
  font-size: 16px;
  color: #333;
  cursor: pointer;
  transition: background 0.2s;
  border-left: 4px solid transparent;
}

.scheme-group-item.active {
  background: #e6f7ff;
  color: #409eff;
  border-left: 4px solid #409eff;
  font-weight: bold;
}

.scheme-list-panel {
  padding: 24px;
}

.scheme-list-title {
  font-size: 14px;
  margin-bottom: 18px;
  color: var(--el-text-color-placeholder);
}

.scheme-card-list {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
}

.scheme-card {
  --scheme-card-border-radius: 16px;
  width: 240px;
  border-radius: var(--scheme-card-border-radius);
  box-shadow: 0 2px 8px #e0e3e8;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  margin-bottom: 12px;
  transition:
    box-shadow 0.2s,
    transform 0.2s;
  background: var(--el-dialog-bg-color);

  .scheme-card-head {
    border-radius: var(--scheme-card-border-radius) var(--scheme-card-border-radius) 0 0;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 60px;
  }

  .scheme-card-content {
    padding: 10px 16px;

    .scheme-card-title {
      font-size: 14px;
      margin-bottom: 8px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .scheme-card-desc {
      font-size: 13px;
      margin-bottom: 8px;
      color: var(--el-text-color-placeholder);
    }
  }
}

.scheme-card:hover {
  box-shadow: var(--el-box-shadow);
  transform: translateY(-5px);
}
</style>
