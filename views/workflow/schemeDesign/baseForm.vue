<template>
  <div>
    <!-- 内容区域 -->
    <ElForm
      ref="baseFormRef"
      :model="formData"
      :rules="formRules"
      class="form-content"
      label-width="0"
      @submit.prevent="onSubmit"
    >
      <!-- 基础信息页面 -->
      <div class="tab-content">
        <div class="form-config-panel">
          <div class="config-section">
            <h3 class="section-title">{{ $t('text.FormSettings') }}</h3>

            <div class="setting-item">
              <IconColorPicker v-model="iconColorSet" :size="60" />
              <div class="form-item">
                <label class="form-label required">{{ $t('form.formName') }}</label>
                <ElFormItem prop="Name">
                  <ElInput
                    v-model="formData.Name"
                    :placeholder="$t('text.EnterFormName')"
                    class="form-input"
                  />
                </ElFormItem>
              </div>
            </div>
            <!-- <div class="form-item">
              <ElUpload
                action="/api/FileStorage/Upload"
                listType="text"
                :headers="{
                  Authorization:
                    'Bearer ' +
                    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJuYW1laWQiOiIxOTU3NjQ3MzE0ODk4MjU5OTcxIiwidW5pcXVlX25hbWUiOiJsaWFuZ2RvbmdtZWkiLCJuYW1lIjoibGlhbmdkb25nbWVpIiwianRpIjoiMWFiNzk1ZTAtODJhMS00YTc4LTlhYjctN2QwODQ4ZTc1MDg4IiwiYXVkIjoieW91ci1hdWRpZW5jZSIsImlzcyI6IueOpeWwp-S_oeaBryIsIm5iZiI6MTc1ODA4MDEzMywiZXhwIjoxNzU4Njg0OTMzLCJpYXQiOjE3NTgwODAxMzN9.vHFcgQVH1bE7ohh9Pt-dUSBl6aI4h1v0k3abnl8bFv8'
                }"
                :data="{ FileTree: 'FormDesign/File' }"
                :before-upload="
                  ($inject) => {
                    console.log('上传前', $inject)
                  }
                "
                :on-success="
                  ($inject) => {
                    console.log('上传成功', $inject)
                  }
                "
              >
                <ElImage class="w-150px" :src="defaultImage" />
              </ElUpload>
            </div> -->
            <div class="form-item">
              <label class="form-label required">{{ $t('text.Group') }}</label>
              <ElFormItem prop="Category">
                <ElSelect
                  v-model="formData.Category"
                  :placeholder="t('text.SelectGroup')"
                  class="form-input"
                  @change="
                    (value) => {
                      const selected = categoryOptions.find((item) => item.Id === value)
                      formData.CategoryName = selected ? selected.Name : ''
                    }
                  "
                >
                  <ElOption
                    v-for="item in categoryOptions"
                    :key="item.Id"
                    :label="item.Name"
                    :value="item.Id"
                  />
                  <template #footer>
                    <ElButton
                      v-if="!isCategoryAdding"
                      text
                      bg
                      size="small"
                      @click="onAddCategoryOption"
                    >
                      <Icon icon="vi-ep:circle-plus" class="mr-1" />
                      {{ $t('text.AddGroup') }}
                    </ElButton>
                    <template v-else>
                      <ElInput
                        v-model="categoryOptionName"
                        class="option-input mb-2"
                        :placeholder="t('text.EnterGroupName')"
                      />
                      <ElButton type="primary" size="small" @click="onConfirmCategory">
                        {{ $t('form.confirm') }}
                      </ElButton>
                      <ElButton size="small" @click="clearCategory">{{
                        $t('form.cancel')
                      }}</ElButton>
                    </template>
                  </template>
                </ElSelect>
              </ElFormItem>
            </div>

            <div class="form-item">
              <label class="form-label">{{ $t('text.FormDescription') }}</label>
              <ElFormItem prop="description">
                <ElInput
                  type="textarea"
                  v-model="formData.Description"
                  placeholder="0/500"
                  :rows="4"
                  class="form-input"
                />
              </ElFormItem>
            </div>

            <div class="form-item">
              <label class="form-label required">{{ $t('text.WhoCanInitiate') }}</label>
              <ElFormItem prop="SubmitAuth">
                <ElRadioGroup
                  v-model="formData.SubmitAuth"
                  @change="changeSubmitAuth"
                  class="radio-group"
                >
                  <ElRadio value="all">{{ $t('text.Everyone') }}</ElRadio>
                  <ElRadio value="custom">{{ $t('text.DesignatedMembers') }}</ElRadio>
                </ElRadioGroup>
              </ElFormItem>
              <ElInput
                v-if="formData.SubmitAuth === 'custom'"
                :placeholder="$t('text.SelectFromOrgStructure')"
                v-model="selectedMemberNames"
                readonly
                class="form-input cursor-pointer"
                @click="showMemberSelector"
              />
            </div>
          </div>
        </div>
      </div>
    </ElForm>
    <Dialog
      v-model="selectMemberVisible"
      :title="selectMemberTitle"
      width="820px"
      maxHeight="800px"
    >
      <MemberSelect
        ref="memberSelectRef"
        v-model="selectedMembers"
        :types="['user', 'dept', 'role']"
        @change="onSelectMembersChange"
        :max="1000"
      />
      <template #footer>
        <div class="footer-btns">
          <ElButton @click="selectMemberVisible = false">{{ $t('common.cancel') }}</ElButton>
          <ElButton
            type="primary"
            @click="onConfirmSelectMember"
            :disabled="selectedMembers.length === 0"
            >{{ $t('common.ok') }}</ElButton
          >
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="tsx">
// ================== 导入 ==================
import { ref, computed, onMounted, onUnmounted, unref, watch } from 'vue'
import { useOptionCacheStore } from '@/store/modules/optionCache'

