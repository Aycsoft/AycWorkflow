<template>
  <ElMain>
    <div class="scale">
      <ElButton @click="scale += 10" :disabled="scale >= 150" circle>
        <Icon icon="vi-ep:plus" />
      </ElButton>
      <span>{{ scale }}%</span>
      <ElButton @click="scale -= 10" :disabled="scale <= 40" circle>
        <Icon icon="vi-ep:minus" />
      </ElButton>
      <ElButton size="large" @click="validate">校验流程</ElButton>
    </div>
    <div class="design" :style="'transform: scale(' + scale / 100 + ');'">
      <ProcessTree ref="processTree" @selectedNode="nodeSelected" />
    </div>
    <ElDrawer
      v-model="showConfig"
      :title="selectedNode.name"
      :size="selectedNode.type === 'CONDITION' ? '600px' : '500px'"
      direction="rtl"
      :modal="false"
      destroy-on-close
      :show-close="false"
    >
      <template #header="{ close }">
        <div style="width: 96%; display: inline-block">
          <ElInput
            v-model="selectedNode.name"
            v-show="showInput"
            style="width: 300px"
            @blur="showInput = false"
          />
          <ElLink v-show="!showInput" @click="showInput = true" style="font-size: medium">
            <Icon icon="vi-ep:edit-pen" style="margin-right: 10px" />
            {{ selectedNode.name }}
          </ElLink>
        </div>
        <Icon icon="vi-ep:close" @click="close" style="cursor: pointer" />
      </template>
      <div class="node-config-content">
        <NodeConfig />
      </div>
    </ElDrawer>
  </ElMain>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMain, ElButton, ElDrawer, ElInput, ElLink } from 'element-plus'
import ProcessTree from './ProcessTree.vue'
import NodeConfig from './node/config/NodeConfig.vue'
import { store } from './DefaultNodeProps'

const scale = ref(100)
const showInput = ref(false)
const showConfig = ref(false)
const processTree = ref<InstanceType<typeof ProcessTree> | null>(null)

const selectedNode = computed(() => store.selectedNode)

function validate() {
  processTree.value?.validateProcess()
}

function nodeSelected(node: any) {
  console.log('配置节点', node)
  showConfig.value = true
}
</script>

<style lang="less" scoped>
.design {
  padding-top: 20px;
  display: flex;
  transform-origin: 50% 0px 0px;
  background: var(--app-content-bg-color);
}

.scale {
  text-align: right;
  span {
    margin: 0 10px;
    font-size: 15px;
    color: #7a7a7a;
    width: 50px;
  }
}

.node-config-content {
  padding: 0 20px 20px;
}

:deep(.el-drawer__body) {
  overflow-y: auto;
  padding: 0;
}
</style>
