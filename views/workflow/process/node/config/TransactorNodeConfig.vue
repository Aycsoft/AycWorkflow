<template>
  <div>
    <ElForm label-position="top" label-width="90px">
      <ElFormItem label="选择办理对象" prop="text" class="user-type">
        <ElRadioGroup v-model="nodeProps.assignedType" class="mb-3">
          <ElRadio v-for="t in approvalTypes" :label="t.type" :key="t.type">{{ t.name }}</ElRadio>
        </ElRadioGroup>
        <div v-if="nodeProps.assignedType === 'ASSIGN_USER'" class="w-full">
          <MemberSelectBtnTagDialog
            :model-value="nodeProps.assignedUser"
            @confirm="onMemberConfirm"
          />
        </div>
        <div v-else-if="nodeProps.assignedType === 'SELF_SELECT'">
          <ElRadioGroup v-model="nodeProps.selfSelect.multiple">
            <ElRadioButton :label="false">自选一个人</ElRadioButton>
            <ElRadioButton :label="true">自选多个人</ElRadioButton>
          </ElRadioGroup>
        </div>
        <div v-else-if="nodeProps.assignedType === 'LEADER_TOP'">
          <ElDivider />
          <ElFormItem label="审批终点" prop="text" class="approve-end">
            <ElRadioGroup v-model="nodeProps.leaderTop.endCondition">
              <ElRadio label="TOP">直到最上层主管</ElRadio>
              <ElRadio label="LEAVE">不超过发起人的</ElRadio>
            </ElRadioGroup>
            <div class="approve-end-leave" v-if="nodeProps.leaderTop.endCondition === 'LEAVE'">
              <span>第 </span>
              <ElInputNumber :min="1" :max="20" :step="1" v-model="nodeProps.leaderTop.level" />
              <span> 级主管</span>
            </div>
          </ElFormItem>
        </div>
        <div v-else-if="nodeProps.assignedType === 'LEADER'">
          <ElDivider />
          <ElFormItem label="指定主管" prop="text">
            <span>发起人的第 </span>
            <ElInputNumber
              size="small"
              :min="1"
              :max="20"
              :step="1"
              v-model="nodeProps.leader.level"
              class="mr-2 ml-2"
            />
            <span> 级主管</span>
            <div
              style="color: var(--el-color-primary); font-size: small"
              class="ml-2 cursor-pointer"
            >
              <Icon icon="vi-ant-design:info-circle-twotone" style="top: 2.5px" />
              直接主管为 第 1 级主管
            </div>
          </ElFormItem>
        </div>
        <div v-else-if="nodeProps.assignedType === 'ROLE'" class="w-full">
          <!-- <ElButton type="primary" @click="selectUser" round>
            <Icon icon="vi-ep:plus" style="margin-right: 4px" />
            选择系统角色
          </ElButton> -->
          <RoleSelectDialog :model-value="nodeProps.role" @confirm="onRoleConfirm" />
        </div>
        <div v-else-if="nodeProps.assignedType === 'FORM_USER'">
          <ElFormItem label="选择表单联系人项" prop="text" class="approve-end">
            <ElSelect
              style="width: 80%"
              v-model="nodeProps.formUser"
              placeholder="请选择包含联系人的表单项"
            >
              <ElOption v-for="op in forms" :label="op.title" :value="op.id" :key="op.id" />
            </ElSelect>
          </ElFormItem>
        </div>
        <div v-else>
          <span class="item-desc">发起人自己作为审批人进行审批</span>
        </div>
      </ElFormItem>

      <ElDivider />
      <ElFormItem label="办理人为空时" prop="text" class="line-mode">
        <ElRadioGroup v-model="nodeProps.nobody.handler">
          <ElRadio label="TO_PASS">自动通过</ElRadio>
          <ElRadio label="TO_REFUSE">自动驳回</ElRadio>
          <!-- <ElRadio label="TO_ADMIN">
            转交审批管理员
            <ElTooltip
              class="item"
              effect="dark"
              content="系统现在没有审批管理员，建议选择转交到指定人员"
              placement="top-start"
            >
              <Icon
                icon="vi-ep:question-filled"
                style="left: 2px; top: 3px; font-size: medium; color: #b0b0b1"
              />
            </ElTooltip>
          </ElRadio> -->
          <ElRadio label="TO_USER"
            >转交到指定人员
            <ElTooltip
              class="item"
              effect="dark"
              content="系统现在没有审批管理员，建议选择转交到指定人员"
              placement="top-start"
            >
              <Icon
                icon="vi-ep:question-filled"
                style="left: 2px; top: 3px; font-size: medium; color: #b0b0b1"
              />
            </ElTooltip>
          </ElRadio>
        </ElRadioGroup>

        <div style="margin-top: 10px" v-if="nodeProps.nobody.handler === 'TO_USER'">
          <MemberSelectBtnTagDialog
            :model-value="nodeProps.nobody.assignedUser"
            @confirm="onNobodyUserConfirm"
          />
        </div>
      </ElFormItem>

      <div v-if="showMode">
        <ElDivider />
        <ElFormItem label="多人办理时审批方式" prop="text" class="approve-mode">
          <ElRadioGroup v-model="nodeProps.mode">
            <ElRadio label="NEXT">按选择顺序依次办理</ElRadio>
            <ElRadio label="AND">会签（可同时办理，每个人必须同意并办理）</ElRadio>
            <ElRadio label="OR">或签（有一人办理即可）</ElRadio>
          </ElRadioGroup>
        </ElFormItem>
      </div>

      <ElDivider>高级设置</ElDivider>
      <!-- <ElFormItem label="审批同意时是否需要签字" prop="text">
        <ElSwitch inactive-text="不用" active-text="需要" v-model="nodeProps.sign" />
        <ElTooltip
          class="item"
          effect="dark"
          content="如果全局设置了需要签字，则此处不生效"
          placement="top-start"
        >
          <Icon
            icon="vi-ep:question-filled"
            style="margin-left: 10px; font-size: medium; color: #b0b0b1"
          />
        </ElTooltip>
      </ElFormItem> -->
      <ElFormItem label="审批期限（为 0 则不生效）" prop="timeLimit">
        <ElInput
          style="width: 180px"
          placeholder="时长"
          type="number"
          v-model="nodeProps.timeLimit.timeout.value"
        >
          <template #append>
            <ElSelect
              style="width: 75px"
              v-model="nodeProps.timeLimit.timeout.unit"
              placeholder="请选择"
            >
              <ElOption label="天" value="D" />
              <ElOption label="小时" value="H" />
            </ElSelect>
          </template>
        </ElInput>
      </ElFormItem>
      <ElFormItem
        label="审批期限超时后执行"
        prop="level"
        v-if="nodeProps.timeLimit.timeout.value > 0"
      >
        <ElRadioGroup v-model="nodeProps.timeLimit.handler.type">
          <ElRadio label="PASS">自动通过</ElRadio>
          <ElRadio label="REFUSE">自动驳回</ElRadio>
          <ElRadio label="NOTIFY">发送提醒</ElRadio>
        </ElRadioGroup>
        <div v-if="nodeProps.timeLimit.handler.type === 'NOTIFY'" class="w-full mt-2">
          <div style="color: var(--el-color-primary); font-size: small">默认提醒当前审批人</div>
          <ElSwitch
            inactive-text="循环"
            active-text="一次"
            v-model="nodeProps.timeLimit.handler.notify.once"
          />
          <span style="margin-left: 20px" v-if="!nodeProps.timeLimit.handler.notify.once">
            每隔
            <ElInputNumber
              :min="0"
              :max="10000"
              :step="1"
              v-model="nodeProps.timeLimit.handler.notify.hour"
            />
            小时提醒一次
          </span>
        </div>
      </ElFormItem>
      <ElFormItem>
        <template #label>
          <span style="color: var(--el-color-warning)">
            <Icon icon="vi-ant-design:down-circle-outlined" style="top: 3.5px" />
            如果审批被驳回</span
          >
        </template>
        <ElSwitch
          active-text="直接结束流程"
          inactive-text="转到到指定步骤"
          v-model="nodeProps.refuse.toEnd"
        />
        <ElSelect
          style="margin-left: 10px; width: 150px"
          placeholder="选择跳转步骤"
          v-if="!nodeProps.refuse.toEnd"
          v-model="nodeProps.refuse.target"
        >
          <ElOption v-for="(node, i) in nodeOptions" :key="i" :label="node.name" :value="node.id" />
        </ElSelect>
      </ElFormItem>
    </ElForm>
  </div>