// 工具相关
import { useI18n } from '@/hooks/web/useI18n'
import {
  ElInput,
  ElButton,
  ElRadioGroup,
  ElRadio,
  ElSelect,
  ElOption,
  ElMessage,
  ElForm,
  ElFormItem
} from 'element-plus'
import { IconColorPicker } from '@/components/IconColorPicker'
import { useDesign } from '@/hooks/web/useDesign'
import MemberSelect from '@/views/base/user/components/memberSelect.vue'
import defaultImage from '@/assets/imgs/uploadfiles.png'
import {
  getWorkflowSchemeGroupListApi,
  createWorkflowSchemeGroupApi,
  updateWorkflowSchemeGroupApi,
  deleteWorkflowSchemeGroupApi
} from '@/api/workflow/workflowSchemeGroup/index'
import { ResultCode } from '@/constants'

const { t } = useI18n()
const optionCache = useOptionCacheStore()
const { getPrefixCls } = useDesign()

const props = defineProps({
  currentData: {
    type: Object,
    default: () => ({})
  }
})
const emit = defineEmits(['change', 'confirm', 'cancel', 'update:modelValue'])

const isCategoryAdding = ref(false) // 是否正在添加分组
const categoryOptionName = ref('') // 新分组名称
const onAddCategoryOption = () => {
  isCategoryAdding.value = true
}
const clearCategory = () => {
  isCategoryAdding.value = false
  categoryOptionName.value = ''
}
const onConfirmCategory = async () => {
  if (categoryOptionName.value.trim() === '') {
    ElMessage.warning(t('text.EnterGroupName'))
    return
  }
  // 提交服务器保存
  const { Item: groupInfo, Status } = await createWorkflowSchemeGroupApi({
    Name: categoryOptionName.value
  })
  if (Status === ResultCode.SUCCESS) {
    ElMessage.success(t('form.addSuccess'))

    categoryOptions.value.push({
      Id: groupInfo.Id,
      Name: groupInfo.Name
    })
    formData.value.Category = groupInfo.Id
    formData.value.CategoryName = groupInfo.Name
    clearCategory()
  }
}
const formData = ref({
  Name: '',
  Group: '',
  Category: t('text.HRManagement'),
  Description: '',
  SubmitAuth: 'all'
} as any)

const categoryOptions = ref<any>([])

const iconColorSet = ref<any>({})
watch(
  () => iconColorSet.value,
  (newVal) => {
    formData.value.Icon = newVal.icon
    formData.value.IconColor = newVal.color
    formData.value.IconBg = newVal.bgColor
  },
  { deep: true }
)

const memberSelectRef = ref()
const selectMemberVisible = ref(false) //是否显示选择器
const selectMemberTitle = ref(t('text.SelectMember'))
const selectedMembers = ref([]) // 选择的成员
const selectedMemberNames = computed(() => {
  return selectedMembers?.value?.map((item: any) => item.label).join('，')
})

const showMemberSelector = () => {
  selectMemberVisible.value = true
}
const onSelectMembersChange = (selectedList) => {
  // console.log('更新用户值', selectedList)
}
const onConfirmSelectMember = () => {
  // 保存缓存
  unref(memberSelectRef).saveRecentCache(selectedMembers.value)
  selectMemberVisible.value = false
}
// 发起人弹窗-选择架构
const changeSubmitAuth = (value) => {
  if (value === 'custom') {
    showMemberSelector()
    // selectedMembers.value = []
  } else {
    selectedMembers.value = []
  }
}

