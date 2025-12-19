<template>
  <div>
    <div class="instance-header">
      <h3 class="instance-title">发起审批</h3>
      <ElInput
        v-model="localSearchKeyWord"
        style="width: 440px; height: 40px"
        placeholder="搜索审批表单"
      >
        <template #append>
          <BaseButton style="display: flex" @click="localSearchKeyWord = ''">
            <Icon icon="vi-ant-design:reload-outlined" />
          </BaseButton>
        </template>
      </ElInput>
      <div>
        <BaseButton type="default" round @click="$emit('show-history')">
          <Icon icon="vi-ant-design:file-sync-outlined" />
          <span>草稿记录</span>
        </BaseButton>
      </div>
    </div>
    <div class="instance-select-layout">
      <div class="scheme-group-panel h-[calc(80vh-65px)] w-150px">
        <div class="pr-[10px] pb-5">
          <ElImage :src="flowImage" class="rounded-[5%] cursor-pointer" />
        </div>
        <ElTabs v-model="localCurrentCategory" :tab-position="'right'" @tab-click="handleTabClick">
          <ElTabPane :label="t('form.all')" name="" />
          <ElTabPane
            v-for="group in schemeGroupList"
            :key="group.Id"
            class="scheme-group-item"
            :class="{ active: localCurrentCategory === group.Id }"
            :label="group.Name"
            :name="group.Id"
          />
        </ElTabs>
      </div>
      <ElScrollbar height="calc(80vh-65px)">
        <div class="scheme-list-panel">
          <div class="scheme-list-title">
            <Icon icon="vi-ant-design:question-circle-twotone" style="top: 3px" />
            选择流程进行申请
          </div>
          <div class="scheme-card-list">
            <div
              v-for="scheme in localFilteredSchemeList"
              :key="scheme.Id"
              class="scheme-card"
              @click="$emit('select-scheme', scheme)"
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
import { ref, watch, computed } from 'vue'
import { ElTabs, ElTabPane, ElInput, ElTag, ElImage, ElScrollbar } from 'element-plus'
import flowImage from '@/assets/imgs/flow3.png'
import { Icon } from '@/components/Icon'
import { useI18n } from '@/hooks/web/useI18n'
import { darken, lighten } from '@/utils/color'

const { t } = useI18n()

interface Props {
  schemeGroupList: any[]
  schemeList: any[]
  currentCategory: string
  searchKeyWord: string
  filteredSchemeList: any[]
  schemeLoading: boolean
}

const props = defineProps<Props>()

const emits = defineEmits(['select-category', 'select-scheme', 'show-history', 'back'])

const localCurrentCategory = ref(props.currentCategory)
const localSearchKeyWord = ref(props.searchKeyWord)

// 本地计算属性，用于显示过滤后的列表
const localFilteredSchemeList = computed(() => {
  return props.filteredSchemeList.filter((s) => s.Name.includes(localSearchKeyWord.value))
})

watch(
  () => props.currentCategory,
  (val) => (localCurrentCategory.value = val)
)

watch(localCurrentCategory, (val) => emits('select-category', val))

const handleTabClick = (pane: any) => {
  const categoryId = pane.props.name
  localCurrentCategory.value = categoryId
  emits('select-category', categoryId)
}

// 获取渐变背景色
const getHeadBgColor = (color: string) => {
  color = color || '#409eff'
  return `linear-gradient(235deg, ${lighten(color, 8)}, ${darken(color, 16)})`
}
</script>

<style scoped lang="less">
.instance-select-layout {
  display: flex;
  gap: 0px;
  align-items: flex-start;
  background-color: var(--app-content-bg-color);
}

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

.scheme-group-panel {
  background-color: var(--el-dialog-bg-color);
  min-width: 150px;
}

:deep(.scheme-group-panel .el-tabs__content) {
  display: none;
}

:deep(.scheme-group-panel .el-tabs--right .el-tabs__header.is-right) {
  margin-left: 2px;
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
