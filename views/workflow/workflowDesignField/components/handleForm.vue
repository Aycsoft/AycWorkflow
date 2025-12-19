<template>
  <Form label-position="top" :rules="rules" @register="formRegister" :schema="formSchema" />
</template>

<script setup lang="tsx">
import { Form, FormSchema } from '@/components/Form'
import { useForm } from '@/hooks/web/useForm'
import { PropType, reactive, watch, ref, unref } from 'vue'
import { WorkflowDesignFieldInfo } from '@/api/workflow/workflowDesignField/types'
import { useValidator } from '@/hooks/web/useValidator'
import { optionsDefault, formatStatus } from '@/utils/optionFormat'
import { useI18n } from '@/hooks/web/useI18n'
const { t } = useI18n()
const { required } = useValidator()

const props = defineProps({
  currentRow: {
    type: Object as PropType<WorkflowDesignFieldInfo>,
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
    field: 'FormId',
    label: t('workflowDesignField.FormId'),
    component: 'Input'
  },
  {
    field: 'Field',
    label: t('workflowDesignField.Field'),
    component: 'Input'
  },
  {
    field: 'Title',
    label: t('workflowDesignField.Title'),
    component: 'Input'
  },
  {
    field: 'Type',
    label: t('workflowDesignField.Type'),
    component: 'Input'
  },
  {
    field: 'Options',
    label: t('workflowDesignField.Options'),
    component: 'Input'
  },
  {
    field: 'Props',
    label: t('workflowDesignField.Props'),
    component: 'Input'
  },
  {
    field: 'Required',
    label: t('workflowDesignField.Required'),
    component: 'Input'
  },
  {
    field: 'Rule',
    label: t('workflowDesignField.Rule'),
    component: 'Input'
  },
  {
    field: 'CreatedTime',
    label: t('workflowDesignField.CreatedTime'),
    component: 'DatePicker',
    componentProps: { type: 'date' }
  },
  {
    field: 'UpdatedTime',
    label: t('workflowDesignField.UpdatedTime'),
    component: 'DatePicker',
    componentProps: { type: 'date' }
  }
])

// 校验规则
const rules = reactive({
  Id: [required()],
  Field: [required()],
  Title: [required()],
  Type: [required()]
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
