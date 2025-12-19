<template>
  <ElPopover
    placement="bottom-start"
    popper-class="tooltip-popper"
    title="流程节点"
    width="376"
    trigger="click"
  >
    <div class="node-select">
      <div @click="addApprovalNode">
        <Icon icon="vi-ep:stamp" style="background-color: rgb(255, 148, 62)" :size="22" />
        <span>审批人</span>
      </div>
      <div @click="addCcNode">
        <Icon icon="vi-ep:promotion" style="background-color: rgb(50, 150, 250)" :size="22" />
        <span>抄送人</span>
      </div>
      <div @click="addTransactorNode">
        <Icon icon="vi-tdesign:user-marked" style="background-color: #f25643" :size="22" />
        <span>办理人</span>
      </div>
      <div @click="addConditionsNode">
        <Icon icon="vi-ep:share" style="background-color: rgb(21, 188, 131)" :size="22" />
        <span>条件分支</span>
      </div>

      <!-- <div @click="addConcurrentsNode">
        <Icon icon="vi-ep:operation" style="background-color: #718dff" :size="22" />
        <span>并行分支</span>
      </div>
      <div @click="addDelayNode">
        <Icon icon="vi-ep:clock" style="background-color: #f25643" :size="22" />
        <span>延迟等待</span>
      </div> -->
      <div @click="addTriggerNode">
        <Icon icon="vi-ep:set-up" style="background-color: #15bc83" :size="22" />
        <span>触发器</span>
      </div>
    </div>
    <template #reference>
      <ElButton type="primary" circle>
        <Icon icon="vi-ep:plus" />
      </ElButton>
    </template>
  </ElPopover>
</template>

<script setup lang="ts">
import { ElPopover, ElButton } from 'element-plus'

const emit = defineEmits(['insertNode3'])

function addApprovalNode() {
  emit('insertNode3', 'APPROVAL')
}
function addCcNode() {
  emit('insertNode3', 'CC')
}
function addDelayNode() {
  emit('insertNode3', 'DELAY')
}
function addConditionsNode() {
  emit('insertNode3', 'CONDITIONS')
}
function addConcurrentsNode() {
  emit('insertNode3', 'CONCURRENTS')
}
function addTriggerNode() {
  emit('insertNode3', 'TRIGGER')
}
function addTransactorNode() {
  emit('insertNode3', 'TRANSACTOR')
}
</script>

<style lang="less" scoped>
.node-select {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  div {
    display: inline-flex;
    align-items: center;
    cursor: pointer;
    color: #191f25 !important;
    margin-right: 8px;
    margin-bottom: 8px;
    width: 150px;
    background: rgba(17, 31, 44, 0.02);
    padding: 8px;
    border: 1px solid #ffffff;
    border-radius: 4px;
    span {
      padding-left: 10px;
    }
    &:hover {
      background-color: #fff;
      box-shadow: 0 0 8px 2px #d6d6d6;
    }
    i {
      font-size: 25px;
      padding: 5px;
      border-radius: 50%;
      vertical-align: middle;
      color: #fff;
    }
  }
}
</style>
