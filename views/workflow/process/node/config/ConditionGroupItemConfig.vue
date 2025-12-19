<template>
  <div>
    <div v-for="(group, index) in selectedNode.props.groups" :key="index + '_g'" class="group">
      <div class="group-header">
        <span class="group-name">条件组 {{ groupNames[index] }}</span>
        <div class="group-cp">
          <span>组内条件关系：</span>
          <ElSwitch
            v-model="group.groupType"
            active-color="#409EFF"
            inactive-color="#c1c1c1"
            active-value="AND"
            inactive-value="OR"
            active-text="且"
            inactive-text="或"
          />
        </div>
        <div class="group-operation">
          <ElPopover
            popper-class="group-popover"
            placement="bottom"
            title="选择审批条件"
            width="300"
            trigger="click"
          >
            <ElCheckboxGroup v-model="group.cids" value-key="id">
              <ElCheckbox
                :label="condition.field"
                v-for="(condition, cindex) in conditionList"
                :key="condition.field"
                @change="conditionChange(cindex, group)"
              >
                {{ condition.title }}
              </ElCheckbox>
            </ElCheckboxGroup>
            <template #reference>
              <Icon icon="vi-ep:plus" />
            </template>
          </ElPopover>
          <Icon icon="vi-ep:delete" @click="delGroup(index)" style="margin: 0 10px" />
        </div>
      </div>
      <div class="group-content">
        <p v-if="group.conditions.length === 0"> 点击右上角 + 为本条件组添加条件 ☝ </p>
        <div v-else>
          <ElForm ref="condition-form" label-width="100px">
            <ElFormItem
              :label="condition.title"
              v-for="(condition, cindex) in group.conditions"
              :key="condition.id + '_' + cindex"
            >
              <span v-if="condition.valueType === ValueType.string">
                <ElSelect placeholder="判断符" style="width: 120px" v-model="condition.compare">
                  <ElOption label="等于" value="=" />
                  <ElOption label="包含在" value="IN" />
                </ElSelect>
                <span style="margin-left: 10px">
                  <span v-if="condition.compare === '='">
                    <ElInput
                      style="width: 280px"
                      placeholder="输入比较值"
                      v-model="condition.value[0]"
                    />
                  </span>
                  <span v-else>
                    <ElSelect
                      style="width: 280px"
                      multiple
                      filterable
                      allow-create
                      v-model="condition.value"
                      :options="condition.options"
                      placeholder="输入可能包含的值"
                    />
                  </span>
                </span>
              </span>
              <span v-else-if="condition.valueType === ValueType.number">
                <ElSelect placeholder="判断符" style="width: 120px" v-model="condition.compare">
                  <ElOption
                    :label="exp.label"
                    :value="exp.value"
                    :key="exp.value"
                    v-for="exp in explains"
                  />
                </ElSelect>
                <span style="margin-left: 10px">
                  <ElInput
                    style="width: 280px"
                    v-if="conditionValType(condition.compare) === 0"
                    placeholder="输入比较值"
                    type="number"
                    v-model="condition.value[0]"
                  />
                  <ElSelect
                    style="width: 280px"
                    multiple
                    filterable
                    allow-create
                    v-else-if="conditionValType(condition.compare) === 1"
                    v-model="condition.value"
                    placeholder="输入可能包含的值"
                  />
                  <span v-else>
                    <ElInput
                      style="width: 130px"
                      type="number"
                      placeholder="输入比较值"
                      v-model="condition.value[0]"
                    />
                    <span>
                      ~
                      <ElInput
                        style="width: 130px"
                        type="number"
                        placeholder="输入比较值"
                        v-model="condition.value[1]"
                      />
                    </span>
                  </span>
                </span>
              </span>
              <span v-else-if="condition.valueType === ValueType.user">
                <span class="item-desc" style="margin-right: 20px">
                  <Icon icon="vi-ant-design:info-circle-twotone" style="top: 2.5px" />
                  属于 / 某角色 / 某部门 / 为某些人 中的其中之一
                </span>
                <!-- <ElButton type="primary" @click="selectUser(condition.value, 'user')" round>
                  <Icon icon="vi-ep:plus" />
                  选择人员/部门
                </ElButton> -->
                <MemberSelectBtnTagDialog
                  :model-value="condition.value"
                  @confirm="(val) => onMemberConfirm(val, condition, 'user')"
                />
                <!-- <div style="margin: 10px">
                  <ElTag
                    class="org-item"
                    style="margin: 5px"
                    v-for="(org, index) in condition.value"
                    :type="org.type === 'dept' ? 'primary' : 'info'"
                    :key="index + '_org'"
                    closable
                    
                    @close="removeOrgItem(condition.value, index)"
                  >
                    {{ org.label }}
                  </ElTag>
                </div> -->
              </span>
              <span v-else-if="condition.valueType === ValueType.dept">
                <span class="item-desc" style="margin-right: 20px">为某部门 / 某部门下的部门</span>
                <ElButton type="primary" @click="selectUser(condition.value, 'dept')" round>
                  <Icon icon="vi-ep:plus" />
                  选择部门</ElButton
                >
                <div style="margin: 10px">
                  <ElTag
                    class="org-item"
                    style="margin: 5px"
                    :type="org.type === 'dept' ? 'primary' : 'info'"
                    v-for="(org, index) in condition.value"
                    :key="index + '_org'"
                    closable
                    @close="removeOrgItem(condition.value, index)"
                  >
                    {{ org.label }}
                  </ElTag>
                </div>
              </span>
              <span v-else-if="condition.valueType === ValueType.date"></span>
            </ElFormItem>
          </ElForm>
        </div>
      </div>
    </div>
    <OrgPicker
      :type="orgType"
      :show="showOrgSelect"
      @close="closeSelect"
      :selected="users"
      @selectOver="selected"
    />
  </div>
