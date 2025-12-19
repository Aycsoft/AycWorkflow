<template>
  <div class="instance-dialog-layout">
    <div v-if="!selectedScheme">
      <div class="instance-header">
        <h3 class="instance-title">创建流程实例</h3>
        <ElInput
          v-model="searchKeyWord"
          style="width: 440px; height: 40px"
          placeholder="搜索流程表单"
        >
          <template #append>
            <!-- <Icon icon="vi-ep:search" /> -->
            <BaseButton style="display: flex">
              <Icon icon="vi-ep:search" />
            </BaseButton>
          </template>
        </ElInput>
        <div>
          <BaseButton type="default" round>
            <Icon icon="vi-ant-design:history-outlined" />
            <span>历史记录</span>
          </BaseButton>
        </div>
      </div>
      <div class="instance-select-layout">
        <!-- 左侧分类列表 -->
        <div class="scheme-group-panel h-[calc(80vh-65px)] w-150px">
          <div class="pr-[10px] pb-5">
            <ElImage :src="flowImage" class="rounded-[5%] cursor-pointer" />
          </div>
          <ElTabs v-model="currentCategory" :tab-position="'right'" @tab-click="selectCategory">
            <ElTabPane :label="t('form.all')" name="" />
            <ElTabPane
              v-for="group in schemeGroupList"
              :key="group.Id"
              class="scheme-group-item"
              :class="{ active: currentCategory === group.Id }"
              :label="group.Name"
              :name="group.Id"
            />
          </ElTabs>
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
                @click="onSchemeSelect(scheme)"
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
    <div v-else class="instance-form-layout">
      <!-- 表单头部 -->
      <div class="form-header">
        <div class="form-header-left">
          <ElButton type="default" @click="resetScheme">
            <Icon icon="vi-tdesign:arrow-left" />
            <span>返回 </span>
          </ElButton>
        </div>
        <div class="form-header-center">
          <div
            class="form-header-icon"
            :style="{
              background: selectedScheme.IconBg || '#409eff',
              color: selectedScheme.IconColor || '#fff'
            }"
          >
            <Icon :size="20" :icon="selectedScheme.Icon || 'vi-tdesign:list'" />
          </div>
          <div class="form-header-title">{{ selectedScheme.Name }}</div>
        </div>
        <div class="form-header-right">
          <ElButton type="default" @click="resetScheme">
            <Icon icon="vi-tdesign:user-arrow-up" />
            <span>发起申请 </span>
          </ElButton>
        </div>
      </div>
      <!-- 表单+流程进度 -->
      <div class="form-progress-wrap">
        <div class="progress-panel">
          <ProgressInfo :workflowSchemeId="selectedScheme.Id" />
        </div>
      </div>
      <designForm v-show="false" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElButton, ElInput, ElMessage } from 'element-plus'
import ProgressInfo from '@/views/workflow/schemeDesign/progressInfo.vue'
import FormCreate from '@form-create/element-ui'
import { Icon } from '@/components/Icon'
import {
  getWorkflowSchemeListApi,
  getWorkflowSchemeModelListApi,
  getWorkflowSchemeModelByIdApi
} from '@/api/workflow/workflowScheme'
import { getWorkflowSchemeGroupListApi } from '@/api/workflow/workflowSchemeGroup'
import { createWorkflowInstanceApi } from '@/api/workflow/workflowInstance'
import designForm from '../../schemeDesign/designForm.vue'

// ================== 导入工具 ==================
import flowImage from '@/assets/imgs/flow3.png'
import { useI18n } from '@/hooks/web/useI18n'
import { darken, lighten } from '@/utils/color'
import { useIcon } from '@/hooks/web/useIcon'
const { t } = useI18n()

// console.log(lighten('#409eff', 20))
// 分类列表
const schemeGroupList = ref<any[]>([])
const currentCategory = ref('')
const selectCategory = (pane) => {
  const categoryId = pane.props.name
  currentCategory.value = categoryId
  getSchemeList()
}

// 模版列表
const schemeList = ref<any[]>([])
const schemeLoading = ref(false)
const selectedScheme = ref<any>(null)
const getSchemeList = async () => {
  schemeLoading.value = true
  const params: any = {}
  if (currentCategory.value) params.Category = currentCategory.value
  const res = await getWorkflowSchemeModelListApi(params)
  schemeList.value = (res.Item || []).map((item: any) => ({
    ...item,
    GroupName: item.GroupName || '',
    Description: item.Description || '',
    Icon: item.Icon || '',
    IconBg: item.IconBg || '',
    IconColor: item.IconColor || '',
    LikeCount: item.LikeCount || 0,
    Score: item.Score || '4.8'
  }))
  schemeLoading.value = false
}
const filteredSchemeList = computed(() => {
  if (!currentCategory.value) return schemeList.value
  return schemeList.value.filter((s) => s.Category === currentCategory.value)
})

// 分类数据
const getSchemeGroupList = async () => {
  const res = await getWorkflowSchemeGroupListApi({ PageSize: 100, PageIndex: 1 })
  schemeGroupList.value = res.Item || []
}

// 选中模版
const formData = ref<any>({})
const submitLoading = ref(false)
const onSchemeSelect = async (row: any) => {
  selectedScheme.value = row
  await loadSchemeDetail(row.Id)
}
const resetScheme = () => {
  selectedScheme.value = null
  formData.value = {}
}

// 加载表单和流程
const loadSchemeDetail = async (schemeId: string) => {
  // const res = await getWorkflowSchemeModelByIdApi(schemeId)
  // if (res.Status === 1 && res.Item) {
  // } else {
  //   ElMessage.error(res.Message || '流程模版加载失败')
  // }
}

// 提交申请
const submitForm = async () => {
  submitLoading.value = true
  try {
    const payload = {
      SchemeId: selectedScheme.value.Id,
      FormData: formData.value
    }
    const res = await createWorkflowInstanceApi(payload)
    if (res && res.Status === 1) {
      ElMessage.success(t('form.submitSuccess'))
      resetScheme()
    } else {
      ElMessage.error(res.Message || '提交失败')
    }
  } finally {
    submitLoading.value = false
  }
}

// 搜索关键字
const searchKeyWord = ref('')
// 动态获取渐变颜色
const getHeadBgColor = (color: string) => {
  color = color || '#409eff'
  const bgColor = `linear-gradient(235deg, ${lighten(color, 8)}, ${darken(color, 16)})`
  return bgColor
}

// 页面初始化
onMounted(() => {
  //获取分类数据
  getSchemeGroupList()
  //获取模版数据
  getSchemeList()
})
</script>

<style scoped lang="less">
.instance-select-layout {
  display: flex;
  gap: 0px;
  align-items: flex-start;
  background-color: var(--app-content-bg-color);
}
// 头部面板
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
    // box-shadow: unset;
  }
  :deep(.el-input-group__append) {
    border-radius: 0px var(--input-head-border-radius) var(--input-head-border-radius) 0px;
    background-color: var(--el-color-primary);
    color: var(--el-color-white);
    box-shadow: unset;
  }
}

// 左侧面板
.scheme-group-panel {
  background-color: var(--el-dialog-bg-color);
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

  // 头部
  .scheme-card-head {
    border-radius: var(--scheme-card-border-radius) var(--scheme-card-border-radius) 0 0;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 60px;
  }

  // 内容
  .scheme-card-content {
    padding: 10px 16px;
    .scheme-card-title {
      font-size: 14px;
      // font-weight: bold;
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

// 表单页面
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
</style>
