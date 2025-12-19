<template>
  <div>
    <!-- <ElButton type="primary" @click="selectOrg" round>
      <Icon icon="vi-ep:plus" />
      选择抄送人
    </ElButton> -->
    <MemberSelectBtnTagDialog
      :model-value="selectMembers"
      @confirm="onConfirm"
      :title="t('text.SelectMember')"
      :collapseTags="false"
    />
    <div class="option">
      允许发起人添加抄送人:
      <ElSwitch v-model="config.shouldAdd" />
    </div>
    <!-- <div style="margin-top: 20px">
      <ElTag
        class="org-item"
        :type="org.type === 'dept' ? 'primary' : 'info'"
        v-for="(org, index) in select"
        :key="index + '_org'"
        closable
        size="small"
        @close="removeOrgItem(index)"
      >
        {{ org.label }}
      </ElTag>
    </div> -->
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElButton, ElSwitch, ElTag } from 'element-plus'
import { useI18n } from '@/hooks/web/useI18n'
import MemberSelectBtnTagDialog from '@/views/base/user/components/memberSelectBtnTagDialog.vue'
const { t } = useI18n()

const props = defineProps<{
  config: {
    assignedUser?: Array<{ label: string; type: string }>
    shouldAdd?: boolean
  }
}>()

const showOrgSelect = ref(false)
const select = computed(() => props.config.assignedUser || [])

const selectMembers = computed(() => {
  return props.config.assignedUser
})
// 选择变化时同步到临时变量
function onChange(val) {
  // selectedMembers.value = val
}

// 确认时写回外部数据
function onConfirm(val) {
  props.config.assignedUser = val
}

function closeSelect() {
  showOrgSelect.value = false
}

function selectOrg() {
  showOrgSelect.value = true
}

function selected(selectedList: Array<{ label: string; type: string }>) {
  showOrgSelect.value = false
  selectedList.forEach((val) => select.value.push(val))
}

function removeOrgItem(index: number) {
  select.value.splice(index, 1)
}
</script>

<style lang="less" scoped>
.option {
  color: #606266;
  margin-top: 20px;
  font-size: small;
}

.desc {
  font-size: small;
  color: #8c8c8c;
}
.org-item {
  margin: 5px;
}
</style>