</template>

<script setup lang="ts">
import {
  ElSwitch,
  ElPopover,
  ElCheckboxGroup,
  ElCheckbox,
  ElForm,
  ElFormItem,
  ElSelect,
  ElOption,
  ElInput,
  ElButton,
  ElTag
} from 'element-plus'
import OrgPicker from '@/views/workflow/common/organizationPicker.vue'
import ValueType from '@/views/workflow/process/ConditionVarType'
import { store } from '@/views/workflow/process/DefaultNodeProps'
import { ref, computed } from 'vue'
import MemberSelectBtnTagDialog from '@/views/base/user/components/memberSelectBtnTagDialog.vue'

const groupNames = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J']
const explains = [
  { label: '等于', value: '=' },
  { label: '大于', value: '>' },
  { label: '大于等于', value: '>=' },
  { label: '小于', value: '<' },
  { label: '小于等于', value: '<=' },
  { label: '包含在', value: 'IN' },
  { label: 'x < 值 < x', value: 'B' },
  { label: 'x ≤ 值 < x', value: 'AB' },
  { label: 'x < 值 ≤ x', value: 'BA' },
  { label: 'x ≤ 值 ≤ x', value: 'ABA' }
]

const users = ref<any[]>([])
const orgType = ref<'user' | 'dept'>('user')
const showOrgSelect = ref(false)

const selectedNode = computed(() => store.selectedNode)

const supportTypes = [
  ValueType.number,
  ValueType.string,
  ValueType.date,
  ValueType.dept,
  ValueType.user
]