const baseFormRef = ref()
// 表单校验规则
const formRules = {
  Name: [{ required: true, message: t('text.EnterFormName'), trigger: 'blur' }],
  Category: [{ required: true, message: t('text.SelectFormGroup'), trigger: 'blur' }],
  SubmitAuth: [{ required: true, message: t('text.SelectInitiator'), trigger: 'blur' }]
}

watch(
  () => props.currentData,
  (currentData) => {
    if (currentData) {
      formData.value = currentData
      iconColorSet.value = {
        icon: currentData.Icon || 'vi-tdesign:control-platform',
        color: currentData.IconColor || '#fff',
        bgColor: currentData.IconBg || '#409eff'
      }

      // 处理选择人员
      if (currentData.SchemeAuthorizeList && currentData.SchemeAuthorizeList.length > 0) {
        // 判断是否选中了全部人
        const allItme = currentData.SchemeAuthorizeList.find((item) => item.ObjectId === 'all')
        if (allItme) {
          formData.value.SubmitAuth = 'all'
        } else {
          formData.value.SubmitAuth = 'custom'
        }
        console.log('发起人权限', currentData.SchemeAuthorizeList)
        selectedMembers.value = currentData.SchemeAuthorizeList.map((item) => {
          const memberType =
            item.ObjectType === 3 ? 'user' : item.ObjectType === 1 ? 'dept' : 'role'
          return {
            id: item.ObjectId,
            label: item.ObjectName,
            key: memberType + '-' + item.ObjectId,
            type: memberType
          }
        })
      } else {
        formData.value.SubmitAuth = 'all'
        selectedMembers.value = []
      }
    }
  },
  { immediate: true }
)
// 提交方法
const onSubmit = async () => {
  // baseFormRef.value.validate((valid: boolean) => {
  //   if (valid) {
  //     // 提交逻辑
  //     // ElMessage.success('提交成功')
  //     return true
  //   } else {
  //     return false
  //   }
  // })

  const valid = await baseFormRef?.value.validate().catch(() => {})
  if (valid) {
    // 处理发起人权限
    selectedMembers.value = selectedMembers.value || []
    if (formData.value.SubmitAuth === 'all') {
      formData.value.SchemeAuthorizeList = [
        {
          ObjectType: 4, // 4-所有人
          ObjectId: 'all',
          ObjectName: t('text.Everyone'),
          SchemeId: formData.value.Id || ''
        }
      ]
    } else {
      // 整理格式进行提交
      formData.value.SchemeAuthorizeList = selectedMembers.value.map((item: any) => ({
        ObjectType: item.type === 'user' ? 3 : item.type === 'dept' ? 1 : 2,
        ObjectId: item.id,
        ObjectName: item.label,
        SchemeId: formData.value.Id || ''
      }))
    }
    return formData.value
  } else {
    return null
  }
}

defineExpose({
  onSubmit
})

onMounted(async () => {
  //获取分组列表
  const groups =
    (await optionCache.fetchOption('WorkflowSchemeGroup', () =>
      getWorkflowSchemeGroupListApi({ PageSize: 100, PageIndex: 1 })
    )) || []
  categoryOptions.value = groups
})
</script>

<style lang="less" scoped>
// 基础信息页面样式
.form-config-panel {
  max-width: 800px;
  margin: 0 auto;
  padding: 40px 20px;

  .config-section {
    background: var(--el-bg-color);
    border-radius: 8px;
    padding: 24px;
    box-shadow: var(--el-box-shadow);

    .section-title {
      font-size: 18px;
      font-weight: 600;
      color: #333;
      margin: 0;
      margin-bottom: 24px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--el-border-color-light);
    }
    .setting-item {
      display: flex;
      justify-content: flex-start;
      gap: 20px;
    }
    .form-item {
      margin-bottom: 24px;
      display: flex;
      flex-direction: column;
      width: 100%;
      .form-label {
        font-size: 14px;
        color: #333;
        margin-bottom: 8px;
        font-weight: 500;

        &.required::before {
          content: '*';
          color: #ff4d4f;
          margin-right: 4px;
        }
      }

      .form-input {
        width: 100%;
      }

      .radio-group {
        display: flex;
        gap: 16px;

        :deep(.el-radio) {
          margin-right: 0;
        }
      }

      .member-selector {
        display: flex;
        align-items: center;
        gap: 12px;
      }
    }
  }
}
</style>
