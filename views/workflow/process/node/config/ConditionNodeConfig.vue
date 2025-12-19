<template>
  <div>
    <ElForm inline label-width="100px">
      <ElFormItem label="调整优先级" prop="level">
        <ElPopover
          popper-class="node-tips-popover"
          placement="right"
          title="拖拽条件调整优先级顺序,优先级越高越靠前,当未满足其他条件时，最后顺序则为其他条件，确保条件分支完整"
          width="250"
          trigger="click"
        >
          <template #reference>
            <ElButton>
              <Icon icon="vi-ep:sort" />
              第{{ nowNodeLeave + 1 }}级
            </ElButton>
          </template>
          <draggable
            style="width: 100%; min-height: 25px"
            :list="prioritySortList"
            group="from"
            :options="sortOption"
          >
            <div
              :class="{
                'drag-no-choose': true,
                'drag-hover': cd.id === selectedNode.id
              }"
              v-for="(cd, index) in prioritySortList"
              :key="index"
            >
              <div>{{ cd.name }}</div>
              <div>优先级 {{ index + 1 }}</div>
            </div>
          </draggable>
        </ElPopover>
      </ElFormItem>

      <ElFormItem label="条件组关系" label-width="150px">
        <ElSwitch
          v-model="config.groupsType"
          active-color="#409EFF"
          inactive-color="#c1c1c1"
          active-value="AND"
          inactive-value="OR"
          active-text="且"
          inactive-text="或"
        />
      </ElFormItem>
      <ElFormItem label="条件组表达式">
        <ElInput v-model="config.expression" placeholder="输入条件组关系表达式  &为与，|为或" />
        <span class="item-desc">
          <Icon icon="vi-ant-design:info-circle-twotone" style="top: 3.5px" />
          使用表达式构建复杂逻辑，例如: (A & B) | C # 代表 (条件组A 且 条件组B) 或 条件组C
        </span>
      </ElFormItem>
    </ElForm>
    <ElDivider>高级设置</ElDivider>

    <div style="margin-bottom: 15px">
      <BaseButton type="primary" class="mr-3" @click="addConditionGroup">
        <Icon icon="vi-tdesign:add-circle" style="right: 4px; bottom: 0.5px" />
        添加条件组
      </BaseButton>
      <span class="item-desc">
        <Icon icon="vi-ant-design:info-circle-twotone" style="top: 3.5px" />
        只有必填选项才能作为审批条件
      </span>
    </div>
    <GroupItem />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElForm, ElFormItem, ElPopover, ElButton, ElSwitch, ElInput } from 'element-plus'
import { VueDraggableNext as draggable } from 'vue-draggable-next'
import GroupItem from './ConditionGroupItemConfig.vue'
import { store } from '@/views/workflow/process/DefaultNodeProps'

const props = defineProps<{
  config: {
    groups?: any[]
    groupsType?: string
    expression?: string
    assignedUser?: any[]
  }
}>()

const sortOption = {
  animation: 300,
  chosenClass: 'choose',
  scroll: true,
  sort: true
}

const selectedNode = store.selectedNode

const prioritySortList = computed(() => {
  const node = store.nodeMap.get(store.selectedNode.parentId)
  if (node) {
    return node.branchs || []
  }
  return []
})

const nowNodeLeave = computed(() => {
  return prioritySortList.value.indexOf(store.selectedNode)
})

function addConditionGroup() {
  if (props.config.groups) {
    props.config.groups.push({
      cids: [],
      groupType: 'OR',
      conditions: []
    })
  }
}
</script>

<style lang="less" scoped>
.choose {
  border-radius: 5px;
  margin-top: 2px;
  background: #f4f4f4;
  border: 1px dashed #1890ff !important;
}

.drag-hover {
  // background: #79bbff;
  color: var(--el-color-primary);
}

.drag-no-choose {
  cursor: move;
  // background: var(--app-content-bg-color);
  border-radius: 2px;
  position: relative;
  margin-top: 10px;
  padding: 12px 10px;
  /* border: 1px solid #bcbcbc; */
  // height: 20px;
  box-shadow: var(--el-box-shadow-lighter);
  display: flex;
  justify-content: space-between;

  div:nth-child(1) {
    font-size: 13px;
  }

  div:nth-child(2) {
    font-size: 12px;
  }
}
.item-desc {
  color: var(--el-color-primary);
  font-size: 13px;
  margin-top: 8px;
}
</style>
<style lang="less">
.node-tips-popover {
  .el-popover__title {
    line-height: 24px;
    color: var(--el-text-color-placeholder);
    font-size: 13px;
  }
}
</style>