const conditionList = computed(() => {
  const conditionItems = store.design.formItems.filter((f: any) => {
    f.valueType = f.valueType || 'string'
    switch (f.valueType) {
      case 'input':
      case 'textarea':
      case 'richtext':
      case 'select':
      case 'radio':
      case 'checkbox':
        f.valueType = ValueType.string
        break
      case 'number':
        f.valueType = ValueType.number
        break
      case 'date':
      case 'datetime':
      case 'time':
      case 'datePicke':
      case 'timePicker':
        f.valueType = ValueType.date
        break
      case 'memberSelect':
        f.valueType = ValueType.user
        break
      case 'dept':
        f.valueType = ValueType.dept
        break
      case 'role':
        f.valueType = ValueType.role
        break
      default:
        f.valueType = ValueType.string
    }
    if (f.props?.type) {
      f.valueType = f.props.type //沿用FormCreateDesign的type定义
    }
    if (f.$required && supportTypes.indexOf(f.valueType) !== -1) {
      return f
      // return {
      //   field: f.field,
      //   title: f.title,
      //   valueType: f.valueType
      // }
    }
  }) as any
  if (conditionItems.length === 0 || conditionItems[0].field !== 'root') {
    conditionItems.unshift({
      field: 'root',
      title: '发起人',
      valueType: 'user'
    })
  }
  return conditionItems
}) as any

function conditionValType(type: string) {
  switch (type) {
    case '=':
    case '>':
    case '>=':
    case '<':
    case '<=':
      return 0
    case 'IN':
      return 1
    default:
      return 2
  }
}

function closeSelect() {
  showOrgSelect.value = false
}

function selectUser(value: any[], type: 'user' | 'dept') {
  orgType.value = type
  users.value = value
  showOrgSelect.value = true
}

// 发起人选择确认
function onMemberConfirm(val: any[], condition: any, type: 'user' | 'dept') {
  condition.value = val
  // orgType.value = type
  // users.value = val
}

function selected(select: any[]) {
  showOrgSelect.value = false
  select.forEach((val) => users.value.push(val))
}

function removeOrgItem(values: any[], index: number) {
  values.splice(index, 1)
}

function delGroup(index: number) {
  selectedNode.value.props.groups.splice(index, 1)
}

function conditionChange(index: number, group: any) {
  //判断新增的
  group.cids.forEach((cid: string) => {
    if (0 > group.conditions.findIndex((cd: any) => cd.field === cid)) {
      //新增条件
      const condition = { ...conditionList.value[index] }
      condition.compare = ''
      condition.value = []
      group.conditions.push(condition)
    }
  })
  for (let i = group.conditions.length - 1; i >= 0; i--) {
    //去除没有选中的
    if (group.cids.indexOf(group.conditions[i].field) < 0) {
      group.conditions.splice(i, 1)
    }
  }
}
</script>

<style lang="less">
.group-popover {
  .el-popover__title {
    font-size: 14px;
  }
}
</style>
<style lang="less" scoped>
// :deep(.el-popover__title) {
//   font-size: 14px;
// }
.group {
  margin-bottom: 20px;
  color: var(--el-text-color-primary);
  overflow: hidden;
  border-radius: 4px;
  border: 1px solid var(--el-border-color);

  .group-header {
    padding: 8px 10px;
    background: var(--el-border-color-light);
    position: relative;

    div {
      display: inline-block;
    }

    .group-name {
      font-size: 13px;
      color: var(--el-color-black);
    }

    .group-cp {
      font-size: small;
      position: relative;
      left: 100px;
      display: inline-flex;
      // top: 5px;
      justify-content: center;
      align-items: center;
      :deep(.el-switch) {
        height: 22px;
        .el-switch__label {
          font-size: 13px;
        }
        .el-switch__core {
          vertical-align: middle;
        }
      }
    }

    .group-operation {
      position: absolute;
      right: 10px;

      i {
        &:hover {
          cursor: pointer;
        }
      }
    }
  }

  .group-content {
    padding: 10px 10px;
    p {
      text-align: center;
      font-size: 13px;
      color: var(--el-text-color-placeholder);
    }
  }

  .condition-title {
    display: block;
    width: 100px;
  }
  :deep(.el-switch__label *) {
    font-size: 13px;
  }
  .item-desc {
    color: var(--el-text-color-placeholder);
    font-size: 13px;
    margin: 4px 0px;
    display: block;
  }
}
</style>