</template>

<script setup lang="ts">
import {
  ElForm,
  ElFormItem,
  ElRadioGroup,
  ElRadio,
  ElButton,
  ElDivider,
  ElRadioButton,
  ElInputNumber,
  ElSelect,
  ElOption,
  ElSwitch,
  ElTooltip,
  ElInput,
  ElAlert
} from 'element-plus'
import { computed } from 'vue'
import { store } from '@/views/workflow/process/DefaultNodeProps'
import MemberSelectBtnTagDialog from '@/views/base/user/components/memberSelectBtnTagDialog.vue'
import RoleSelectDialog from '@/views/base/user/components/roleSelectDialog.vue'
import { Icon } from '@/components/Icon'

const props = defineProps<{
  config: Record<string, any>
}>()

const approvalTypes = [
  { name: '指定成员', type: 'ASSIGN_USER' }
  // { name: '发起人自选', type: 'SELF_SELECT' },
  // { name: '连续多级主管', type: 'LEADER_TOP' },
  // { name: '主管', type: 'LEADER' },
  // { name: '角色', type: 'ROLE' },
  // { name: '发起人自己', type: 'SELF' }
  // { name: '表单内联系人', type: 'FORM_USER' } 先去除表单联系人，以后有需要再使用,form-user
]

const nodeProps = computed(() => store.selectedNode.props)

