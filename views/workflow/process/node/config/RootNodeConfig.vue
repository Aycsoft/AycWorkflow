<template>
  <div>
    <p class="desc">选择能发起该审批的人员/部门，不选则默认开放给所有人</p>
    <MemberSelectBtnTagDialog :model-value="selectMembers" @confirm="onConfirm" />
    <!-- <ElButton @click="visible = true" type="primary" round>
      <Icon icon="vi-ep:plus" style="margin-right: 4px" />
      请选择
    </ElButton>
    <div style="margin-top: 20px">
      <MemberTag :selectedList="selectedMembers" @removeSelected="removeOrgItem" />
    </div>

    <Dialog
      v-model="visible"
      :title="selectMemberTitle"
      width="820px"
      maxHeight="800px"
      @close="onCancel"
      class="member-select-dialog"
    >
      <memberSelect
        v-model="selectedMembers"
        :max-number="200"
        @change="onChange"
        @confirm="onConfirm"
        @cancel="onCancel"
      />
      <template #footer>
        <ElButton @click="onCancel">取消</ElButton>
        <ElButton type="primary" @click="onConfirm" :disabled="selectedMembers.length === 0"
          >确定</ElButton
        >
      </template>
    </Dialog> -->
  </div>
</template>
<script lang="tsx" setup>
import { ref, computed, watch } from 'vue'
import memberSelect from '@/views/base/user/components/memberSelect.vue'
import { ElButton, ElTag } from 'element-plus'
import { useI18n } from '@/hooks/web/useI18n'
import MemberTag from '@/views/base/user/components/memberTag.vue'
import MemberSelectBtnTagDialog from '@/views/base/user/components/memberSelectBtnTagDialog.vue'
const { t } = useI18n()

const props = defineProps({
  config: {
    type: Object,
    default: () => ({})
  }
})

const selectMembers = computed(() => {
  return props.config.assignedUser
})
const visible = ref(false)

// 选择变化时同步到临时变量
function onChange(val) {
  console.log('选择变化', val)
  // selectedMembers.value = val
}

// 确认时写回外部数据
function onConfirm(val) {
  console.log('人员提交', val)
  props.config.assignedUser = val
  visible.value = false
}
</script>

<style lang="less" scoped>
.desc {
  font-size: small;
  color: #8c8c8c;
}
.org-item {
  margin: 5px;
}
</style>
