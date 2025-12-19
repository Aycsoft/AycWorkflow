<template>
  <ElMain>
    <div class="scale m-3">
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
      <ProcessTree ref="processTreeRef" @selectedNode="nodeSelected" />
    </div>
    <ElDrawer
      v-model="showConfig"
      :title="selectedNode.name"
      :size="selectedNode.type === 'CONDITION' ? '600px' : '500px'"
      direction="rtl"
      :modal="true"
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
import { ref, computed, onMounted, watch, unref, nextTick } from 'vue'
import { ElMain, ElButton, ElDrawer, ElInput, ElLink, ElMessage } from 'element-plus'
import ProcessTree from '../process/ProcessTree.vue'
import NodeConfig from '../process/node/config/NodeConfig.vue'
import { Icon } from '@/components/Icon'
import { store } from '../process/DefaultNodeProps'

const props = defineProps({
  formFieldList: {
    type: Array<never>,
    default: () => []
  },
  processData: {
    // 流程节点信息
    type: Object as () => any,
    default: () => ({})
  }
})

const scale = ref(100)
const showInput = ref(false)
const showConfig = ref(false)
const processTreeRef = ref<any>()

const selectedNode = computed(() => store.selectedNode) as any
const formItems = computed(() => store.design.formItems)

const fields = ref<any>([])
function validate() {
  const validationResult = processTreeRef.value?.validateProcess()
  console.log('校验流程', store)
  if (validationResult) {
    // 不允许只有一个根节点
    if (store.nodeMap.size <= 1) {
      ElMessage.error('未设置流程审批人，请添加节点！')
      return false
    }
  }
  return validationResult
  // console.log('校验结果', validationResult)
}

function nodeSelected(node: any) {
  // 这里 node 就是当前选中的节点
  // 你可以根据需要做更多处理
  showConfig.value = true
}

const getFlowInfo = async () => {
  // 这里可以添加获取流程信息的逻辑
  // 例如通过 API 获取数据并初始化 store
  const rootProcess = store.nodeMap.get('root')
  console.log('获取流程信息', rootProcess)
  return rootProcess || {}
}
const process = {
  //节点ID，当前流程内唯一，由前端随机生成
  id: 'root',
  parentId: '', //父级节点ID，用来向上搜索
  //节点类型，ROOT(发起人，根节点)、APPROVAL(审批)、CC(抄送)、CONDITION(条件)、CONCURRENT（并行节点）、DELAY(延时节点)、EMPTY(空节点，占位)
  type: 'ROOT',
  name: '发起人',
  props: {
    assignedUser: []
  }, //节点属性，见下方props说明
  children: {} //子节点项，内部字段与当前结构相同，为条件/并行 节点的组合末端节点
}

watch(
  () => props.processData,
  (processInfo) => {
    if (processInfo && processInfo.id) {
      console.log('processInfo', processInfo)
      nextTick(() => {
        unref(processTreeRef)?.refreshTree(processInfo)
      })
    } else {
      nextTick(() => {
        unref(processTreeRef)?.refreshTree(process)
      })
      // 清空设计器
    }
  },
  { immediate: true }
)

watch(
  () => props.formFieldList,
  (_fieldList) => {
    if (_fieldList) {
      store.design.formItems = _fieldList || []
    } else {
      // 清空设计器
      store.design.formItems = []
    }
    // console.log('designFormData变化了', newVal)
    // 可以在这里添加逻辑来处理数据变化后的操作
  }
)

onMounted(async () => {
  // console.log('formFieldList', props.formFieldList)
  // 初始化表单设计器的数据
  // store.design.formItems = props.flowFormEntity.formItems || []
})

// 返回校验信息和流程节点记录信息
defineExpose({ getFlowInfo, validate })
</script>

<style lang="less" scoped>
.el-main {
  height: calc(-230px + 100vh);
}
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
