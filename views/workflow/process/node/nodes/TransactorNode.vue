<template>
  <Node
    :title="config.name"
    :show-error="showError"
    :content="content"
    :error-info="errorInfo"
    @selected="emit('selected')"
    @delNode="emit('delNode')"
    @insertNode2="(type) => emit('insertNode', type)"
    placeholder="请设置办理人"
    header-bgc="#f25643"
    header-icon="vi-tdesign:user-marked"
  />
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import Node from './Node.vue'
import { store } from '@/views/workflow/process/DefaultNodeProps'
import { getAuditUser } from '../../util/ProcessUtil'

const props = defineProps<{
  config: {
    name?: string
    parentId?: string
    id?: string
    props: {
      assignedType?: string
      assignedUser?: Array<{ label: string }>
      selfSelect?: { multiple?: boolean }
      leader?: { level?: number }
      formUser?: string
      role?: Array<{ label: string }>
      nobody?: { handler?: string; assignedUser?: Array<any> }
    }
  }
}>()

const emit = defineEmits(['selected', 'delNode', 'insertNode'])

const showError = ref(false)
const errorInfo = ref('')

function getFormItemById(id?: string) {
  return store.design.formItems.find((item: any) => item.field === id)
}

const content = computed(() => {
  const config = props.config.props
  return getAuditUser(config, getFormItemById)
})

// 校验数据配置的合法性
function validate() {
  try {
    showError.value = false

    const nodeConfig = props.config
    if (nodeConfig?.parentId == '') {
      // 如果是根节点，校验跳过，不填就是所有人咯
      return true
    } else {
      let validateResult = true
      // 校验审批人设置
      switch (nodeConfig.props.assignedType) {
        case 'ASSIGN_USER':
          if (!nodeConfig.props.assignedUser || nodeConfig.props.assignedUser.length === 0) {
            showError.value = true
            errorInfo.value = '请指定办理人'
            validateResult = false
          }
          break
        case 'FORM_USER':
          if (!nodeConfig.props.formUser || nodeConfig.props.formUser === '') {
            showError.value = true
            errorInfo.value = '请选择表单内联系人'
            validateResult = false
          } else {
            const text = getFormItemById(nodeConfig.props.formUser) as any
            if (!text || !text.title) {
              showError.value = true
              errorInfo.value = '该表单已被移除😥'
              validateResult = false
            }
          }
          break
        case 'ROLE':
          if (!nodeConfig.props.role || nodeConfig.props.role.length === 0) {
            showError.value = true
            errorInfo.value = '请指定角色'
            validateResult = false
          }
          break
        default:
          validateResult = true
      }
      // 无人审批时处理人
      if (
        nodeConfig.props.nobody?.handler == 'TO_USER' &&
        (!nodeConfig.props.nobody?.assignedUser ||
          nodeConfig.props.nobody?.assignedUser.length === 0)
      ) {
        showError.value = true
        errorInfo.value = '请设置无人办理时处理人'
        validateResult = false
      }

      return validateResult
    }

    // const validateResult = validateMap[props.config.props.assignedType || '']?.()
    // console.log(validateResult, props.config)
    // return validateResult
  } catch (e) {
    return true
  }
}

const validateMap: Record<string, () => boolean> = {
  ASSIGN_USER: () => true,
  SELF_SELECT: () => true,
  LEADER_TOP: () => true,
  LEADER: () => true,
  ROLE: () => true,
  SELF: () => true,
  REFUSE: () => true
}

defineExpose({ validate })
</script>

<style scoped></style>
