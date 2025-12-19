<template>
  <Form label-position="top" :rules="rules" @register="formRegister" :schema="formSchema" />
</template>

<script setup lang="tsx">
import { Form, FormSchema } from '@/components/Form'
import { useForm } from '@/hooks/web/useForm'
import { PropType, reactive, watch, ref, unref } from 'vue'
import { WorkflowNodeInfo } from '@/api/workflow/workflowNode/types'
import { useValidator } from '@/hooks/web/useValidator'
import { optionsDefault, formatStatus } from '@/utils/optionFormat'
import { useI18n } from '@/hooks/web/useI18n'
const { t } = useI18n()
const { required } = useValidator()

const props = defineProps({
  currentRow: {
    type: Object as PropType<WorkflowNodeInfo>,
    default: () => undefined
  },
  actionType: {
    type: String,
    default: ''
  }
})

// 合并schema
const formSchema = reactive<FormSchema[]>([
  {
    field: 'WorkflowId',
    label: t('workflowNode.WorkflowId'),
    component: 'Input'
  },
  {
    field: 'Name',
    label: t('workflowNode.Name'),
    component: 'Input'
  },
  {
    field: 'Type',
    label: t('workflowNode.Type'),
    component: 'Input'
  },
  {
    field: 'PrevNodeId',
    label: t('workflowNode.PrevNodeId'),
    component: 'Input'
  },
  {
    field: 'NextNodeId',
    label: t('workflowNode.NextNodeId'),
    component: 'Input'
  },
  {
    field: 'FormId',
    label: t('workflowNode.FormId'),
    component: 'Input'
  },
  {
    field: 'AssigneeType',
    label: t('workflowNode.AssigneeType'),
    component: 'Input'
  },
  {
    field: 'IsParallel',
    label: t('workflowNode.IsParallel'),
    component: 'Switch',
    componentProps: {
      options: optionsDefault
    }
  },
  {
    field: 'Creator',
    label: t('workflowNode.Creator'),
    component: 'Input'
  },
  {
    field: 'Updator',
    label: t('workflowNode.Updator'),
    component: 'Input'
  }
])

// 校验规则
const rules = reactive({
  Id: [required()]
})

const { formRegister, formMethods } = useForm()
const { setValues, getFormData, getElFormExpose, setProps } = formMethods

// 提交表单
const submit = async () => {
  const elForm = await getElFormExpose()
  const valid = await elForm?.validate().catch(() => {})
  if (valid) {
    const formData = await getFormData(false)
    // 可根据需要格式化时间字段

    return formData
  }
}

// 监听currentRow变化，设置表单初始值和只读状态
watch(
  () => props.currentRow,
  (currentRow) => {
    if (props.actionType == 'detail') {
      setProps({ disabled: true })
    }
    if (!currentRow) return
    setValues(currentRow)
  },
  { deep: true, immediate: true }
)

defineExpose({
  submit,
  setValues
})
</script>