const forms = computed(
  () => store.design.formItems.filter((f: any) => f.type === 'memberSelect') as any
)

const nodeOptions = computed(() => {
  const values: { id: string; name: string }[] = []
  const excType = ['ROOT', 'EMPTY', 'CONDITION', 'CONDITIONS', 'CONCURRENT', 'CONCURRENTS']
  store.nodeMap.forEach((v: any) => {
    if (!excType.includes(v.type)) {
      values.push({ id: v.id, name: v.name })
    }
  })
  return values
})

const showMode = computed(() => {
  switch (nodeProps.value.assignedType) {
    case 'ASSIGN_USER':
      return nodeProps.value.assignedUser?.length > 0
    case 'SELF_SELECT':
      return nodeProps.value.selfSelect?.multiple
    case 'LEADER_TOP':
      return nodeProps.value.formUser !== ''
    case 'FORM_USER':
      return true
    case 'ROLE':
      return true
    default:
      return false
  }
})

// 审批人选择确认
function onMemberConfirm(val: any[]) {
  nodeProps.value.assignedUser = val
}

// 角色选择确认
function onRoleConfirm(val: any[]) {
  console.log('角色提交', val)
  nodeProps.value.role = val
}

// 审批人为空时选择确认
function onNobodyUserConfirm(val: any[]) {
  nodeProps.value.nobody.assignedUser = val
}

// 角色选择（如需弹窗可自行实现）
function selectUser() {
  // TODO: 打开角色选择弹窗
}
</script>

<style lang="less" scoped>
// .user-type {
//   // :deep(.el-radio) {
//   //   width: 110px;
//   //   margin-top: 10px;
//   //   margin-bottom: 20px;
//   // }
// }

:deep(.line-mode) {
  .el-radio {
    width: 150px;
    margin: 5px;
  }
}

:deep(.el-form-item__label) {
  line-height: 25px;
}

:deep(.approve-mode) {
  .el-radio {
    float: left;
    width: 100%;
    display: block;
    margin-top: 15px;
  }
}

:deep(.approve-end) {
  position: relative;

  .el-radio-group {
    width: 160px;
  }

  .el-radio {
    margin-bottom: 5px;
    width: 100%;
  }

  .approve-end-leave {
    position: absolute;
    bottom: -5px;
    left: 150px;
  }
}

:deep(.el-divider--horizontal) {
  margin: 10px 0;
}
:deep(.el-form-item__content) {
  font-size: 13px;
}
:deep(.el-switch__label *) {
  font-size: 13px;
}
</style>
