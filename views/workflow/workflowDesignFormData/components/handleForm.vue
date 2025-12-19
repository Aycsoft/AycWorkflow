<template>
  <Form label-position="top" :rules="rules" @register="formRegister" :schema="formSchema" />
</template>

<script setup lang="tsx">
import { Form, FormSchema } from '@/components/Form'
import { useForm } from '@/hooks/web/useForm'
import { PropType, reactive, watch, ref, unref } from 'vue'
import { WorkflowDesignFormDataInfo } from '@/api/workflow/workflowDesignFormData/types'
import { useValidator } from '@/hooks/web/useValidator'
import { optionsDefault, formatStatus } from '@/utils/optionFormat'
import { useI18n } from '@/hooks/web/useI18n'
const { t } = useI18n()
const { required } = useValidator()

const props = defineProps({
  currentRow: {
    type: Object as PropType<WorkflowDesignFormDataInfo>,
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
    label: t('workflowDesignFormData.FormId'),
    component: 'Input'
  },
  {
    field: 'Field',
    label: t('workflowDesignFormData.Field'),
    component: 'Input'
  },
  {
    field: 'Value',
    label: t('workflowDesignFormData.Value'),
    component: 'Input'
  },
  {
    field: 'CreatedTime',
    label: t('workflowDesignFormData.CreatedTime'),
    component: 'DatePicker',
    componentProps: { type: 'date' }
  },
  {
    field: 'UpdatedTime',
    label: t('workflowDesignFormData.UpdatedTime'),
    component: 'DatePicker',
    componentProps: { type: 'date' }
  }
])

// 校验规则
const rules = reactive({
  Id: [required()],
  FormId: [required()],
  FieldId: [required()],
  Field: [required()]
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
