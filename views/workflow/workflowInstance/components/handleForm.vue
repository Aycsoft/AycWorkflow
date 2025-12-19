<template>
  <Form label-position="top" :rules="rules" @register="formRegister" :schema="formSchema" />
</template>

<script setup lang="tsx">
import { Form, FormSchema } from '@/components/Form'
import { useForm } from '@/hooks/web/useForm'
import { PropType, reactive, watch, ref, unref } from 'vue'
import { WorkflowInstanceInfo } from '@/api/workflow/workflowInstance/types'
import { useValidator } from '@/hooks/web/useValidator'
import { optionsDefault, formatStatus } from '@/utils/optionFormat'
import { useI18n } from '@/hooks/web/useI18n'
const { t } = useI18n()
const { required } = useValidator()

const props = defineProps({
  currentRow: {
    type: Object as PropType<WorkflowInstanceInfo>,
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
    field: 'SchemeId',
    label: t('workflowInstance.SchemeId'),
    component: 'Input'
  },
  {
    field: 'FormId',
    label: t('workflowInstance.FormId'),
    component: 'Input'
  },
  {
    field: 'InstanceNo',
    label: t('workflowInstance.InstanceNo'),
    component: 'Input'
  },
  {
    field: 'Title',
    label: t('workflowInstance.Title'),
    component: 'Input'
  },
  {
    field: 'Status',
    label: t('workflowInstance.Status'),
    component: 'RadioGroup',
    componentProps: { options: [] },
    optionApi: async () => {}
  },
  {
    field: 'CurrentNodeName',
    label: t('workflowInstance.CurrentNodeName'),
    component: 'Input'
  },
  {
    field: 'CurrentAssignee',
    label: t('workflowInstance.CurrentAssignee'),
    component: 'Input'
  },
  {
    field: 'InitiatorName',
    label: t('workflowInstance.InitiatorName'),
    component: 'Input'
  },
  {
    field: 'InitiatorDept',
    label: t('workflowInstance.InitiatorDept'),
    component: 'Input'
  },
  {
    field: 'StartTime',
    label: t('workflowInstance.StartTime'),
    component: 'DatePicker',
    componentProps: { type: 'date' }
  },
  {
    field: 'EndTime',
    label: t('workflowInstance.EndTime'),
    component: 'DatePicker',
    componentProps: { type: 'date' }
  },
  {
    field: 'FormData',
    label: t('workflowInstance.FormData'),
    component: 'Input'
  },
  {
    field: 'Version',
    label: t('workflowInstance.Version'),
    component: 'Input'
  },
  {
    field: 'IsDeleted',
    label: t('workflowInstance.IsDeleted'),
    component: 'Switch',
    componentProps: {
      options: optionsDefault
    }
  }
])

// 校验规则
const rules = reactive({
  Id: [required()],
  SchemeId: [required()],
  FormId: [required()],
  InstanceNo: [required()],
  Title: [required()],
  Status: [required()],
  Initiator: [required()],
  InitiatorName: [required()],
  StartTime: [required()]
})

const { formRegister, formMethods } = useForm()
const { setValues, getFormData, getElFormExpose, setProps } = formMethods

// 提交表单
const submit = async () => {
  const elForm = await getElFormExpose()
  const valid = await elForm?.validate().catch(() => {})
  if (valid) {
    const formData = await getFormData(false)
    formData.IsDeleted = formData.IsDeleted ? 1 : 0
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
    setValues({ IsDeleted: currentRow.IsDeleted == 1 })
  },
  { deep: true, immediate: true }
)

defineExpose({
  submit,
  setValues
})
</script>
