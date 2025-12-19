<template>
  <div>
    <ElTabs v-model="active" v-if="name && formConfig.length > 0">
      <ElTabPane :label="name" name="properties">
        <component :is="currentComponent" :config="selectNode.props" />
      </ElTabPane>
      <ElTabPane label="表单权限设置" name="permissions">
        <FormAuthorityConfig />
      </ElTabPane>
    </ElTabs>
    <component :is="currentComponent" v-else :config="selectNode.props" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElTabs, ElTabPane } from 'element-plus'
import Approval from './ApprovalNodeConfig.vue'
import Condition from './ConditionNodeConfig.vue'
import Delay from './DelayNodeConfig.vue'
import Cc from './CNodeConfig.vue'
import Trigger from './TriggerNodeConfig.vue'
import FormAuthorityConfig from './FormAuthorityConfig.vue'
import Root from './RootNodeConfig.vue'
import Transactor from './TransactorNodeConfig.vue'
import { store } from '@/views/workflow/process/DefaultNodeProps'

const active = ref('properties')

const selectNode = computed(() => store.selectedNode)
const formConfig = computed(() => store.design.formItems)

const componentMap: Record<string, any> = {
  root: Root,
  approval: Approval,
  condition: Condition,
  delay: Delay,
  cc: Cc,
  trigger: Trigger,
  transactor: Transactor
}

const currentComponent = computed(() => {
  const type = (selectNode.value.type || '').toLowerCase()
  return componentMap[type] || null
})

const name = computed(() => {
  switch (selectNode.value.type) {
    case 'ROOT':
      return '设置发起人'
    case 'APPROVAL':
      return '设置审批人'
    case 'TRANSACTOR':
      return '设置办理人'
    default:
      return null
  }
})
</script>

<style lang="less" scoped></style>
